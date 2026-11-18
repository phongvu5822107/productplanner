use chrono::{Datelike, NaiveDateTime, Timelike};
use std::collections::BTreeSet;

pub struct Cron { fields: Vec<BTreeSet<u32>> }
impl Cron {
    pub fn phan_tich(s: &str) -> Result<Self,String> {
        let mut parts: Vec<_> = s.split_whitespace().collect();
        if parts.len() == 6 && parts[0] == "0" { parts.remove(0); }
        if parts.len() != 5 { return Err("Cron cần 5 trường (hoặc giây bằng 0).".into()); }
        let bounds = [(0,59),(0,23),(1,31),(1,12),(0,7)];
        let mut fields = Vec::new();
        for (i,p) in parts.iter().enumerate() {
            let (lo,hi) = bounds[i];
            let number = |s: &str| -> Result<u32,String> {
                let names: &[&str] = match i {3 => &["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"],4 => &["SUN","MON","TUE","WED","THU","FRI","SAT"],_=>&[]};
                let n = names.iter().position(|n| n.eq_ignore_ascii_case(s)).map(|n| n as u32 + if i==3 {1} else {0})
                    .or_else(|| s.parse::<u32>().ok()).ok_or_else(|| format!("Cron sai giá trị: {s}"))?;
                if n<lo || n>hi { return Err(format!("Cron ngoài khoảng: {s}")); } Ok(n)
            };
            let mut set = BTreeSet::new();
            for term in p.split(',') {
                let (range,step) = match term.split_once('/') {
                    Some((r,n)) => (r,n.parse::<u32>().ok().filter(|n| *n>0 && *n<=hi+1).ok_or("Cron sai bước.")?), None => (term,1)
                };
                let (a,b) = if range=="*" {(lo,hi)} else if let Some((a,b))=range.split_once('-') {(number(a)?,number(b)?)} else {let n=number(range)?;(n,n)};
                if a>b { return Err("Cron có khoảng đảo ngược.".into()); }
                for n in (a..=b).step_by(step as usize) { set.insert(if i==4 && n==7 {0} else {n}); }
            }
            fields.push(set);
        }
        Ok(Self{fields})
    }
    pub fn khop(&self,t:NaiveDateTime)->bool {
        [t.minute(),t.hour(),t.day(),t.month(),t.weekday().num_days_from_sunday()].iter().zip(&self.fields).all(|(n,set)| set.contains(n))
    }
}
