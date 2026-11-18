export interface TemplateSpec {nodes:{key:string;type:string;label:string;x:number;y:number;config:Record<string,unknown>}[];edges:[string,string,string?][]}
export interface Template {id:string;name:string;icon:string;description:string;build:()=>TemplateSpec}
const specs: {id:string;name:string;icon:string;description:string;spec:TemplateSpec}[]=[
  {
    "id": "hello",
    "name": "Chào hỏi (thử nghiệm)",
    "icon": "👋",
    "description": "Bắt đầu → thông báo trong app. Mẫu đơn giản nhất để thử.",
    "spec": {
      "nodes": [
        {
          "key": "a",
          "type": "start",
          "label": "Bắt đầu",
          "x": 80,
          "y": 120,
          "config": {}
        },
        {
          "key": "b",
          "type": "notify",
          "label": "Chào",
          "x": 360,
          "y": 120,
          "config": {
            "title": "Xin chào 👋",
            "message": "FlowDeck đang chạy!",
            "inApp": true,
            "toast": false,
            "stopOnError": false
          }
        }
      ],
      "edges": [
        [
          "a",
          "b"
        ]
      ]
    }
  },
  {
    "id": "morning",
    "name": "Mở bộ app buổi sáng",
    "icon": "☀️",
    "description": "Mở vài ứng dụng cùng lúc khi bắt đầu ngày làm việc. Sửa lệnh cho hợp máy bạn.",
    "spec": {
      "nodes": [
        {
          "key": "a",
          "type": "start",
          "label": "Bắt đầu",
          "x": 60,
          "y": 160,
          "config": {}
        },
        {
          "key": "b",
          "type": "app",
          "label": "Mở trình duyệt",
          "x": 320,
          "y": 80,
          "config": {
            "command": "start",
            "args": "https://mail.google.com",
            "useShell": true,
            "cwd": "",
            "env": "",
            "stopOnError": false,
            "retries": 0,
            "retryDelay": 1000
          }
        },
        {
          "key": "c",
          "type": "app",
          "label": "Mở Notepad",
          "x": 320,
          "y": 240,
          "config": {
            "command": "notepad.exe",
            "args": "",
            "useShell": false,
            "cwd": "",
            "env": "",
            "stopOnError": false,
            "retries": 0,
            "retryDelay": 1000
          }
        }
      ],
      "edges": [
        [
          "a",
          "b"
        ],
        [
          "a",
          "c"
        ]
      ]
    }
  },
  {
    "id": "backup",
    "name": "Sao lưu thư mục (script)",
    "icon": "💾",
    "description": "Chạy một script (Python/AHK) để sao lưu, rồi thông báo kết quả. Gắn lịch để chạy mỗi tối.",
    "spec": {
      "nodes": [
        {
          "key": "a",
          "type": "schedule",
          "label": "Lịch",
          "x": 60,
          "y": 160,
          "config": {
            "note": "Đặt lịch ở tab ⏰ Lịch"
          }
        },
        {
          "key": "b",
          "type": "python",
          "label": "Chạy backup",
          "x": 320,
          "y": 160,
          "config": {
            "interpreter": "python",
            "scriptPath": "",
            "args": "",
            "cwd": "",
            "env": "",
            "stopOnError": true,
            "retries": 1,
            "retryDelay": 3000
          }
        },
        {
          "key": "c",
          "type": "notify",
          "label": "Báo xong",
          "x": 600,
          "y": 160,
          "config": {
            "title": "Sao lưu xong",
            "message": "Kết quả: {{prev}}",
            "inApp": true,
            "toast": true,
            "stopOnError": false
          }
        }
      ],
      "edges": [
        [
          "a",
          "b"
        ],
        [
          "b",
          "c"
        ]
      ]
    }
  }
];
export const TEMPLATES:Template[]=specs.map(({spec,...t})=>({...t,build:()=>structuredClone(spec)}));
