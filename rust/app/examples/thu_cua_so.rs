//! Thử S3 (spec §10): cửa sổ WebView2 (tao + wry) + icon khay (tray-icon + muda) trên
//! Windows, nạp giao diện bản Python đang chạy ở http://127.0.0.1:8760.
//!
//! Chạy trên Windows: `build.bat thu` (bản Python vẫn mở). Kiểm 4 điểm: cửa sổ hiện
//! giao diện thật; bấm X → cửa sổ ẩn, có icon ở khay; bấm icon → cửa sổ hiện lại
//! đúng kích thước; chuột phải → Thoát hẳn → icon mất.

#[cfg(not(windows))]
fn main() {
    println!("thu_cua_so chỉ chạy trên Windows (build.bat thu).");
}

#[cfg(windows)]
fn main() {
    if let Err(e) = win::chay() {
        eprintln!("thu_cua_so: {e}");
        std::process::exit(2);
    }
}

#[cfg(windows)]
mod win {
    use tao::event::{Event, WindowEvent};
    use tao::event_loop::{ControlFlow, EventLoopBuilder};
    use tao::window::WindowBuilder;
    use tray_icon::menu::{Menu, MenuEvent, MenuItem};
    use tray_icon::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
    use wry::WebViewBuilder;

    const HOA_ANH_DAO: [u8; 4] = [244, 163, 190, 255];
    const NHUY: [u8; 4] = [255, 232, 240, 255];

    /// Icon tròn màu hoa anh đào 64×64 (bản thử; Task 29 vẽ khớp Pillow từng điểm ảnh).
    fn icon() -> tray_icon::Icon {
        let n = 64usize;
        let mut rgba = vec![0u8; n * n * 4];
        let le = (n / 16).max(1) as f64;
        let (tam, r_ngoai, r_nhuy) = (n as f64 / 2.0, (n as f64 - 1.0) / 2.0 - le, n as f64 / 6.0);
        for y in 0..n {
            for x in 0..n {
                let (dx, dy) = (x as f64 + 0.5 - tam, y as f64 + 0.5 - tam);
                let d = (dx * dx + dy * dy).sqrt();
                let mau = if d <= r_nhuy { Some(NHUY) } else if d <= r_ngoai { Some(HOA_ANH_DAO) } else { None };
                if let Some(m) = mau {
                    rgba[(y * n + x) * 4..(y * n + x) * 4 + 4].copy_from_slice(&m);
                }
            }
        }
        tray_icon::Icon::from_rgba(rgba, n as u32, n as u32).expect("icon")
    }

    enum Bao {
        Khay(TrayIconEvent),
        Menu(MenuEvent),
    }

    pub fn chay() -> Result<(), String> {
        let event_loop = EventLoopBuilder::<Bao>::with_user_event().build();
        let proxy = event_loop.create_proxy();
        TrayIconEvent::set_event_handler(Some({
            let p = proxy.clone();
            move |e| {
                let _ = p.send_event(Bao::Khay(e));
            }
        }));
        MenuEvent::set_event_handler(Some(move |e| {
            let _ = proxy.send_event(Bao::Menu(e));
        }));

        let window = WindowBuilder::new()
            .with_title("Product Planner — thử")
            .with_inner_size(tao::dpi::LogicalSize::new(1600.0, 900.0))
            .build(&event_loop)
            .map_err(|e| e.to_string())?;
        let _webview = WebViewBuilder::new()
            .with_url("http://127.0.0.1:8760")
            .build(&window)
            .map_err(|e| e.to_string())?;

        let mo = MenuItem::new("Mở Product Planner", true, None);
        let thoat = MenuItem::new("Thoát hẳn", true, None);
        let menu = Menu::new();
        menu.append(&mo).map_err(|e| e.to_string())?;
        menu.append(&thoat).map_err(|e| e.to_string())?;
        let mut khay = Some(
            TrayIconBuilder::new()
                .with_tooltip("Product Planner")
                .with_icon(icon())
                .with_menu(Box::new(menu))
                .with_menu_on_left_click(false)
                .build()
                .map_err(|e| e.to_string())?,
        );
        let (id_mo, id_thoat) = (mo.id().clone(), thoat.id().clone());

        event_loop.run(move |event, _, control_flow| {
            *control_flow = ControlFlow::Wait;
            let hien = |w: &tao::window::Window| {
                w.set_visible(true);
                w.set_minimized(false);
                w.set_focus();
            };
            match event {
                Event::WindowEvent { event: WindowEvent::CloseRequested, .. } => window.set_visible(false),
                Event::UserEvent(Bao::Khay(TrayIconEvent::Click {
                    button: MouseButton::Left, button_state: MouseButtonState::Up, ..
                })) => hien(&window),
                Event::UserEvent(Bao::Menu(e)) if e.id == id_mo => hien(&window),
                Event::UserEvent(Bao::Menu(e)) if e.id == id_thoat => {
                    khay.take();
                    *control_flow = ControlFlow::Exit;
                }
                _ => {}
            }
        });
    }
}
