export interface Field {key:string;label:string;type:string;placeholder?:string;required?:boolean;advanced?:boolean;help?:string;filters?:{name:string;extensions:string[]}[];options?:{value:string;label:string}[];defaultValue?:string;scheduleSource?:boolean;min?:number;max?:number;step?:number}
export interface NodeDef {type:string;label:string;icon:string;color:string;category:string;description:string;inputs:number;outputs:number;runnable?:boolean;defaultConfig:Record<string,unknown>;fields:Field[]}
export const KIND_BO=['codex','macro'];
export const NODE_DEFS: Record<string,NodeDef> = {
  "start": {
    "type": "start",
    "label": "Bắt đầu",
    "icon": "▶",
    "color": "#22c55e",
    "category": "Trigger",
    "description": "Điểm khởi đầu khi bạn bấm Chạy.",
    "inputs": 0,
    "outputs": 1,
    "runnable": false,
    "defaultConfig": {},
    "fields": [{key:'onEvent',label:'Chạy khi',type:'select',options:[
      {value:'',label:'Bấm tay'},{value:'clone_thay_doi',label:'Clone có thay đổi'},
      {value:'clone_can_xem',label:'Clone cần xem lại'},{value:'clone_loi',label:'Clone lỗi'},
      {value:'viec_den_han',label:'Có việc đến hạn'},
    ]}]
  },
  "schedule": {
    "type": "schedule",
    "label": "Lịch",
    "icon": "⏰",
    "color": "#f59e0b",
    "category": "Trigger",
    "description": "Khởi chạy khi lịch đã chọn đến giờ.",
    "inputs": 0,
    "outputs": 1,
    "runnable": false,
    "defaultConfig": {
      "scheduleId": ""
    },
    "fields": [
      {
        "key": "scheduleId",
        "label": "Chọn lịch",
        "type": "select",
        "required": true,
        "scheduleSource": true,
        "help": "Chọn một lịch đã lưu trong tab ⏰ Lịch. Khi lịch này đến giờ, workflow sẽ chạy từ chính node Lịch này.\nVí dụ: tạo lịch \"Mỗi sáng 8h\", kéo node Lịch ra canvas rồi chọn lịch đó."
      }
    ]
  },
  "python": {
    "type": "python",
    "label": "Chạy Python",
    "icon": "🐍",
    "color": "#3b82f6",
    "category": "Hành động",
    "description": "Thực thi một file .py.",
    "inputs": 1,
    "outputs": 1,
    "defaultConfig": {
      "interpreter": "python",
      "scriptPath": "",
      "args": "",
      "cwd": "",
      "env": "",
      "stopOnError": true,
      "retries": 0,
      "retryDelay": 1000
    },
    "fields": [
      {
        "key": "scriptPath",
        "label": "File script (.py)",
        "type": "file",
        "required": true,
        "filters": [
          {
            "name": "Python",
            "extensions": [
              "py"
            ]
          }
        ],
        "help": "Đường dẫn tới file Python cần chạy. Bắt buộc.\nVí dụ: chọn hello.py → node chạy lệnh: python hello.py"
      },
      {
        "key": "interpreter",
        "label": "Trình thông dịch",
        "type": "text",
        "advanced": true,
        "placeholder": "python hoặc python3 hoặc đường dẫn đầy đủ",
        "help": "Lệnh Python dùng để chạy. Để mặc định \"python\" trên Windows.\nVí dụ: nếu máy chỉ nhận python3, điền python3; hoặc dán đường dẫn đầy đủ tới python.exe."
      },
      {
        "key": "args",
        "label": "Tham số",
        "type": "text",
        "advanced": true,
        "placeholder": "vd: --name \"An\" 42",
        "help": "Tham số dòng lệnh truyền cho script (script đọc qua sys.argv). Cách nhau bằng dấu cách; bọc dấu \" nếu có khoảng trắng.\nVí dụ: --name \"An\" 42  →  script nhận 2 tham số."
      },
      {
        "key": "cwd",
        "label": "Thư mục làm việc",
        "type": "folder",
        "advanced": true,
        "placeholder": "Để trống = thư mục chứa script",
        "help": "Nơi script \"đứng\" khi chạy, ảnh hưởng các đường dẫn tương đối (vd open(\"data.txt\")).\nĐể trống = tự dùng thư mục chứa script.\nVí dụ: script ghi open(\"ketqua.txt\") → file tạo ra trong thư mục này."
      },
      {
        "key": "env",
        "label": "Biến môi trường",
        "type": "textarea",
        "advanced": true,
        "placeholder": "KEY=VALUE (mỗi dòng một biến)",
        "help": "Cặp TÊN=GIÁ_TRỊ truyền cho script lúc chạy, mỗi dòng một biến. Dùng để đưa cấu hình/khóa bí mật vào mà không sửa code.\nVí dụ: API_KEY=abc123  →  script đọc os.environ[\"API_KEY\"]."
      },
      {
        "key": "retries",
        "label": "Thử lại khi lỗi (số lần)",
        "type": "number",
        "advanced": true,
        "help": "Số lần tự chạy lại nếu script lỗi (thoát với mã khác 0). 0 = không thử lại.\nVí dụ: điền 3 → script lỗi sẽ được thử tối đa 3 lần nữa."
      },
      {
        "key": "retryDelay",
        "label": "Chờ giữa các lần thử (ms)",
        "type": "number",
        "advanced": true,
        "help": "Thời gian chờ giữa hai lần thử lại, tính bằng mili-giây (1000 ms = 1 giây).\nVí dụ: 2000 → chờ 2 giây rồi mới thử lại."
      },
      {
        "key": "stopOnError",
        "label": "Dừng nhánh nếu vẫn lỗi",
        "type": "checkbox",
        "advanced": true,
        "help": "Nếu bật: script lỗi (sau khi đã thử lại) sẽ dừng nhánh đang chạy. Nếu tắt: bỏ qua lỗi, chạy tiếp node sau.\nVí dụ: tắt khi bạn muốn workflow vẫn tiếp tục dù node này thất bại."
      }
    ]
  },
  "ahk": {
    "type": "ahk",
    "label": "Chạy AHK v2",
    "icon": "⌨",
    "color": "#a855f7",
    "category": "Hành động",
    "description": "Thực thi script AutoHotkey v2.",
    "inputs": 1,
    "outputs": 1,
    "defaultConfig": {
      "ahkPath": "",
      "scriptPath": "",
      "args": "",
      "cwd": "",
      "env": "",
      "stopOnError": true,
      "retries": 0,
      "retryDelay": 1000
    },
    "fields": [
      {
        "key": "scriptPath",
        "label": "File script (.ahk)",
        "type": "file",
        "required": true,
        "filters": [
          {
            "name": "AutoHotkey",
            "extensions": [
              "ahk"
            ]
          }
        ],
        "help": "Đường dẫn tới file AutoHotkey v2 (.ahk) cần chạy. Bắt buộc.\nVí dụ: chọn hello.ahk → node chạy nó bằng AutoHotkey."
      },
      {
        "key": "ahkPath",
        "label": "Đường dẫn AutoHotkey.exe",
        "type": "file",
        "advanced": true,
        "filters": [
          {
            "name": "Exe",
            "extensions": [
              "exe"
            ]
          }
        ],
        "placeholder": "Để trống = tự dò AutoHotkey v2",
        "help": "Đường dẫn tới AutoHotkey.exe (bản v2). Để TRỐNG = FlowDeck tự dò trên máy.\nChỉ cần điền nếu cài ở vị trí lạ và tự dò không thấy.\nVí dụ: C:\\Program Files\\AutoHotkey\\v2\\AutoHotkey64.exe"
      },
      {
        "key": "args",
        "label": "Tham số",
        "type": "text",
        "advanced": true,
        "help": "Tham số dòng lệnh truyền cho script AHK. Cách nhau bằng dấu cách.\nVí dụ: chương trình hello \"FlowDeck\" để truyền chuỗi \"FlowDeck\"."
      },
      {
        "key": "cwd",
        "label": "Thư mục làm việc",
        "type": "folder",
        "advanced": true,
        "placeholder": "Để trống = thư mục chứa script",
        "help": "Nơi script \"đứng\" khi chạy, ảnh hưởng đường dẫn tương đối. Để trống = thư mục chứa script.\nVí dụ: đặt thư mục chứa các file mà script AHK cần đọc/ghi."
      },
      {
        "key": "retries",
        "label": "Thử lại khi lỗi (số lần)",
        "type": "number",
        "advanced": true,
        "help": "Số lần tự chạy lại nếu script lỗi. 0 = không thử lại.\nVí dụ: 2 → thử thêm tối đa 2 lần nếu lỗi."
      },
      {
        "key": "retryDelay",
        "label": "Chờ giữa các lần thử (ms)",
        "type": "number",
        "advanced": true,
        "help": "Thời gian chờ giữa các lần thử lại (mili-giây). 1000 ms = 1 giây.\nVí dụ: 1500 → chờ 1,5 giây rồi thử lại."
      },
      {
        "key": "stopOnError",
        "label": "Dừng nhánh nếu vẫn lỗi",
        "type": "checkbox",
        "advanced": true,
        "help": "Bật: lỗi sẽ dừng nhánh. Tắt: bỏ qua lỗi, chạy tiếp.\nVí dụ: tắt nếu node này không quan trọng với phần còn lại."
      }
    ]
  },
  "app": {
    "type": "app",
    "label": "Chạy App / Lệnh",
    "icon": "🚀",
    "color": "#ec4899",
    "category": "Hành động",
    "description": "Mở app, file, thư mục, link như nhấp đúp; hoặc chạy .exe / lệnh shell.",
    "inputs": 1,
    "outputs": 1,
    "defaultConfig": {
      "command": "",
      "args": "",
      "useShell": false,
      "cwd": "",
      "env": "",
      "stopOnError": true,
      "retries": 0,
      "retryDelay": 1000
    },
    "fields": [
      {
        "key": "command",
        "label": "Lệnh / đường dẫn app, file, thư mục",
        "type": "file_or_text",
        "required": true,
        "filters": [
          {
            "name": "Programs",
            "extensions": [
              "exe",
              "bat",
              "cmd",
              "*"
            ]
          }
        ],
        "placeholder": "vd: C:\\\\Báo cáo.xlsx, C:\\\\app.exe hoặc notepad",
        "help": "Bắt buộc. File tài liệu (.xlsx, .pdf, .lnk…), thư mục hoặc link https:// được mở như nhấp đúp: Windows chọn app mặc định, node xong ngay, không có output và bỏ qua Tham số.\nFile .exe, .bat, .cmd hoặc lệnh như notepad, python thì được chạy: chờ chạy xong, output đưa vào {{prev}}."
      },
      {
        "key": "args",
        "label": "Tham số",
        "type": "text",
        "advanced": true,
        "help": "Tham số truyền cho app/lệnh. Cách nhau bằng dấu cách.\nVí dụ: với command = notepad.exe và args = C:\\ghichu.txt → mở thẳng file đó."
      },
      {
        "key": "useShell",
        "label": "Chạy qua shell (cmd/sh)",
        "type": "checkbox",
        "advanced": true,
        "help": "Bật nếu \"Lệnh\" là một câu lệnh shell (có pipe |, &&, biến môi trường…) thay vì một file .exe.\nVí dụ: bật rồi điền lệnh: echo Hello && dir"
      },
      {
        "key": "cwd",
        "label": "Thư mục làm việc",
        "type": "folder",
        "advanced": true,
        "placeholder": "Để trống = thư mục chứa app/lệnh",
        "help": "Thư mục mà lệnh chạy bên trong, ảnh hưởng đường dẫn tương đối.\nVí dụ: đặt thư mục dự án rồi chạy lệnh build trong đó."
      },
      {
        "key": "retries",
        "label": "Thử lại khi lỗi (số lần)",
        "type": "number",
        "advanced": true,
        "help": "Số lần chạy lại nếu lệnh lỗi. 0 = không thử lại."
      },
      {
        "key": "retryDelay",
        "label": "Chờ giữa các lần thử (ms)",
        "type": "number",
        "advanced": true,
        "help": "Thời gian chờ giữa các lần thử lại (mili-giây)."
      },
      {
        "key": "stopOnError",
        "label": "Dừng nhánh nếu vẫn lỗi",
        "type": "checkbox",
        "advanced": true,
        "help": "Bật: lỗi dừng nhánh. Tắt: bỏ qua lỗi, chạy tiếp node sau."
      }
    ]
  },
  "claude": {
    "type": "claude",
    "label": "Claude Code",
    "icon": "🧠",
    "color": "#d97757",
    "category": "Hành động",
    "description": "Chạy Claude Code CLI non-interactive (`claude -p`). Cần cài + đăng nhập Claude Code trước.",
    "inputs": 1,
    "outputs": 1,
    "defaultConfig": {
      "claudePath": "claude",
      "prompt": "",
      "cwd": "",
      "model": "",
      "permissionMode": "acceptEdits",
      "outputFormat": "text",
      "allowedTools": "",
      "forceSubscription": true,
      "env": "",
      "stopOnError": true,
      "retries": 0,
      "retryDelay": 1000
    },
    "fields": [
      {
        "key": "prompt",
        "label": "Prompt / tác vụ",
        "type": "textarea",
        "required": true,
        "placeholder": "vd: Đọc project này và tóm tắt 5 rủi ro lớn nhất.",
        "help": "Nội dung giao cho Claude Code. FlowDeck sẽ chạy: claude -p \"prompt\".\nMuốn đưa kết quả bước trước vào prompt? Dùng ô \"Kèm theo dữ liệu từ bước khác?\" ngay dưới."
      },
      {
        "key": "cwd",
        "label": "Thư mục project",
        "type": "folder",
        "placeholder": "vd: C:\\\\Users\\\\user\\\\Desktop\\\\Auto\\\\FlowDeck",
        "help": "Thư mục Claude Code làm việc trong đó (gửi kèm --add-dir và đặt làm thư mục chạy). Nên chọn root project để Claude có context đúng."
      },
      {
        "key": "permissionMode",
        "label": "Mức quyền",
        "type": "segmented",
        "defaultValue": "acceptEdits",
        "options": [
          {
            "value": "read-only",
            "label": "Chỉ đọc"
          },
          {
            "value": "acceptEdits",
            "label": "Cho sửa file"
          },
          {
            "value": "bypass",
            "label": "Toàn quyền"
          }
        ],
        "help": "Chỉ đọc = phân tích, chặn tool ghi (an toàn nhất). Cho sửa file = tự duyệt chỉnh sửa trong thư mục (acceptEdits). Toàn quyền = bypassPermissions, rủi ro cao, chỉ dùng khi tin tưởng."
      },
      {
        "key": "model",
        "label": "Model",
        "type": "text",
        "advanced": true,
        "placeholder": "Để trống = theo cấu hình Claude Code",
        "help": "Gửi thêm --model. Để trống để dùng model mặc định của Claude Code.\nVí dụ: claude-sonnet-5"
      },
      {
        "key": "outputFormat",
        "label": "Định dạng xuất",
        "type": "select",
        "advanced": true,
        "options": [
          {
            "value": "text",
            "label": "text (câu trả lời thuần)"
          },
          {
            "value": "json",
            "label": "json (máy phân tích)"
          }
        ],
        "help": "text = stdout là câu trả lời để node sau dùng qua {{prev}}. json = stdout là JSON (trường result), hữu ích nếu node sau cần bóc tách."
      },
      {
        "key": "allowedTools",
        "label": "Tool được phép",
        "type": "text",
        "advanced": true,
        "placeholder": "vd: Read Bash",
        "help": "Gửi thêm --allowedTools để pre-duyệt các tool cụ thể (cách nhau bằng dấu cách). Để trống = theo mức quyền ở trên."
      },
      {
        "key": "claudePath",
        "label": "Lệnh Claude",
        "type": "text",
        "advanced": true,
        "placeholder": "claude hoặc đường dẫn đầy đủ",
        "help": "Lệnh gọi Claude Code CLI. Để mặc định `claude` nếu đã có trong PATH. FlowDeck không lưu token; auth nằm ở máy bạn."
      },
      {
        "key": "forceSubscription",
        "label": "Ép dùng subscription (bỏ API key)",
        "type": "checkbox",
        "advanced": true,
        "help": "Bật (mặc định): gỡ biến ANTHROPIC_API_KEY khỏi tiến trình con để Claude Code dùng gói Pro/Max thay vì tính phí API. Tắt nếu bạn cố ý muốn dùng API key."
      },
      {
        "key": "env",
        "label": "Biến môi trường",
        "type": "textarea",
        "advanced": true,
        "placeholder": "KEY=VALUE (mỗi dòng một biến)",
        "help": "Biến môi trường truyền riêng cho lần chạy này. Không nên dán token vào đây."
      },
      {
        "key": "retries",
        "label": "Thử lại khi lỗi (số lần)",
        "type": "number",
        "advanced": true,
        "help": "Số lần chạy lại nếu claude thoát lỗi. 0 = không thử lại."
      },
      {
        "key": "retryDelay",
        "label": "Chờ giữa các lần thử (ms)",
        "type": "number",
        "advanced": true,
        "help": "Thời gian chờ giữa các lần thử lại, tính bằng mili-giây."
      },
      {
        "key": "stopOnError",
        "label": "Dừng nhánh nếu lỗi",
        "type": "checkbox",
        "advanced": true,
        "help": "Bật: Claude lỗi thì dừng nhánh. Tắt: ghi log lỗi nhưng vẫn chạy node sau."
      }
    ]
  },
  "delay": {
    "type": "delay",
    "label": "Chờ (Delay)",
    "icon": "⏱",
    "color": "#06b6d4",
    "category": "Logic",
    "description": "Tạm dừng trước khi sang node tiếp theo.",
    "inputs": 1,
    "outputs": 1,
    "defaultConfig": {
      "ms": 1000
    },
    "fields": [
      {
        "key": "ms",
        "label": "Thời gian chờ (mili-giây)",
        "type": "number",
        "required": true,
        "help": "Số mili-giây tạm dừng trước khi chạy node tiếp theo. 1000 ms = 1 giây.\nVí dụ: 5000 → workflow dừng 5 giây rồi mới chạy tiếp."
      }
    ]
  },
  "condition": {
    "type": "condition",
    "label": "Điều kiện (If/Else)",
    "icon": "◆",
    "color": "#eab308",
    "category": "Logic",
    "description": "Rẽ nhánh TRUE / FALSE theo điều kiện \"Nếu A … B\".",
    "inputs": 1,
    "outputs": 2,
    "runnable": false,
    "defaultConfig": {
      "left": "{{prev}}",
      "op": "contains",
      "right": "",
      "caseSensitive": false
    },
    "fields": [
      {
        "key": "left",
        "label": "Dữ liệu (A)",
        "type": "text",
        "required": true,
        "placeholder": "{{prev}}",
        "help": "Kết quả của node trước, hoặc {{Tên node}} của một node bất kỳ."
      },
      {
        "key": "op",
        "label": "Phép so sánh",
        "type": "select",
        "required": true,
        "options": [
          {
            "value": "contains",
            "label": "có chứa"
          },
          {
            "value": "not_contains",
            "label": "không chứa"
          },
          {
            "value": "equals",
            "label": "bằng đúng"
          },
          {
            "value": "not_equals",
            "label": "khác"
          },
          {
            "value": "starts_with",
            "label": "bắt đầu bằng"
          },
          {
            "value": "ends_with",
            "label": "kết thúc bằng"
          },
          {
            "value": "regex",
            "label": "khớp regex"
          },
          {
            "value": "is_empty",
            "label": "rỗng"
          },
          {
            "value": "is_not_empty",
            "label": "không rỗng"
          },
          {
            "value": "gt",
            "label": "lớn hơn"
          },
          {
            "value": "gte",
            "label": "lớn hơn hoặc bằng"
          },
          {
            "value": "lt",
            "label": "nhỏ hơn"
          },
          {
            "value": "lte",
            "label": "nhỏ hơn hoặc bằng"
          }
        ]
      },
      {
        "key": "right",
        "label": "Giá trị so sánh (B)",
        "type": "text",
        "placeholder": "vd: OK, 10, 2 * 5"
      },
      {
        "key": "caseSensitive",
        "label": "Phân biệt hoa/thường",
        "type": "checkbox"
      }
    ]
  },
  "notify": {
    "type": "notify",
    "label": "Thông báo",
    "icon": "🔔",
    "color": "#f43f5e",
    "category": "Hành động",
    "description": "Gửi thông báo (toast Windows / trong app). Mặc định tắt hết.",
    "inputs": 1,
    "outputs": 1,
    "defaultConfig": {
      "title": "FlowDeck",
      "message": "",
      "inApp": false,
      "toast": false,
      "stopOnError": false
    },
    "fields": [
      {
        "key": "title",
        "label": "Tiêu đề",
        "type": "text",
        "required": true,
        "help": "Tiêu đề của thông báo. Bắt buộc.\nVí dụ: \"Xong rồi!\" hoặc \"Cảnh báo\"."
      },
      {
        "key": "message",
        "label": "Nội dung",
        "type": "textarea",
        "required": true,
        "placeholder": "vd: Đã chạy xong!",
        "help": "Lời nhắn sẽ hiện ra. Bắt buộc.\nMuốn kèm kết quả của bước khác? Dùng ô \"Kèm theo dữ liệu từ bước khác?\" ngay dưới đây — không cần gõ ký hiệu gì."
      },
      {
        "key": "inApp",
        "label": "Hiện trong app",
        "type": "checkbox",
        "help": "Bật để hiện banner ngay trong cửa sổ FlowDeck. Bật ít nhất một kênh thông báo thì node mới có tác dụng."
      },
      {
        "key": "toast",
        "label": "Toast Windows",
        "type": "checkbox",
        "help": "Bật để hiện thông báo Windows (góc phải màn hình), thấy được cả khi không mở app."
      },
      {
        "key": "stopOnError",
        "label": "Dừng nhánh nếu lỗi",
        "type": "checkbox",
        "advanced": true,
        "help": "Bật: nếu gửi thông báo lỗi thì dừng nhánh. Thường để tắt vì thông báo lỗi không nên chặn workflow."
      }
    ]
  }
};
const retryFields:Field[]=[
  {key:'retries',label:'Thử lại khi lỗi (số lần)',type:'number',min:0,advanced:true},
  {key:'retryDelay',label:'Chờ giữa các lần thử (ms)',type:'number',min:0,advanced:true},
  {key:'stopOnError',label:'Dừng nhánh nếu lỗi',type:'checkbox',advanced:true},
];
function pp(type:string,label:string,icon:string,defaultConfig:Record<string,unknown>,fields:Field[]):NodeDef {
  return {type,label,icon,color:'#4d91b2',category:'Product Planner',description:label,inputs:1,outputs:1,runnable:true,
    defaultConfig:{retries:0,retryDelay:1000,stopOnError:true,...defaultConfig},fields:[...fields,...retryFields]};
}
Object.assign(NODE_DEFS,{
  pp_clone:pp('pp_clone','Clone Master Data','↻',{force:false},[
    {key:'force',label:'Clone lại dù file không đổi',type:'checkbox'},
  ]),
  pp_xuat:pp('pp_xuat','Xuất kết quả tra cứu','↗',{query:''},[
    {key:'query',label:'Từ khóa',type:'text'},
    ...[['brand','Hãng'],['category','Nhóm sản phẩm'],['series','Series'],['status','Trạng thái bán'],['missing','Cột chưa có giá trị'],['has','Cột đã có giá trị']].map(([key,label])=>({key:key!,label:label!,type:'text'})),
    {key:'cols',label:'Cột xuất',type:'textarea',placeholder:'model, brand, list_price',help:'Để trống để xuất các cột mặc định. Nhập khóa cột, cách nhau bằng dấu phẩy.'},
  ]),
  pp_bom:pp('pp_bom','Bốc BOM','▤',{file:'',dung_claude:true,model:'sonnet',effort:'medium'},[
    {key:'file',label:'File BOM',type:'file',required:true},
    {key:'dung_claude',label:'Dùng Claude',type:'checkbox'},
    {key:'model',label:'Model',type:'select',options:['haiku','sonnet','opus'].map(value=>({value,label:value}))},
    {key:'effort',label:'Mức suy luận',type:'select',options:['low','medium','high','xhigh','max'].map(value=>({value,label:value}))},
  ]),
  pp_dat_hang:pp('pp_dat_hang','Tạo phiếu Đặt hàng','▦',{text:'',nguoi_de_nghi:''},[
    {key:'text',label:'Model · Số lượng',type:'textarea',required:true,placeholder:'Mỗi dòng: Model [Tab] Số lượng'},
    {key:'nguoi_de_nghi',label:'Người đề nghị',type:'text'},
  ]),
  pp_viec:pp('pp_viec','Tạo Việc','✓',{title:'',priority:'normal',due_date:'',models:''},[
    {key:'title',label:'Tiêu đề',type:'text',required:true},
    {key:'priority',label:'Ưu tiên',type:'select',options:[{value:'high',label:'Cao'},{value:'normal',label:'Bình thường'},{value:'low',label:'Thấp'}]},
    {key:'due_date',label:'Hạn chót',type:'text',placeholder:'YYYY-MM-DD'},
    {key:'models',label:'Mã gắn kèm',type:'textarea',placeholder:'Mỗi dòng một Model'},
  ]),
  pp_tra:pp('pp_tra','Đọc tồn kho / giá','⌕',{models:''},[
    {key:'models',label:'Danh sách mã',type:'textarea',required:true,placeholder:'Mỗi dòng một Model'},
  ]),
});
export const PALETTE_ORDER=["start","schedule","python","ahk","app","claude","notify","delay","condition","pp_clone","pp_xuat","pp_bom","pp_dat_hang","pp_viec","pp_tra"];
export const DATA_HINT="Truyền dữ liệu: dùng ô \"Kèm theo dữ liệu từ bước khác?\" để lấy kết quả của bước trước hoặc một bước có tên. Người rành kỹ thuật có thể gõ trực tiếp {{prev}} / {{tên_node}} ở phần nâng cao.";
export function categories(){const cats:Record<string,NodeDef[]>={};for(const key of PALETTE_ORDER){const def=NODE_DEFS[key];if(def)(cats[def.category]??=[]).push(def);}return cats;}
