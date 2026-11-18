use std::{collections::VecDeque,sync::Mutex};
use serde_json::Value;
#[derive(Clone)]
pub struct SuKien {pub seq:u64,pub loai:&'static str,pub du_lieu:Value}
#[derive(Default)]
pub struct BoDem {inner:Mutex<(u64,usize,VecDeque<SuKien>)>}
impl BoDem {
    pub fn day(&self,loai:&'static str,d:Value)->u64 {
        let mut g=self.inner.lock().unwrap_or_else(|e|e.into_inner());g.0+=1;let seq=g.0;
        g.1+=d.to_string().len();g.2.push_back(SuKien{seq,loai,du_lieu:d});
        while g.2.len()>5000 || g.1>8*1024*1024 {if let Some(e)=g.2.pop_front(){g.1=g.1.saturating_sub(e.du_lieu.to_string().len());}}
        seq
    }
    pub fn tu(&self,sau:u64)->(Vec<SuKien>,u64){let g=self.inner.lock().unwrap_or_else(|e|e.into_inner());(g.2.iter().filter(|e|e.seq>sau).cloned().collect(),g.0)}
}
