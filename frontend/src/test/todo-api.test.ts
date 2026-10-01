import { beforeEach, describe, expect, it } from 'vitest'
import { api, ApiError } from '@/services/api'
import * as fx from './fixtures'
import { installServer, type FakeServer } from './server'

/** Hợp đồng client ↔ server của khung Việc: đúng tên route, đúng khoá payload (khớp
 *  app/api.py), và kho giả trả đúng hình dạng — các test giao diện về sau dựa vào nó. */
describe('api khung Việc', () => {
  let server: FakeServer
  beforeEach(() => { server = installServer() })

  it('mỗi hàm gọi đúng route với đúng khoá payload', async () => {
    const f = { status: 'open', order: 'default', q: 'ats' } as const
    await api.todoList(f)
    expect(server.last('todo_list')).toEqual(f)
    await api.todoGet(1)
    expect(server.last('todo_get')).toEqual({ id: 1 })
    await api.todoSave({ title: 'A' })
    expect(server.last('todo_save')).toEqual({ task: { title: 'A' } })
    await api.todoLogAdd(1, 'đã gọi')
    expect(server.last('todo_log_add')).toEqual({ task_id: 1, text: 'đã gọi' })
    const { log } = await api.todoLogAdd(1, 'dòng hai')
    await api.todoLogEdit(log.id, 'sửa')
    expect(server.last('todo_log_edit')).toEqual({ id: log.id, text: 'sửa' })
    await api.todoLogDelete(log.id)
    expect(server.last('todo_log_delete')).toEqual({ id: log.id })
    await api.todoForSku(7)
    expect(server.last('todo_for_sku')).toEqual({ sku_id: 7 })
    await api.todoSummary()
    expect(server.names()).toContain('todo_summary')
    await api.todoDelete(5)
    expect(server.last('todo_delete')).toEqual({ id: 5 })
  })

  it('danh sách mặc định: nhóm đúng thứ tự, số "cần xử lý" không chạy theo bộ lọc', async () => {
    const all = await api.todoList({ status: 'open', order: 'default' })
    expect(all.items.map((t) => t.group)).toEqual(['overdue', 'due', 'soon', 'stale', 'other'])
    expect(all.summary).toEqual(fx.todoSummary)
    const loc = await api.todoList({ status: 'open', order: 'default', q: 'dam phan' })
    expect(loc.items.map((t) => t.id)).toEqual([1])
    expect(loc.total).toBe(1)
    expect(loc.summary.need).toBe(2)
    expect((await api.todoList({ status: 'open', order: 'default', group: 'need' })).total).toBe(2)
  })

  it('thứ tự mặc định trong một nhóm: ưu tiên cao trước, hạn trống cuối', async () => {
    server.setTasks([
      fx.task({ id: 1, title: 'B', priority: 'normal', due_date: null }),
      fx.task({ id: 2, title: 'C', priority: 'normal', due_date: '2026-12-01' }),
      fx.task({ id: 3, title: 'A', priority: 'high', due_date: null }),
    ])
    const { items } = await api.todoList({ status: 'open', order: 'default' })
    expect(items.map((t) => t.title)).toEqual(['A', 'C', 'B'])
  })

  it('lưu lệch updated_at bị từ chối, lưu đúng thì đổi', async () => {
    const { task } = await api.todoSave({ title: 'Mới' })
    const sua = await api.todoSave({ id: task.id, updated_at: task.updated_at, title: 'Sửa' })
    expect(sua.task.title).toBe('Sửa')
    await expect(api.todoSave({ id: task.id, updated_at: task.updated_at, title: 'Cũ' }))
      .rejects.toMatchObject({ name: 'ApiError', message: 'Việc vừa được sửa ở nơi khác', status: 400 })
  })

  it('nhật ký: thêm làm đổi log_count/last_log, xoá việc gọi lại thì báo không tìm thấy', async () => {
    const { task } = await api.todoSave({ title: 'Việc có nhật ký' })
    const them = await api.todoLogAdd(task.id, 'dòng 1')
    expect(them.task.log_count).toBe(1)
    expect(them.task.last_log?.text).toBe('dòng 1')
    expect((await api.todoGet(task.id)).logs.map((l) => l.text)).toEqual(['dòng 1'])
    await api.todoDelete(task.id)
    await expect(api.todoGet(task.id)).rejects.toThrow('Không tìm thấy việc')
  })

  it('fail() dùng được cho route todo', async () => {
    server.fail('todo_list', 'Không mở được todo.db (x)')
    const loi = await api.todoList({ status: 'open', order: 'default' }).catch((e) => e)
    expect(loi).toBeInstanceOf(ApiError)
    expect(loi.message).toBe('Không mở được todo.db (x)')
  })

  it('setTasks thay kho việc giả', async () => {
    server.setTasks([fx.task({ id: 9, title: 'Duy nhất' })])
    expect((await api.todoList({ status: 'open', order: 'default' })).items.map((t) => t.id)).toEqual([9])
  })
})
