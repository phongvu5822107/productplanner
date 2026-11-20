/** Thiết kế đang dùng, cho những component nằm sâu (vỏ panel, ảnh nền, icon tiêu đề).
 *
 *  Mặc định là Cơ bản: component render ngoài AppProvider (test riêng lẻ) vẫn chạy và
 *  không vẽ hoạ tiết nào. */
import { createContext, useContext } from 'react'
import { DESIGNS, type Design, type DesignId } from './designs'

export const ThietKeCtx = createContext<DesignId>('coban')

export function useThietKe(): Design {
  return DESIGNS[useContext(ThietKeCtx)]
}
