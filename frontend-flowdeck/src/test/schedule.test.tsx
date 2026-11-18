import {test,expect,vi} from 'vitest';
import {render,screen,fireEvent} from '@testing-library/react';
import ScheduleManager,{buildCrons} from '../components/ScheduleManager';
vi.mock('../services/api',()=>({flow:{getAutoStart:async()=>false,setAutoStart:async(v:boolean)=>v}}));
test('lich_tuan_sinh_cron_dung',()=>{
  expect(buildCrons({name:'Tuần',enabled:true,mode:'weekly',time:'09:15',weekdays:['1','3','5']})).toEqual(['15 9 * * 1,3,5']);
});
test('lich_once_luu_onceDate_onceTime',async()=>{
  const onSave=vi.fn();render(<ScheduleManager schedules={[]} onSave={onSave} onDelete={vi.fn()} onClose={vi.fn()}/>);
  fireEvent.change(screen.getByLabelText('Kiểu lặp'),{target:{value:'once'}});
  fireEvent.change(screen.getByPlaceholderText('vd: Mỗi sáng 8h'),{target:{value:'Một lần'}});
  const date=document.querySelector<HTMLInputElement>('input[type="date"]')!;
  const time=document.querySelector<HTMLInputElement>('input[type="time"]')!;
  fireEvent.change(date,{target:{value:'2099-12-31'}});fireEvent.change(time,{target:{value:'10:23'}});
  fireEvent.click(screen.getByRole('button',{name:/Thêm lịch/}));
  expect(onSave).toHaveBeenCalledWith(expect.objectContaining({mode:'once',onceDate:'2099-12-31',onceTime:'10:23'}));
});
