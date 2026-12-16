(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const u of document.querySelectorAll('link[rel="modulepreload"]'))r(u);new MutationObserver(u=>{for(const f of u)if(f.type==="childList")for(const h of f.addedNodes)h.tagName==="LINK"&&h.rel==="modulepreload"&&r(h)}).observe(document,{childList:!0,subtree:!0});function i(u){const f={};return u.integrity&&(f.integrity=u.integrity),u.referrerPolicy&&(f.referrerPolicy=u.referrerPolicy),u.crossOrigin==="use-credentials"?f.credentials="include":u.crossOrigin==="anonymous"?f.credentials="omit":f.credentials="same-origin",f}function r(u){if(u.ep)return;u.ep=!0;const f=i(u);fetch(u.href,f)}})();var sd={exports:{}},ol={};var tv;function Xy(){if(tv)return ol;tv=1;var o=Symbol.for("react.transitional.element"),e=Symbol.for("react.fragment");function i(r,u,f){var h=null;if(f!==void 0&&(h=""+f),u.key!==void 0&&(h=""+u.key),"key"in u){f={};for(var d in u)d!=="key"&&(f[d]=u[d])}else f=u;return u=f.ref,{$$typeof:o,type:r,key:h,ref:u!==void 0?u:null,props:f}}return ol.Fragment=e,ol.jsx=i,ol.jsxs=i,ol}var ev;function qy(){return ev||(ev=1,sd.exports=Xy()),sd.exports}var E=qy(),rd={exports:{}},ce={};var nv;function Wy(){if(nv)return ce;nv=1;var o=Symbol.for("react.transitional.element"),e=Symbol.for("react.portal"),i=Symbol.for("react.fragment"),r=Symbol.for("react.strict_mode"),u=Symbol.for("react.profiler"),f=Symbol.for("react.consumer"),h=Symbol.for("react.context"),d=Symbol.for("react.forward_ref"),m=Symbol.for("react.suspense"),p=Symbol.for("react.memo"),S=Symbol.for("react.lazy"),_=Symbol.for("react.activity"),v=Symbol.for("react.view_transition"),M=Symbol.iterator;function b(w){return w===null||typeof w!="object"?null:(w=M&&w[M]||w["@@iterator"],typeof w=="function"?w:null)}var N={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},x=Object.assign,y={};function U(w,Q,xt){this.props=w,this.context=Q,this.refs=y,this.updater=xt||N}U.prototype.isReactComponent={},U.prototype.setState=function(w,Q){if(typeof w!="object"&&typeof w!="function"&&w!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,w,Q,"setState")},U.prototype.forceUpdate=function(w){this.updater.enqueueForceUpdate(this,w,"forceUpdate")};function I(){}I.prototype=U.prototype;function L(w,Q,xt){this.props=w,this.context=Q,this.refs=y,this.updater=xt||N}var F=L.prototype=new I;F.constructor=L,x(F,U.prototype),F.isPureReactComponent=!0;var z=Array.isArray;function T(){}var D={H:null,A:null,T:null,S:null},J=Object.prototype.hasOwnProperty;function B(w,Q,xt){var Et=xt.ref;return{$$typeof:o,type:w,key:Q,ref:Et!==void 0?Et:null,props:xt}}function q(w,Q){return B(w.type,Q,w.props)}function tt(w){return typeof w=="object"&&w!==null&&w.$$typeof===o}function ht(w){var Q={"=":"=0",":":"=2"};return"$"+w.replace(/[=:]/g,function(xt){return Q[xt]})}var k=/\/+/g;function at(w,Q){return typeof w=="object"&&w!==null&&w.key!=null?ht(""+w.key):Q.toString(36)}function Y(w){switch(w.status){case"fulfilled":return w.value;case"rejected":throw w.reason;default:switch(typeof w.status=="string"?w.then(T,T):(w.status="pending",w.then(function(Q){w.status==="pending"&&(w.status="fulfilled",w.value=Q)},function(Q){w.status==="pending"&&(w.status="rejected",w.reason=Q)})),w.status){case"fulfilled":return w.value;case"rejected":throw w.reason}}throw w}function X(w,Q,xt,Et,Tt){var Gt=typeof w;(Gt==="undefined"||Gt==="boolean")&&(w=null);var $t=!1;if(w===null)$t=!0;else switch(Gt){case"bigint":case"string":case"number":$t=!0;break;case"object":switch(w.$$typeof){case o:case e:$t=!0;break;case S:return $t=w._init,X($t(w._payload),Q,xt,Et,Tt)}}if($t)return Tt=Tt(w),$t=Et===""?"."+at(w,0):Et,z(Tt)?(xt="",$t!=null&&(xt=$t.replace(k,"$&/")+"/"),X(Tt,Q,xt,"",function(xe){return xe})):Tt!=null&&(tt(Tt)&&(Tt=q(Tt,xt+(Tt.key==null||w&&w.key===Tt.key?"":(""+Tt.key).replace(k,"$&/")+"/")+$t)),Q.push(Tt)),1;$t=0;var yt=Et===""?".":Et+":";if(z(w))for(var Nt=0;Nt<w.length;Nt++)Et=w[Nt],Gt=yt+at(Et,Nt),$t+=X(Et,Q,xt,Gt,Tt);else if(Nt=b(w),typeof Nt=="function")for(w=Nt.call(w),Nt=0;!(Et=w.next()).done;)Et=Et.value,Gt=yt+at(Et,Nt++),$t+=X(Et,Q,xt,Gt,Tt);else if(Gt==="object"){if(typeof w.then=="function")return X(Y(w),Q,xt,Et,Tt);throw Q=String(w),Error("Objects are not valid as a React child (found: "+(Q==="[object Object]"?"object with keys {"+Object.keys(w).join(", ")+"}":Q)+"). If you meant to render a collection of children, use an array instead.")}return $t}function ut(w,Q,xt){if(w==null)return w;var Et=[],Tt=0;return X(w,Et,"","",function(Gt){return Q.call(xt,Gt,Tt++)}),Et}function it(w){if(w._status===-1){var Q=w._result,xt=Q();xt.then(function(Et){(w._status===0||w._status===-1)&&(w._status=1,w._result=Et,xt.status===void 0&&(xt.status="fulfilled",xt.value=Et))},function(Et){(w._status===0||w._status===-1)&&(w._status=2,w._result=Et,xt.status===void 0&&(xt.status="rejected",xt.reason=Et))}),w._status===-1&&(w._status=0,w._result=xt)}if(w._status===1)return w._result.default;throw w._result}var ft=typeof reportError=="function"?reportError:function(w){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var Q=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof w=="object"&&w!==null&&typeof w.message=="string"?String(w.message):String(w),error:w});if(!window.dispatchEvent(Q))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",w);return}console.error(w)};function Mt(w){var Q=D.T,xt={};xt.types=Q!==null?Q.types:null,D.T=xt;try{var Et=w(),Tt=D.S;Tt!==null&&Tt(xt,Et),typeof Et=="object"&&Et!==null&&typeof Et.then=="function"&&Et.then(T,ft)}catch(Gt){ft(Gt)}finally{Q!==null&&xt.types!==null&&(Q.types=xt.types),D.T=Q}}function qt(w){var Q=D.T;if(Q!==null){var xt=Q.types;xt===null?Q.types=[w]:xt.indexOf(w)===-1&&xt.push(w)}else Mt(qt.bind(null,w))}var ee={map:ut,forEach:function(w,Q,xt){ut(w,function(){Q.apply(this,arguments)},xt)},count:function(w){var Q=0;return ut(w,function(){Q++}),Q},toArray:function(w){return ut(w,function(Q){return Q})||[]},only:function(w){if(!tt(w))throw Error("React.Children.only expected to receive a single React element child.");return w}};return ce.Activity=_,ce.Children=ee,ce.Component=U,ce.Fragment=i,ce.Profiler=u,ce.PureComponent=L,ce.StrictMode=r,ce.Suspense=m,ce.ViewTransition=v,ce.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=D,ce.__COMPILER_RUNTIME={__proto__:null,c:function(w){return D.H.useMemoCache(w)}},ce.addTransitionType=qt,ce.cache=function(w){return function(){return w.apply(null,arguments)}},ce.cacheSignal=function(){return null},ce.cloneElement=function(w,Q,xt){if(w==null)throw Error("The argument must be a React element, but you passed "+w+".");var Et=x({},w.props),Tt=w.key;if(Q!=null)for(Gt in Q.key!==void 0&&(Tt=""+Q.key),Q)!J.call(Q,Gt)||Gt==="key"||Gt==="__self"||Gt==="__source"||Gt==="ref"&&Q.ref===void 0||(Et[Gt]=Q[Gt]);var Gt=arguments.length-2;if(Gt===1)Et.children=xt;else if(1<Gt){for(var $t=Array(Gt),yt=0;yt<Gt;yt++)$t[yt]=arguments[yt+2];Et.children=$t}return B(w.type,Tt,Et)},ce.createContext=function(w){return w={$$typeof:h,_currentValue:w,_currentValue2:w,_threadCount:0,Provider:null,Consumer:null},w.Provider=w,w.Consumer={$$typeof:f,_context:w},w},ce.createElement=function(w,Q,xt){var Et,Tt={},Gt=null;if(Q!=null)for(Et in Q.key!==void 0&&(Gt=""+Q.key),Q)J.call(Q,Et)&&Et!=="key"&&Et!=="__self"&&Et!=="__source"&&(Tt[Et]=Q[Et]);var $t=arguments.length-2;if($t===1)Tt.children=xt;else if(1<$t){for(var yt=Array($t),Nt=0;Nt<$t;Nt++)yt[Nt]=arguments[Nt+2];Tt.children=yt}if(w&&w.defaultProps)for(Et in $t=w.defaultProps,$t)Tt[Et]===void 0&&(Tt[Et]=$t[Et]);return B(w,Gt,Tt)},ce.createRef=function(){return{current:null}},ce.forwardRef=function(w){return{$$typeof:d,render:w}},ce.isValidElement=tt,ce.lazy=function(w){return{$$typeof:S,_payload:{_status:-1,_result:w},_init:it}},ce.memo=function(w,Q){return{$$typeof:p,type:w,compare:Q===void 0?null:Q}},ce.startTransition=Mt,ce.unstable_useCacheRefresh=function(){return D.H.useCacheRefresh()},ce.use=function(w){return D.H.use(w)},ce.useActionState=function(w,Q,xt){return D.H.useActionState(w,Q,xt)},ce.useCallback=function(w,Q){return D.H.useCallback(w,Q)},ce.useContext=function(w){return D.H.useContext(w)},ce.useDebugValue=function(){},ce.useDeferredValue=function(w,Q){return D.H.useDeferredValue(w,Q)},ce.useEffect=function(w,Q){return D.H.useEffect(w,Q)},ce.useEffectEvent=function(w){return D.H.useEffectEvent(w)},ce.useId=function(){return D.H.useId()},ce.useImperativeHandle=function(w,Q,xt){return D.H.useImperativeHandle(w,Q,xt)},ce.useInsertionEffect=function(w,Q){return D.H.useInsertionEffect(w,Q)},ce.useLayoutEffect=function(w,Q){return D.H.useLayoutEffect(w,Q)},ce.useMemo=function(w,Q){return D.H.useMemo(w,Q)},ce.useOptimistic=function(w,Q){return D.H.useOptimistic(w,Q)},ce.useReducer=function(w,Q,xt){return D.H.useReducer(w,Q,xt)},ce.useRef=function(w){return D.H.useRef(w)},ce.useState=function(w){return D.H.useState(w)},ce.useSyncExternalStore=function(w,Q,xt){return D.H.useSyncExternalStore(w,Q,xt)},ce.useTransition=function(){return D.H.useTransition()},ce.version="19.3.1",ce}var iv;function Pp(){return iv||(iv=1,rd.exports=Wy()),rd.exports}var At=Pp(),od={exports:{}},ll={},ld={exports:{}},ud={};var av;function Yy(){return av||(av=1,(function(o){function e(Y,X){var ut=Y.length;Y.push(X);t:for(;0<ut;){var it=ut-1>>>1,ft=Y[it];if(0<u(ft,X))Y[it]=X,Y[ut]=ft,ut=it;else break t}}function i(Y){return Y.length===0?null:Y[0]}function r(Y){if(Y.length===0)return null;var X=Y[0],ut=Y.pop();if(ut!==X){Y[0]=ut;t:for(var it=0,ft=Y.length,Mt=ft>>>1;it<Mt;){var qt=2*(it+1)-1,ee=Y[qt],w=qt+1,Q=Y[w];if(0>u(ee,ut))w<ft&&0>u(Q,ee)?(Y[it]=Q,Y[w]=ut,it=w):(Y[it]=ee,Y[qt]=ut,it=qt);else if(w<ft&&0>u(Q,ut))Y[it]=Q,Y[w]=ut,it=w;else break t}}return X}function u(Y,X){var ut=Y.sortIndex-X.sortIndex;return ut!==0?ut:Y.id-X.id}if(o.unstable_now=void 0,typeof performance=="object"&&typeof performance.now=="function"){var f=performance;o.unstable_now=function(){return f.now()}}else{var h=Date,d=h.now();o.unstable_now=function(){return h.now()-d}}var m=[],p=[],S=1,_=null,v=3,M=!1,b=!1,N=!1,x=!1,y=typeof setTimeout=="function"?setTimeout:null,U=typeof clearTimeout=="function"?clearTimeout:null,I=typeof setImmediate<"u"?setImmediate:null;function L(Y){for(var X=i(p);X!==null;){if(X.callback===null)r(p);else if(X.startTime<=Y)r(p),X.sortIndex=X.expirationTime,e(m,X);else break;X=i(p)}}function F(Y){if(N=!1,L(Y),!b)if(i(m)!==null)b=!0,z||(z=!0,tt());else{var X=i(p);X!==null&&at(F,X.startTime-Y)}}var z=!1,T=-1,D=5,J=-1;function B(){return x?!0:!(o.unstable_now()-J<D)}function q(){if(x=!1,z){var Y=o.unstable_now();J=Y;var X=!0;try{t:{b=!1,N&&(N=!1,U(T),T=-1),M=!0;var ut=v;try{e:{for(L(Y),_=i(m);_!==null&&!(_.expirationTime>Y&&B());){var it=_.callback;if(typeof it=="function"){_.callback=null,v=_.priorityLevel;var ft=it(_.expirationTime<=Y);if(Y=o.unstable_now(),typeof ft=="function"){_.callback=ft,L(Y),X=!0;break e}_===i(m)&&r(m),L(Y)}else r(m);_=i(m)}if(_!==null)X=!0;else{var Mt=i(p);Mt!==null&&at(F,Mt.startTime-Y),X=!1}}break t}finally{_=null,v=ut,M=!1}X=void 0}}finally{X?tt():z=!1}}}var tt;if(typeof I=="function")tt=function(){I(q)};else if(typeof MessageChannel<"u"){var ht=new MessageChannel,k=ht.port2;ht.port1.onmessage=q,tt=function(){k.postMessage(null)}}else tt=function(){y(q,0)};function at(Y,X){T=y(function(){Y(o.unstable_now())},X)}o.unstable_IdlePriority=5,o.unstable_ImmediatePriority=1,o.unstable_LowPriority=4,o.unstable_NormalPriority=3,o.unstable_Profiling=null,o.unstable_UserBlockingPriority=2,o.unstable_cancelCallback=function(Y){Y.callback=null},o.unstable_forceFrameRate=function(Y){0>Y||125<Y?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):D=0<Y?Math.floor(1e3/Y):5},o.unstable_getCurrentPriorityLevel=function(){return v},o.unstable_next=function(Y){switch(v){case 1:case 2:case 3:var X=3;break;default:X=v}var ut=v;v=X;try{return Y()}finally{v=ut}},o.unstable_requestPaint=function(){x=!0},o.unstable_runWithPriority=function(Y,X){switch(Y){case 1:case 2:case 3:case 4:case 5:break;default:Y=3}var ut=v;v=Y;try{return X()}finally{v=ut}},o.unstable_scheduleCallback=function(Y,X,ut){var it=o.unstable_now();switch(typeof ut=="object"&&ut!==null?(ut=ut.delay,ut=typeof ut=="number"&&0<ut?it+ut:it):ut=it,Y){case 1:var ft=-1;break;case 2:ft=250;break;case 5:ft=1073741823;break;case 4:ft=1e4;break;default:ft=5e3}return ft=ut+ft,Y={id:S++,callback:X,priorityLevel:Y,startTime:ut,expirationTime:ft,sortIndex:-1},ut>it?(Y.sortIndex=ut,e(p,Y),i(m)===null&&Y===i(p)&&(N?(U(T),T=-1):N=!0,at(F,ut-it))):(Y.sortIndex=ft,e(m,Y),b||M||(b=!0,z||(z=!0,tt()))),Y},o.unstable_shouldYield=B,o.unstable_wrapCallback=function(Y){var X=v;return function(){var ut=v;v=X;try{return Y.apply(this,arguments)}finally{v=ut}}}})(ud)),ud}var sv;function jy(){return sv||(sv=1,ld.exports=Yy()),ld.exports}var cd={exports:{}},Fn={};var rv;function Zy(){if(rv)return Fn;rv=1;var o=Pp();function e(S){var _="https://react.dev/errors/"+S;if(1<arguments.length){_+="?args[]="+encodeURIComponent(arguments[1]);for(var v=2;v<arguments.length;v++)_+="&args[]="+encodeURIComponent(arguments[v])}return"Minified React error #"+S+"; visit "+_+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function i(){}var r={d:{f:i,r:function(){throw Error(e(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},u=Symbol.for("react.portal"),f=Symbol.for("react.recoverable"),h=Symbol.for("react.optimistic_key");function d(S,_,v){var M=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:u,key:M==null?null:M===h?h:""+M,children:S,containerInfo:_,implementation:v}}var m=o.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function p(S,_){if(S==="font")return"";if(typeof _=="string")return _==="use-credentials"?_:""}return Fn.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=r,Fn.browser=function(S){return{$$typeof:f,_reason:S}},Fn.createPortal=function(S,_){var v=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!_||_.nodeType!==1&&_.nodeType!==9&&_.nodeType!==11)throw Error(e(299));return d(S,_,null,v)},Fn.flushSync=function(S){var _=m.T,v=r.p;try{if(m.T=null,r.p=2,S)return S()}finally{m.T=_,r.p=v,r.d.f()}},Fn.preconnect=function(S,_){typeof S=="string"&&(_?(_=_.crossOrigin,_=typeof _=="string"?_==="use-credentials"?_:"":void 0):_=null,r.d.C(S,_))},Fn.prefetchDNS=function(S){typeof S=="string"&&r.d.D(S)},Fn.preinit=function(S,_){if(typeof S=="string"&&_&&typeof _.as=="string"){var v=_.as,M=p(v,_.crossOrigin),b=typeof _.integrity=="string"?_.integrity:void 0,N=typeof _.fetchPriority=="string"?_.fetchPriority:void 0;v==="style"?r.d.S(S,typeof _.precedence=="string"?_.precedence:void 0,{crossOrigin:M,integrity:b,fetchPriority:N}):v==="script"&&r.d.X(S,{crossOrigin:M,integrity:b,fetchPriority:N,nonce:typeof _.nonce=="string"?_.nonce:void 0})}},Fn.preinitModule=function(S,_){if(typeof S=="string")if(typeof _=="object"&&_!==null){if(_.as==null||_.as==="script"){var v=p(_.as,_.crossOrigin);r.d.M(S,{crossOrigin:v,integrity:typeof _.integrity=="string"?_.integrity:void 0,nonce:typeof _.nonce=="string"?_.nonce:void 0,fetchPriority:typeof _.fetchPriority=="string"?_.fetchPriority:void 0})}}else _==null&&r.d.M(S)},Fn.preload=function(S,_){if(typeof S=="string"&&typeof _=="object"&&_!==null&&typeof _.as=="string"){var v=_.as,M=p(v,_.crossOrigin);r.d.L(S,v,{crossOrigin:M,integrity:typeof _.integrity=="string"?_.integrity:void 0,nonce:typeof _.nonce=="string"?_.nonce:void 0,type:typeof _.type=="string"?_.type:void 0,fetchPriority:typeof _.fetchPriority=="string"?_.fetchPriority:void 0,referrerPolicy:typeof _.referrerPolicy=="string"?_.referrerPolicy:void 0,imageSrcSet:typeof _.imageSrcSet=="string"?_.imageSrcSet:void 0,imageSizes:typeof _.imageSizes=="string"?_.imageSizes:void 0,media:typeof _.media=="string"?_.media:void 0})}},Fn.preloadModule=function(S,_){if(typeof S=="string")if(_){var v=p(_.as,_.crossOrigin);r.d.m(S,{as:typeof _.as=="string"&&_.as!=="script"?_.as:void 0,crossOrigin:v,integrity:typeof _.integrity=="string"?_.integrity:void 0,nonce:typeof _.nonce=="string"?_.nonce:void 0,fetchPriority:typeof _.fetchPriority=="string"?_.fetchPriority:void 0})}else r.d.m(S)},Fn.requestFormReset=function(S){r.d.r(S)},Fn.unstable_batchedUpdates=function(S,_){return S(_)},Fn.useFormState=function(S,_,v){return m.H.useFormState(S,_,v)},Fn.useFormStatus=function(){return m.H.useHostTransitionStatus()},Fn.version="19.3.1",Fn}var ov;function Ky(){if(ov)return cd.exports;ov=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(e){console.error(e)}}return o(),cd.exports=Zy(),cd.exports}var lv;function Qy(){if(lv)return ll;lv=1;var o=jy(),e=Pp(),i=Ky();function r(t){var n="https://react.dev/errors/"+t;if(1<arguments.length){n+="?args[]="+encodeURIComponent(arguments[1]);for(var a=2;a<arguments.length;a++)n+="&args[]="+encodeURIComponent(arguments[a])}return"Minified React error #"+t+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function u(t){return!(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)}function f(t){for(var n=t,a=n;a&&!a.alternate;)n=a,(n.flags&4098)!==0&&(t=n.return),a=n.return;for(;n.return;)n=n.return;return n.tag===3?t:null}function h(t){if(t.tag===13){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function d(t){if(t.tag===31){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function m(t){if(f(t)!==t)throw Error(r(188))}function p(t){var n=t.alternate;if(!n){if(n=f(t),n===null)throw Error(r(188));return n!==t?null:t}for(var a=t,s=n;;){var l=a.return;if(l===null)break;var c=l.alternate;if(c===null){if(s=l.return,s!==null){a=s;continue}break}if(l.child===c.child){for(c=l.child;c;){if(c===a)return m(l),t;if(c===s)return m(l),n;c=c.sibling}throw Error(r(188))}if(a.return!==s.return)a=l,s=c;else{for(var g=!1,R=l.child;R;){if(R===a){g=!0,a=l,s=c;break}if(R===s){g=!0,s=l,a=c;break}R=R.sibling}if(!g){for(R=c.child;R;){if(R===a){g=!0,a=c,s=l;break}if(R===s){g=!0,s=c,a=l;break}R=R.sibling}if(!g)throw Error(r(189))}}if(a.alternate!==s)throw Error(r(190))}if(a.tag!==3)throw Error(r(188));return a.stateNode.current===a?t:n}function S(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t;for(t=t.child;t!==null;){if(n=S(t),n!==null)return n;t=t.sibling}return null}function _(t,n,a,s,l,c){for(;t!==null;){if((t.tag===5||t.tag===27||t.tag===6)&&a(t,s,l,c)||(t.tag!==22||t.memoizedState===null)&&(n||t.tag!==5&&t.tag!==27)&&_(t.child,n,a,s,l,c))return!0;t=t.sibling}return!1}function v(t){for(t=t.return;t!==null;){if(t.tag===3||t.tag===5||t.tag===27)return t;t=t.return}return null}function M(t){var n=!1;for(t=t.return;t!==null&&(t.tag===4&&(n=!0),!(t.tag===3||t.tag===5||t.tag===27));)t=t.return;return n}function b(t){var n=[null,null],a=v(t);return a===null||N(n,t,a.child,{foundSelf:!1}),n}function N(t,n,a,s){for(;a!==null;){if(a===n)s.foundSelf=!0;else if(a.tag===5||a.tag===27||a.tag===6){if(s.foundSelf)return t[1]=a,!0;t[0]=a}else if((a.tag!==22||a.memoizedState===null)&&N(t,n,a.child,s))return!0;a=a.sibling}return!1}function x(t){switch(t.tag){case 5:case 27:case 6:return t.stateNode;case 3:return t.stateNode.containerInfo;default:throw Error(r(559))}}var y=null,U=null;function I(t,n,a){return t===a?!0:t===n?(y=t,!0):!1}function L(t,n,a){return t===a?(U=t,!1):t===n?(U!==null&&(y=t),!0):!1}function F(t){if(t===null)return null;do t=t===null?null:t.return;while(t&&t.tag!==5&&t.tag!==27&&t.tag!==3);return t||null}function z(t,n,a){for(var s=0,l=t;l;l=a(l))s++;l=0;for(var c=n;c;c=a(c))l++;for(;0<s-l;)t=a(t),s--;for(;0<l-s;)n=a(n),l--;for(;s--;){if(t===n||n!==null&&t===n.alternate)return t;t=a(t),n=a(n)}return null}var T=Object.assign,D=Symbol.for("react.element"),J=Symbol.for("react.transitional.element"),B=Symbol.for("react.portal"),q=Symbol.for("react.fragment"),tt=Symbol.for("react.strict_mode"),ht=Symbol.for("react.profiler"),k=Symbol.for("react.consumer"),at=Symbol.for("react.context"),Y=Symbol.for("react.forward_ref"),X=Symbol.for("react.suspense"),ut=Symbol.for("react.suspense_list"),it=Symbol.for("react.memo"),ft=Symbol.for("react.lazy"),Mt=Symbol.for("react.activity"),qt=Symbol.for("react.legacy_hidden"),ee=Symbol.for("react.memo_cache_sentinel"),w=Symbol.for("react.view_transition"),Q=Symbol.for("react.recoverable"),xt=Symbol.iterator;function Et(t){return t===null||typeof t!="object"?null:(t=xt&&t[xt]||t["@@iterator"],typeof t=="function"?t:null)}var Tt=Symbol.for("react.client.reference");function Gt(t){if(t==null)return null;if(typeof t=="function")return t.$$typeof===Tt?null:t.displayName||t.name||null;if(typeof t=="string")return t;switch(t){case q:return"Fragment";case ht:return"Profiler";case tt:return"StrictMode";case X:return"Suspense";case ut:return"SuspenseList";case Mt:return"Activity";case w:return"ViewTransition"}if(typeof t=="object")switch(t.$$typeof){case B:return"Portal";case at:return t.displayName||"Context";case k:return(t._context.displayName||"Context")+".Consumer";case Y:var n=t.render;return t=t.displayName,t||(t=n.displayName||n.name||"",t=t!==""?"ForwardRef("+t+")":"ForwardRef"),t;case it:return n=t.displayName||null,n!==null?n:Gt(t.type)||"Memo";case ft:n=t._payload,t=t._init;try{return Gt(t(n))}catch{}}return null}var $t=Array.isArray,yt=e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Nt=i.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,xe={pending:!1,data:null,method:null,action:null},ge=[],Je=-1;function Oe(t){return{current:t}}function Ce(t){0>Je||(t.current=ge[Je],ge[Je]=null,Je--)}function se(t,n){Je++,ge[Je]=t.current,t.current=n}var rn=Oe(null),$e=Oe(null),kt=Oe(null),ie=Oe(null);function He(t,n){switch(se(kt,n),se($e,t),se(rn,null),n.nodeType){case 9:case 11:t=(t=n.documentElement)&&(t=t.namespaceURI)?u0(t):0;break;default:if(t=n.tagName,n=n.namespaceURI)n=u0(n),t=c0(n,t);else switch(t){case"svg":t=1;break;case"math":t=2;break;default:t=0}}Ce(rn),se(rn,t)}function W(){Ce(rn),Ce($e),Ce(kt)}function dn(t){var n=t.memoizedState;n!==null&&(Gr._currentValue=n.memoizedState,se(ie,t)),n=rn.current;var a=c0(n,t.type);n!==a&&(se($e,t),se(rn,a))}function Ee(t){$e.current===t&&(Ce(rn),Ce($e)),ie.current===t&&(Ce(ie),Gr._currentValue=xe)}var je,Bt;function Ze(t){if(je===void 0)try{throw Error()}catch(a){var n=a.stack.trim().match(/\n( *(at )?)/);je=n&&n[1]||"",Bt=-1<a.stack.indexOf(`
    at`)?" (<anonymous>)":-1<a.stack.indexOf("@")?"@unknown:0:0":""}return`
`+je+t+Bt}var ne=!1;function le(t,n){if(!t||ne)return"";ne=!0;var a=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var s={DetermineComponentFrameRoot:function(){try{if(n){var vt=function(){throw Error()};if(Object.defineProperty(vt.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(vt,[])}catch(Ht){var j=Ht}Reflect.construct(t,[],vt)}else{try{vt.call()}catch(Ht){j=Ht}vt=!1;try{var rt=Object.getOwnPropertyDescriptor(t.prototype,"props");Object.defineProperty(t.prototype,"props",{configurable:!0,set:function(){throw Error()}}),vt=!0,new t}finally{vt&&(rt!==void 0?Object.defineProperty(t.prototype,"props",rt):delete t.prototype.props)}}}else{try{throw Error()}catch(Ht){j=Ht}(vt=t())&&typeof vt.catch=="function"&&vt.catch(function(){})}}catch(Ht){if(Ht&&j&&typeof Ht.stack=="string")return[Ht.stack,j.stack]}return[null,null]}};s.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var l=Object.getOwnPropertyDescriptor(s.DetermineComponentFrameRoot,"name");l&&l.configurable&&Object.defineProperty(s.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var c=s.DetermineComponentFrameRoot(),g=c[0],R=c[1];if(g&&R){var P=g.split(`
`),K=R.split(`
`);for(l=s=0;s<P.length&&!P[s].includes("DetermineComponentFrameRoot");)s++;for(;l<K.length&&!K[l].includes("DetermineComponentFrameRoot");)l++;if(s===P.length||l===K.length)for(s=P.length-1,l=K.length-1;1<=s&&0<=l&&P[s]!==K[l];)l--;for(;1<=s&&0<=l;s--,l--)if(P[s]!==K[l]){if(s!==1||l!==1)do if(s--,l--,0>l||P[s]!==K[l]){var ot=`
`+P[s].replace(" at new "," at ");return t.displayName&&ot.includes("<anonymous>")&&(ot=ot.replace("<anonymous>",t.displayName)),ot}while(1<=s&&0<=l);break}}}finally{ne=!1,Error.prepareStackTrace=a}return(a=t?t.displayName||t.name:"")?Ze(a):""}function O(t,n){switch(t.tag){case 26:case 27:case 5:return Ze(t.type);case 16:return Ze("Lazy");case 13:return t.child!==n&&n!==null?Ze("Suspense Fallback"):Ze("Suspense");case 19:return Ze("SuspenseList");case 0:case 15:return le(t.type,!1);case 11:return le(t.type.render,!1);case 1:return le(t.type,!0);case 31:return Ze("Activity");case 30:return Ze("ViewTransition");default:return""}}function A(t){try{var n="",a=null;do n+=O(t,a),a=t,t=t.return;while(t);return n}catch(s){return`
Error generating stack: `+s.message+`
`+s.stack}}var et=Object.prototype.hasOwnProperty,Rt=o.unstable_scheduleCallback,St=o.unstable_cancelCallback,Ut=o.unstable_shouldYield,It=o.unstable_requestPaint,dt=o.unstable_now,gt=o.unstable_getCurrentPriorityLevel,Lt=o.unstable_ImmediatePriority,H=o.unstable_UserBlockingPriority,mt=o.unstable_NormalPriority,pt=o.unstable_LowPriority,Ot=o.unstable_IdlePriority,Ct=o.log,Pt=o.unstable_setDisableYieldValue,Jt=null,ae=null;function bt(t){if(typeof Ct=="function"&&Pt(t),ae&&typeof ae.setStrictMode=="function")try{ae.setStrictMode(Jt,t)}catch{}}var Yt=Math.clz32?Math.clz32:Ie,de=Math.log,Vt=Math.LN2;function Ie(t){return t>>>=0,t===0?32:31-(de(t)/Vt|0)|0}var on=256,si=262144,ys=4194304;function Di(t){var n=t&42;if(n!==0)return n;switch(t&-t){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return t&-t;case 262144:case 524288:case 1048576:case 2097152:return t&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return t&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return t}}function tr(t,n,a){var s=t.pendingLanes;if(s===0)return 0;var l=0,c=t.suspendedLanes,g=t.pingedLanes;t=t.warmLanes;var R=s&134217727;return R!==0?(s=R&~c,s!==0?l=Di(s):(g&=R,g!==0?l=Di(g):a||(a=R&~t,a!==0&&(l=Di(a))))):(R=s&~c,R!==0?l=Di(R):g!==0?l=Di(g):a||(a=s&~t,a!==0&&(l=Di(a)))),l===0?0:n!==0&&n!==l&&(n&c)===0&&(c=l&-l,a=n&-n,c>=a||c===32&&(a&4194048)!==0)?n:l}function Pa(t,n){return(t.pendingLanes&~(t.suspendedLanes&~t.pingedLanes)&n)===0}function po(t,n){(n&8)!==0&&(n|=n&32);var a=t.entangledLanes;if(a!==0)for(t=t.entanglements,a&=n;0<a;){var s=31-Yt(a),l=1<<s;n|=t[s],a&=~l}return n}function ca(t,n){switch(t){case 1:case 2:case 4:case 8:case 64:return n+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function er(){var t=ys;return ys<<=1,(ys&62914560)===0&&(ys=4194304),t}function nr(t){for(var n=[],a=0;31>a;a++)n.push(t);return n}function Ia(t,n){t.pendingLanes|=n,n!==268435456&&(t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0)}function ir(t,n,a,s,l,c){var g=t.pendingLanes;t.pendingLanes=a,t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0,t.expiredLanes&=a,t.entangledLanes&=a,t.errorRecoveryDisabledLanes&=a,t.shellSuspendCounter=0;var R=t.entanglements,P=t.expirationTimes,K=t.hiddenUpdates;for(a=g&~a;0<a;){var ot=31-Yt(a),vt=1<<ot;R[ot]=0,P[ot]=-1;var j=K[ot];if(j!==null)for(K[ot]=null,ot=0;ot<j.length;ot++){var rt=j[ot];rt!==null&&(rt.lane&=-536870913)}a&=~vt}s!==0&&mo(t,s,0),c!==0&&l===0&&t.tag!==0&&(t.suspendedLanes|=c&~(g&~n))}function mo(t,n,a){t.pendingLanes|=n,t.suspendedLanes&=~n;var s=31-Yt(n);t.entangledLanes|=n,t.entanglements[s]=t.entanglements[s]|1073741824|a&261930}function go(t,n){var a=t.entangledLanes|=n;for(t=t.entanglements;a;){var s=31-Yt(a),l=1<<s;l&n|t[s]&n&&(t[s]|=n),a&=~l}}function za(t,n){var a=n&-n;return a=(a&42)!==0?1:_o(a),(a&(t.suspendedLanes|n))!==0?0:a}function _o(t){switch(t){case 2:t=1;break;case 8:t=4;break;case 32:t=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:t=128;break;case 268435456:t=134217728;break;default:t=0}return t}function ar(t){return t&=-t,2<t?8<t?(t&134217727)!==0?32:268435456:8:2}function vo(){var t=Nt.p;return t!==0?t:(t=window.event,t===void 0?32:Y0(t.type))}function bl(t,n){var a=Nt.p;try{return Nt.p=t,n()}finally{Nt.p=a}}var Ui=Math.random().toString(36).slice(2),Tn="__reactFiber$"+Ui,Ln="__reactProps$"+Ui,C="__reactContainer$"+Ui,G="__reactEvents$"+Ui,lt="__reactListeners$"+Ui,nt="__reactHandles$"+Ui,st="__reactResources$"+Ui,wt="__reactMarker$"+Ui,Wt="__reactLoad$"+Ui;function Dt(t){delete t[Tn],delete t[Ln],delete t[lt],delete t[nt]}function Ft(t){var n;if(n=t[Tn])return n;for(var a=t.parentNode;a;){if(n=a[C]||a[Tn]){if(a=n.alternate,n.child!==null||a!==null&&a.child!==null)for(t=R0(t);t!==null;){if(a=t[Tn])return a;t=R0(t)}return n}t=a,a=t.parentNode}return null}function Zt(t){if(t=t[Tn]||t[C]){var n=t.tag;if(n===5||n===6||n===13||n===31||n===26||n===27||n===3)return t}return null}function re(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t.stateNode;throw Error(r(33))}function pe(t){var n=t[st];return n||(n=t[st]={hoistableStyles:new Map,hoistableScripts:new Map}),n}function zt(t){t[wt]=!0}function Me(t){t[Wt]=void 0}var ln=new Set,ke={};function Ne(t,n){un(t,n),un(t+"Capture",n)}function un(t,n){for(ke[t]=n,t=0;t<n.length;t++)ln.add(n[t])}var Kt=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),Cn={},Ue={};function fa(t){return et.call(Ue,t)?!0:et.call(Cn,t)?!1:Kt.test(t)?Ue[t]=!0:(Cn[t]=!0,!1)}var ue=!1;function Es(){var t=ue;return ue=!1,t}function ri(t,n,a){if(fa(n))if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":t.removeAttribute(n);return;case"boolean":var s=n.toLowerCase().slice(0,5);if(s!=="data-"&&s!=="aria-"){t.removeAttribute(n);return}}t.setAttribute(n,a)}}function _i(t,n,a){if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(n);return}t.setAttribute(n,a)}}function me(t,n,a,s){if(s===null)t.removeAttribute(a);else{switch(typeof s){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(a);return}t.setAttributeNS(n,a,s)}}function ze(t){switch(typeof t){case"bigint":case"boolean":case"number":case"string":case"undefined":return t;case"object":return t;default:return""}}function Kn(t){var n=t.type;return(t=t.nodeName)&&t.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function nn(t,n,a){var s=Object.getOwnPropertyDescriptor(t.constructor.prototype,n);if(!t.hasOwnProperty(n)&&typeof s<"u"&&typeof s.get=="function"&&typeof s.set=="function"){var l=s.get,c=s.set;return Object.defineProperty(t,n,{configurable:!0,get:function(){return l.call(this)},set:function(g){a=""+g,c.call(this,g)}}),Object.defineProperty(t,n,{enumerable:s.enumerable}),{getValue:function(){return a},setValue:function(g){a=""+g},stopTracking:function(){t._valueTracker=null,delete t[n]}}}}function pn(t){if(!t._valueTracker){var n=Kn(t)?"checked":"value";t._valueTracker=nn(t,n,""+t[n])}}function vi(t){if(!t)return!1;var n=t._valueTracker;if(!n)return!0;var a=n.getValue(),s="";return t&&(s=Kn(t)?t.checked?"true":"false":t.value),t=s,t!==a?(n.setValue(t),!0):!1}var Al=/[\n"\\]/g;function xi(t){return t.replace(Al,function(n){return"\\"+n.charCodeAt(0).toString(16)+" "})}function Pc(t,n,a,s,l,c,g,R){t.name="",g!=null&&typeof g!="function"&&typeof g!="symbol"&&typeof g!="boolean"?t.type=g:t.removeAttribute("type"),n!=null?g==="number"?(n===0&&t.value===""||t.value!=n)&&(t.value=""+ze(n)):t.value!==""+ze(n)&&(t.value=""+ze(n)):g!=="submit"&&g!=="reset"||t.removeAttribute("value"),n!=null?g==="number"&&t.value==n?Ic(t,ze(t.value)):Ic(t,ze(n)):a!=null?Ic(t,ze(a)):s!=null&&t.removeAttribute("value"),l==null&&c!=null&&(t.defaultChecked=!!c),l!=null&&(t.checked=l&&typeof l!="function"&&typeof l!="symbol"),R!=null&&typeof R!="function"&&typeof R!="symbol"&&typeof R!="boolean"?t.name=""+ze(R):t.removeAttribute("name")}function Jp(t,n,a,s,l,c,g,R){if(c!=null&&typeof c!="function"&&typeof c!="symbol"&&typeof c!="boolean"&&(t.type=c),n!=null||a!=null){if(!(c!=="submit"&&c!=="reset"||n!=null)){pn(t);return}a=a!=null?""+ze(a):"",n=n!=null?""+ze(n):a,R||n===t.value||(t.value=n),t.defaultValue=n}s=s??l,s=typeof s!="function"&&typeof s!="symbol"&&!!s,t.checked=R?t.checked:!!s,t.defaultChecked=!!s,g!=null&&typeof g!="function"&&typeof g!="symbol"&&typeof g!="boolean"&&(t.name=g),pn(t)}function Ic(t,n){t.defaultValue!==""+n&&(t.defaultValue=""+n)}function sr(t,n,a,s){if(t=t.options,n){n={};for(var l=0;l<a.length;l++)n["$"+a[l]]=!0;for(a=0;a<t.length;a++)l=n.hasOwnProperty("$"+t[a].value),t[a].selected!==l&&(t[a].selected=l),l&&s&&(t[a].defaultSelected=!0)}else{for(a=""+ze(a),n=null,l=0;l<t.length;l++){if(t[l].value===a){t[l].selected=!0,s&&(t[l].defaultSelected=!0);return}n!==null||t[l].disabled||(n=t[l])}n!==null&&(n.selected=!0)}}function $p(t,n,a){if(n!=null&&(n=""+ze(n),n!==t.value&&(t.value=n),a==null)){t.defaultValue!==n&&(t.defaultValue=n);return}t.defaultValue=a!=null?""+ze(a):""}function tm(t,n,a,s){if(n==null){if(s!=null){if(a!=null)throw Error(r(92));if($t(s)){if(1<s.length)throw Error(r(93));s=s[0]}a=s}a==null&&(a=""),n=a}a=ze(n),t.defaultValue=a,s=t.textContent,s===a&&s!==""&&s!==null&&(t.value=s),pn(t)}function rr(t,n){if(n){var a=t.firstChild;if(a&&a===t.lastChild&&a.nodeType===3){a.nodeValue=n;return}}t.textContent=n}var hS=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function em(t,n,a){var s=n.indexOf("--")===0;a==null||typeof a=="boolean"||a===""?s?t.setProperty(n,""):n==="float"?t.cssFloat="":t[n]="":s?t.setProperty(n,a):typeof a!="number"||a===0||hS.has(n)?n==="float"?t.cssFloat=a:t[n]=(""+a).trim():t[n]=a+"px"}function nm(t,n,a){if(n!=null&&typeof n!="object")throw Error(r(62));if(t=t.style,a!=null){for(var s in a)!a.hasOwnProperty(s)||n!=null&&n.hasOwnProperty(s)||(s.indexOf("--")===0?t.setProperty(s,""):s==="float"?t.cssFloat="":t[s]="",ue=!0);for(var l in n)s=n[l],n.hasOwnProperty(l)&&a[l]!==s&&(em(t,l,s),ue=!0)}else for(var c in n)n.hasOwnProperty(c)&&em(t,c,n[c])}function zc(t){if(t.indexOf("-")===-1)return!1;switch(t){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var dS=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),pS=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function Rl(t){return pS.test(""+t)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":t}function Xi(){}var Bc=null;function Fc(t){return t=t.target||t.srcElement||window,t.correspondingUseElement&&(t=t.correspondingUseElement),t.nodeType===3?t.parentNode:t}var or=null,lr=null;function im(t){var n=Zt(t);if(n&&(t=n.stateNode)){var a=t[Ln]||null;t:switch(t=n.stateNode,n.type){case"input":if(Pc(t,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name),n=a.name,a.type==="radio"&&n!=null){for(a=t;a.parentNode;)a=a.parentNode;for(a=a.querySelectorAll('input[name="'+xi(""+n)+'"][type="radio"]'),n=0;n<a.length;n++){var s=a[n];if(s!==t&&s.form===t.form){var l=s[Ln]||null;if(!l)throw Error(r(90));Pc(s,l.value,l.defaultValue,l.defaultValue,l.checked,l.defaultChecked,l.type,l.name)}}for(n=0;n<a.length;n++)s=a[n],s.form===t.form&&vi(s)}break t;case"textarea":$p(t,a.value,a.defaultValue);break t;case"select":n=a.value,n!=null&&sr(t,!!a.multiple,n,!1)}}}var Hc=!1;function am(t,n,a){if(Hc)return t(n,a);Hc=!0;try{var s=t(n);return s}finally{if(Hc=!1,(or!==null||lr!==null)&&(Ru(),or&&(n=or,t=lr,lr=or=null,im(n),t)))for(n=0;n<t.length;n++)im(t[n])}}function xo(t,n){var a=t.stateNode;if(a===null)return null;var s=a[Ln]||null;if(s===null)return null;a=s[n];t:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(s=!s.disabled)||(t=t.type,s=!(t==="button"||t==="input"||t==="select"||t==="textarea")),t=!s;break t;default:t=!1}if(t)return null;if(a&&typeof a!="function")throw Error(r(231,n,typeof a));return a}var ha=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Gc=!1;if(ha)try{var So={};Object.defineProperty(So,"passive",{get:function(){Gc=!0}}),window.addEventListener("test",So,So),window.removeEventListener("test",So,So)}catch{Gc=!1}var Ba=null,Vc=null,Cl=null;function sm(){if(Cl)return Cl;var t,n=Vc,a=n.length,s,l="value"in Ba?Ba.value:Ba.textContent,c=l.length;for(t=0;t<a&&n[t]===l[t];t++);var g=a-t;for(s=1;s<=g&&n[a-s]===l[c-s];s++);return Cl=l.slice(t,1<s?1-s:void 0)}function Nl(t){var n=t.keyCode;return"charCode"in t?(t=t.charCode,t===0&&n===13&&(t=13)):t=n,t===10&&(t=13),32<=t||t===13?t:0}function wl(){return!0}function rm(){return!1}function Xn(t){function n(a,s,l,c,g){this._reactName=a,this._targetInst=l,this.type=s,this.nativeEvent=c,this.target=g,this.currentTarget=null;for(var R in t)t.hasOwnProperty(R)&&(a=t[R],this[R]=a?a(c):c[R]);return this.isDefaultPrevented=(c.defaultPrevented!=null?c.defaultPrevented:c.returnValue===!1)?wl:rm,this.isPropagationStopped=rm,this}return T(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=wl)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=wl)},persist:function(){},isPersistent:wl}),n}var Fa={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(t){return t.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Dl=Xn(Fa),Mo=T({},Fa,{view:0,detail:0}),mS=Xn(Mo),kc,Xc,yo,Ul=T({},Mo,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Wc,button:0,buttons:0,relatedTarget:function(t){return t.relatedTarget===void 0?t.fromElement===t.srcElement?t.toElement:t.fromElement:t.relatedTarget},movementX:function(t){return"movementX"in t?t.movementX:(t!==yo&&(yo&&t.type==="mousemove"?(kc=t.screenX-yo.screenX,Xc=t.screenY-yo.screenY):Xc=kc=0,yo=t),kc)},movementY:function(t){return"movementY"in t?t.movementY:Xc}}),om=Xn(Ul),gS=T({},Ul,{dataTransfer:0}),_S=Xn(gS),vS=T({},Mo,{relatedTarget:0}),qc=Xn(vS),xS=T({},Fa,{animationName:0,elapsedTime:0,pseudoElement:0}),SS=Xn(xS),MS=T({},Fa,{clipboardData:function(t){return"clipboardData"in t?t.clipboardData:window.clipboardData}}),yS=Xn(MS),ES=T({},Fa,{data:0}),lm=Xn(ES),TS={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},bS={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},AS={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function RS(t){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(t):(t=AS[t])?!!n[t]:!1}function Wc(){return RS}var CS=T({},Mo,{key:function(t){if(t.key){var n=TS[t.key]||t.key;if(n!=="Unidentified")return n}return t.type==="keypress"?(t=Nl(t),t===13?"Enter":String.fromCharCode(t)):t.type==="keydown"||t.type==="keyup"?bS[t.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Wc,charCode:function(t){return t.type==="keypress"?Nl(t):0},keyCode:function(t){return t.type==="keydown"||t.type==="keyup"?t.keyCode:0},which:function(t){return t.type==="keypress"?Nl(t):t.type==="keydown"||t.type==="keyup"?t.keyCode:0}}),NS=Xn(CS),wS=T({},Ul,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),um=Xn(wS),DS=T({},Fa,{submitter:0}),US=Xn(DS),LS=T({},Mo,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Wc}),OS=Xn(LS),PS=T({},Fa,{propertyName:0,elapsedTime:0,pseudoElement:0}),IS=Xn(PS),zS=T({},Ul,{deltaX:function(t){return"deltaX"in t?t.deltaX:"wheelDeltaX"in t?-t.wheelDeltaX:0},deltaY:function(t){return"deltaY"in t?t.deltaY:"wheelDeltaY"in t?-t.wheelDeltaY:"wheelDelta"in t?-t.wheelDelta:0},deltaZ:0,deltaMode:0}),BS=Xn(zS),FS=T({},Fa,{newState:0,oldState:0,source:0}),HS=Xn(FS),GS=[9,13,27,32],Yc=ha&&"CompositionEvent"in window,Eo=null;ha&&"documentMode"in document&&(Eo=document.documentMode);var VS=ha&&"TextEvent"in window&&!Eo,cm=ha&&(!Yc||Eo&&8<Eo&&11>=Eo),fm=" ",hm=!1;function dm(t,n){switch(t){case"keyup":return GS.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function pm(t){return t=t.detail,typeof t=="object"&&"data"in t?t.data:null}var ur=!1;function kS(t,n){switch(t){case"compositionend":return pm(n);case"keypress":return n.which!==32?null:(hm=!0,fm);case"textInput":return t=n.data,t===fm&&hm?null:t;default:return null}}function XS(t,n){if(ur)return t==="compositionend"||!Yc&&dm(t,n)?(t=sm(),Cl=Vc=Ba=null,ur=!1,t):null;switch(t){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return cm&&n.locale!=="ko"?null:n.data;default:return null}}var qS={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function mm(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n==="input"?!!qS[t.type]:n==="textarea"}function gm(t,n,a,s){or?lr?lr.push(s):lr=[s]:or=s,n=Lu(n,"onChange"),0<n.length&&(a=new Dl("onChange","change",null,a,s),t.push({event:a,listeners:n}))}var To=null,bo=null;function WS(t){i0(t,0)}function Ll(t){var n=re(t);if(vi(n))return t}function _m(t,n){if(t==="change")return n}var vm=!1;if(ha){var jc;if(ha){var Zc="oninput"in document;if(!Zc){var xm=document.createElement("div");xm.setAttribute("oninput","return;"),Zc=typeof xm.oninput=="function"}jc=Zc}else jc=!1;vm=jc&&(!document.documentMode||9<document.documentMode)}function Sm(){To&&(To.detachEvent("onpropertychange",Mm),bo=To=null)}function Mm(t){if(t.propertyName==="value"&&Ll(bo)){var n=[];gm(n,bo,t,Fc(t)),am(WS,n)}}function YS(t,n,a){t==="focusin"?(Sm(),To=n,bo=a,To.attachEvent("onpropertychange",Mm)):t==="focusout"&&Sm()}function jS(t){if(t==="selectionchange"||t==="keyup"||t==="keydown")return Ll(bo)}function ZS(t,n){if(t==="click")return Ll(n)}function KS(t,n){if(t==="input"||t==="change")return Ll(n)}function QS(t,n){return t===n&&(t!==0||1/t===1/n)||t!==t&&n!==n}var oi=typeof Object.is=="function"?Object.is:QS;function Ao(t,n){if(oi(t,n))return!0;if(typeof t!="object"||t===null||typeof n!="object"||n===null)return!1;var a=Object.keys(t),s=Object.keys(n);if(a.length!==s.length)return!1;for(s=0;s<a.length;s++){var l=a[s];if(!et.call(n,l)||!oi(t[l],n[l]))return!1}return!0}function Kc(t){if(t=t||(typeof document<"u"?document:void 0),typeof t>"u")return null;try{return t.activeElement||t.body}catch{return t.body}}function ym(t){for(;t&&t.firstChild;)t=t.firstChild;return t}function Em(t,n){var a=ym(t);t=0;for(var s;a;){if(a.nodeType===3){if(s=t+a.textContent.length,t<=n&&s>=n)return{node:a,offset:n-t};t=s}t:{for(;a;){if(a.nextSibling){a=a.nextSibling;break t}a=a.parentNode}a=void 0}a=ym(a)}}function Tm(t,n){return t&&n?t===n?!0:t&&t.nodeType===3?!1:n&&n.nodeType===3?Tm(t,n.parentNode):"contains"in t?t.contains(n):t.compareDocumentPosition?!!(t.compareDocumentPosition(n)&16):!1:!1}function bm(t){t=t!=null&&t.ownerDocument!=null&&t.ownerDocument.defaultView!=null?t.ownerDocument.defaultView:window;for(var n=Kc(t.document);n instanceof t.HTMLIFrameElement;){try{var a=typeof n.contentWindow.location.href=="string"}catch{a=!1}if(a)t=n.contentWindow;else break;n=Kc(t.document)}return n}function Qc(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n&&(n==="input"&&(t.type==="text"||t.type==="search"||t.type==="tel"||t.type==="url"||t.type==="password")||n==="textarea"||t.contentEditable==="true")}var JS=ha&&"documentMode"in document&&11>=document.documentMode,cr=null,Jc=null,Ro=null,$c=!1;function Am(t,n,a){var s=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;$c||cr==null||cr!==Kc(s)||(s=cr,"selectionStart"in s&&Qc(s)?s={start:s.selectionStart,end:s.selectionEnd}:(s=(s.ownerDocument&&s.ownerDocument.defaultView||window).getSelection(),s={anchorNode:s.anchorNode,anchorOffset:s.anchorOffset,focusNode:s.focusNode,focusOffset:s.focusOffset}),Ro&&Ao(Ro,s)||(Ro=s,s=Lu(Jc,"onSelect"),0<s.length&&(n=new Dl("onSelect","select",null,n,a),t.push({event:n,listeners:s}),n.target=cr)))}function Ts(t,n){var a={};return a[t.toLowerCase()]=n.toLowerCase(),a["Webkit"+t]="webkit"+n,a["Moz"+t]="moz"+n,a}var fr={animationend:Ts("Animation","AnimationEnd"),animationiteration:Ts("Animation","AnimationIteration"),animationstart:Ts("Animation","AnimationStart"),transitionrun:Ts("Transition","TransitionRun"),transitionstart:Ts("Transition","TransitionStart"),transitioncancel:Ts("Transition","TransitionCancel"),transitionend:Ts("Transition","TransitionEnd")},tf={},Rm={};ha&&(Rm=document.createElement("div").style,"AnimationEvent"in window||(delete fr.animationend.animation,delete fr.animationiteration.animation,delete fr.animationstart.animation),"TransitionEvent"in window||delete fr.transitionend.transition);function bs(t){if(tf[t])return tf[t];if(!fr[t])return t;var n=fr[t],a;for(a in n)if(n.hasOwnProperty(a)&&a in Rm)return tf[t]=n[a];return t}var Cm=bs("animationend"),Nm=bs("animationiteration"),wm=bs("animationstart"),$S=bs("transitionrun"),tM=bs("transitionstart"),eM=bs("transitioncancel"),Dm=bs("transitionend"),Um=new Map,ef="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");ef.push("scrollEnd");function Li(t,n){Um.set(t,n),Ne(n,[t])}var nM=0;function da(t,n){if(t.name!=null&&t.name!=="auto")return t.name;if(n.autoName!==null)return n.autoName;t=zi.identifierPrefix;var a=nM++;return t="_"+t+"t_"+a.toString(32)+"_",n.autoName=t}function Lm(t){if(t==null||typeof t=="string")return t;var n=null,a=Dr;if(a!==null)for(var s=0;s<a.length;s++){var l=t[a[s]];if(l!=null){if(l==="none")return"none";n=n==null?l:n+(" "+l)}}return n??t.default}function pa(t,n){return t=Lm(t),n=Lm(n),n==null?t==="auto"?null:t:n==="auto"?null:n}var Ol=typeof reportError=="function"?reportError:function(t){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var n=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof t=="object"&&t!==null&&typeof t.message=="string"?String(t.message):String(t),error:t});if(!window.dispatchEvent(n))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",t);return}console.error(t)},Si=[],hr=0,nf=0;function Pl(){for(var t=hr,n=nf=hr=0;n<t;){var a=Si[n];Si[n++]=null;var s=Si[n];Si[n++]=null;var l=Si[n];Si[n++]=null;var c=Si[n];if(Si[n++]=null,s!==null&&l!==null){var g=s.pending;g===null?l.next=l:(l.next=g.next,g.next=l),s.pending=l}c!==0&&Om(a,l,c)}}function Il(t,n,a,s){Si[hr++]=t,Si[hr++]=n,Si[hr++]=a,Si[hr++]=s,nf|=s,t.lanes|=s,t=t.alternate,t!==null&&(t.lanes|=s)}function af(t,n,a,s){return Il(t,n,a,s),zl(t)}function As(t,n){return Il(t,null,null,n),zl(t)}function Om(t,n,a){t.lanes|=a;var s=t.alternate;s!==null&&(s.lanes|=a);for(var l=!1,c=t.return;c!==null;)c.childLanes|=a,s=c.alternate,s!==null&&(s.childLanes|=a),c.tag===22&&(t=c.stateNode,t===null||t._visibility&1||(l=!0)),t=c,c=c.return;return t.tag===3?(c=t.stateNode,l&&n!==null&&(l=31-Yt(a),t=c.hiddenUpdates,s=t[l],s===null?t[l]=[n]:s.push(n),n.lane=a|536870912),c):null}function zl(t){if(50<Zo)throw Zo=0,Au=null,Error(r(185));for(var n=t.return;n!==null;)t=n,n=t.return;return t.tag===3?t.stateNode:null}var dr={};function iM(t,n,a,s){this.tag=t,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=s,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Qn(t,n,a,s){return new iM(t,n,a,s)}function sf(t){return t=t.prototype,!(!t||!t.isReactComponent)}function ma(t,n){var a=t.alternate;return a===null?(a=Qn(t.tag,n,t.key,t.mode),a.elementType=t.elementType,a.type=t.type,a.stateNode=t.stateNode,a.alternate=t,t.alternate=a):(a.pendingProps=n,a.type=t.type,a.flags=0,a.subtreeFlags=0,a.deletions=null),a.flags=t.flags&1206910976,a.childLanes=t.childLanes,a.lanes=t.lanes,a.child=t.child,a.memoizedProps=t.memoizedProps,a.memoizedState=t.memoizedState,a.updateQueue=t.updateQueue,n=t.dependencies,a.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},a.sibling=t.sibling,a.index=t.index,a.ref=t.ref,a.refCleanup=t.refCleanup,a}function Pm(t,n){t.flags&=1206910978;var a=t.alternate;return a===null?(t.childLanes=0,t.lanes=n,t.child=null,t.subtreeFlags=0,t.memoizedProps=null,t.memoizedState=null,t.updateQueue=null,t.dependencies=null,t.stateNode=null):(t.childLanes=a.childLanes,t.lanes=a.lanes,t.child=a.child,t.subtreeFlags=0,t.deletions=null,t.memoizedProps=a.memoizedProps,t.memoizedState=a.memoizedState,t.updateQueue=a.updateQueue,t.type=a.type,n=a.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext}),t}function Bl(t,n,a,s,l,c){var g=0;if(s=t,typeof s=="function")sf(s)&&(g=1);else if(typeof s=="string")g=Dy(t,a,rn.current)?26:t==="html"||t==="head"||t==="body"?27:5;else t:switch(s){case Mt:return t=Qn(31,a,n,l),t.elementType=Mt,t.lanes=c,t;case q:return Rs(a.children,l,c,n);case tt:g=8,l|=24;break;case ht:return t=Qn(12,a,n,l|2),t.elementType=ht,t.lanes=c,t;case X:return t=Qn(13,a,n,l),t.elementType=X,t.lanes=c,t;case ut:return t=Qn(19,a,n,l),t.elementType=ut,t.lanes=c,t;case qt:case w:return t=l|32,t=Qn(30,a,n,t),t.elementType=w,t.lanes=c,t.stateNode={autoName:null,paired:null,clones:null,ref:null},t;default:if(typeof s=="object"&&s!==null)switch(s.$$typeof){case at:g=10;break t;case k:g=9;break t;case Y:g=11;break t;case it:g=14;break t;case ft:g=16,s=null;break t}g=29,a=Error(r(130,t===null?"null":typeof t,"")),s=null}return n=Qn(g,a,n,l),n.elementType=t,n.type=s,n.lanes=c,n}function Rs(t,n,a,s){return t=Qn(7,t,s,n),t.lanes=a,t}function rf(t,n,a){return t=Qn(6,t,null,n),t.lanes=a,t}function Im(t){var n=Qn(18,null,null,0);return n.stateNode=t,n}function of(t,n,a){return n=Qn(4,t.children!==null?t.children:[],t.key,n),n.lanes=a,n.stateNode={containerInfo:t.containerInfo,pendingChildren:null,implementation:t.implementation},n}var zm=new WeakMap;function Mi(t,n){if(typeof t=="object"&&t!==null){var a=zm.get(t);return a!==void 0?a:(n={value:t,source:n,stack:A(n)},zm.set(t,n),n)}return{value:t,source:n,stack:A(n)}}var pr=[],mr=0,Fl=null,Co=0,yi=[],Ei=0,Ha=null,qi=1,Wi="";function ga(t,n){pr[mr++]=Co,pr[mr++]=Fl,Fl=t,Co=n}function Bm(t,n,a){yi[Ei++]=qi,yi[Ei++]=Wi,yi[Ei++]=Ha,Ha=t;var s=qi;t=Wi;var l=32-Yt(s)-1;s&=~(1<<l),a+=1;var c=32-Yt(n)+l;if(30<c){var g=l-l%5;c=(s&(1<<g)-1).toString(32),s>>=g,l-=g,qi=1<<32-Yt(n)+l|a<<l|s,Wi=c+t}else qi=1<<c|a<<l|s,Wi=t}function Hl(t){t.return!==null&&(ga(t,1),Bm(t,1,0))}function lf(t){for(;t===Fl;)Fl=pr[--mr],pr[mr]=null,Co=pr[--mr],pr[mr]=null;for(;t===Ha;)Ha=yi[--Ei],yi[Ei]=null,Wi=yi[--Ei],yi[Ei]=null,qi=yi[--Ei],yi[Ei]=null}function Fm(t,n){yi[Ei++]=qi,yi[Ei++]=Wi,yi[Ei++]=Ha,qi=n.id,Wi=n.overflow,Ha=t}var Nn=null,tn=null,ye=!1,Ga=null,Ti=!1,uf=Error(r(519));function Va(t){var n=Error(r(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw No(Mi(n,t)),uf}function Hm(t){var n=t.stateNode,a=t.type,s=t.memoizedProps;switch(n[Tn]=t,n[Ln]=s,a){case"dialog":be("cancel",n),be("close",n);break;case"iframe":case"object":case"embed":be("load",n);break;case"video":case"audio":for(a=0;a<Qo.length;a++)be(Qo[a],n);break;case"source":be("error",n);break;case"img":case"image":case"link":be("error",n),be("load",n);break;case"details":be("toggle",n);break;case"input":be("invalid",n),Jp(n,s.value,s.defaultValue,s.checked,s.defaultChecked,s.type,s.name,!0);break;case"select":be("invalid",n);break;case"textarea":be("invalid",n),tm(n,s.value,s.defaultValue,s.children)}a=s.children,typeof a!="string"&&typeof a!="number"&&typeof a!="bigint"||n.textContent===""+a||s.suppressHydrationWarning===!0||o0(n.textContent,a)?(s.popover!=null&&(be("beforetoggle",n),be("toggle",n)),s.onScroll!=null&&be("scroll",n),s.onScrollEnd!=null&&be("scrollend",n),s.onClick!=null&&(n.onclick=Xi),n=!0):n=!1,n||Va(t,!0)}function Gl(t){for(Nn=t.return;Nn;)switch(Nn.tag){case 5:case 31:case 13:Ti=!1;return;case 27:case 3:Ti=!0;return;default:Nn=Nn.return}}function gr(t){if(t!==Nn)return!1;if(!ye)return Gl(t),ye=!0,!1;var n=t.tag,a;if((a=n!==3&&n!==27)&&((a=n===5)&&(a=t.type,a=!(a!=="form"&&a!=="button")||Fh(t.type,t.memoizedProps)),a=!a),a&&tn&&Va(t),Gl(t),n===13){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(r(317));tn=A0(t)}else if(n===31){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(r(317));tn=A0(t)}else n===27?(n=tn,as(t.type)?(t=jh,jh=null,tn=t):tn=n):tn=Nn?Ai(t.stateNode.nextSibling):null;return!0}function Cs(){tn=Nn=null,ye=!1}function cf(){var t=Ga;return t!==null&&(ti===null?ti=t:ti.push.apply(ti,t),Ga=null),t}function No(t){Ga===null?Ga=[t]:Ga.push(t)}var ff=Oe(null),Ns=null,_a=null;function ka(t,n,a){se(ff,n._currentValue),n._currentValue=a}function va(t){t._currentValue=ff.current,Ce(ff)}function Vl(t,n,a){for(;t!==null;){var s=t.alternate;if((t.childLanes&n)!==n?(t.childLanes|=n,s!==null&&(s.childLanes|=n)):s!==null&&(s.childLanes&n)!==n&&(s.childLanes|=n),t===a)break;t=t.return}}function hf(t,n,a,s){var l=t.child;for(l!==null&&(l.return=t);l!==null;){var c=l.dependencies;if(c!==null){var g=l.child;c=c.firstContext;t:for(;c!==null;){var R=c;c=l;for(var P=0;P<n.length;P++)if(R.context===n[P]){c.lanes|=a,R=c.alternate,R!==null&&(R.lanes|=a),Vl(c.return,a,t),s||(g=null);break t}c=R.next}}else if(l.tag===18){if(g=l.return,g===null)throw Error(r(341));g.lanes|=a,c=g.alternate,c!==null&&(c.lanes|=a),Vl(g,a,t),g=null}else l.tag===13&&l.memoizedState!==null&&l.memoizedState.dehydrated===null?(l.lanes|=a,g=l.alternate,g!==null&&(g.lanes|=a),Vl(l.return,a,t),g=l.child,g=g!==null?g.sibling:null):g=l.child;if(g!==null)g.return=l;else for(g=l;g!==null;){if(g===t){g=null;break}if(l=g.sibling,l!==null){l.return=g.return,g=l;break}g=g.return}l=g}}function ws(t,n,a,s){t=null;for(var l=n,c=!1;l!==null;){if(!c){if((l.flags&524288)!==0)c=!0;else if((l.flags&262144)!==0)break}if(l.tag===10){var g=l.alternate;if(g===null)throw Error(r(387));if(g=g.memoizedProps,g!==null){var R=l.type;oi(l.pendingProps.value,g.value)||(t!==null?t.push(R):t=[R])}}else if(l===ie.current){if(g=l.alternate,g===null)throw Error(r(387));g.memoizedState.memoizedState!==l.memoizedState.memoizedState&&(t!==null?t.push(Gr):t=[Gr])}l=l.return}return t!==null&&hf(n,t,a,s),n.flags|=262144,t!==null}function kl(t){for(t=t.firstContext;t!==null;){if(!oi(t.context._currentValue,t.memoizedValue))return!0;t=t.next}return!1}function Ds(t){Ns=t,_a=null,t=t.dependencies,t!==null&&(t.firstContext=null)}function On(t){return Gm(Ns,t)}function Xl(t,n){return Ns===null&&Ds(t),Gm(t,n)}function Gm(t,n){var a=n._currentValue;if(n={context:n,memoizedValue:a,next:null},_a===null){if(t===null)throw Error(r(308));_a=n,t.dependencies={lanes:0,firstContext:n},t.flags|=524288}else _a=_a.next=n;return a}var aM=typeof AbortController<"u"?AbortController:function(){var t=[],n=this.signal={aborted:!1,addEventListener:function(a,s){t.push(s)}};this.abort=function(){n.aborted=!0,t.forEach(function(a){return a()})}},sM=o.unstable_scheduleCallback,rM=o.unstable_NormalPriority,xn={$$typeof:at,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function df(){return{controller:new aM,data:new Map,refCount:0}}function wo(t){t.refCount--,t.refCount===0&&sM(rM,function(){t.controller.abort()})}function Vm(t,n){if((t.pendingLanes&4194048)!==0){var a=t.transitionTypes;for(a===null&&(a=t.transitionTypes=[]),t=0;t<n.length;t++){var s=n[t];a.indexOf(s)===-1&&a.push(s)}}}var Do=null;function oM(t){var n=t.transitionTypes;return t.transitionTypes=null,n}var Uo=null,pf=0,Us=0,_r=null;function lM(t,n){if(Uo===null){var a=Uo=[];pf=0,Us=wh(),_r={status:"pending",value:void 0,then:function(s){a.push(s)}}}return pf++,n.then(km,km),n}function km(){if(--pf===0&&(Do=null,Uo!==null)){_r!==null&&(_r.status="fulfilled");var t=Uo;Uo=null,Us=0,_r=null;for(var n=0;n<t.length;n++)(0,t[n])()}}function uM(t,n){var a=[],s={status:"pending",value:null,reason:null,then:function(l){a.push(l)}};return t.then(function(){s.status="fulfilled",s.value=n;for(var l=0;l<a.length;l++)(0,a[l])(n)},function(l){for(s.status="rejected",s.reason=l,l=0;l<a.length;l++)(0,a[l])(void 0)}),s}var Xm=yt.S;yt.S=function(t,n){if(I_=dt(),typeof n=="object"&&n!==null&&typeof n.then=="function"&&lM(t,n),Do!==null)for(var a=Pr;a!==null;)Vm(a,Do),a=a.next;if(a=t.types,a!==null){for(var s=Pr;s!==null;)Vm(s,a),s=s.next;if(Us!==0){s=Do,s===null&&(s=Do=[]);for(var l=0;l<a.length;l++){var c=a[l];s.indexOf(c)===-1&&s.push(c)}}}Xm!==null&&Xm(t,n)};var Ls=Oe(null);function mf(){var t=Ls.current;return t!==null?t:Qe.pooledCache}function ql(t,n){n===null?se(Ls,Ls.current):se(Ls,n.pool)}function qm(){var t=mf();return t===null?null:{parent:xn._currentValue,pool:t}}var vr=Error(r(460)),gf=Error(r(474)),Wl=Error(r(542)),Yl={then:function(){}};function Wm(t){return t=t.status,t==="fulfilled"||t==="rejected"}function Ym(t,n,a){switch(a=t[a],a===void 0?t.push(n):a!==n&&(n.then(Xi,Xi),n=a),n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Zm(t),t===void 0&&!("reason"in n)?Error(r(600)):t;default:if(typeof n.status=="string")n.then(Xi,Xi);else{if(t=Qe,t!==null&&100<t.shellSuspendCounter)throw Error(r(482));t=n,t.status="pending",t.then(function(s){if(n.status==="pending"){var l=n;l.status="fulfilled",l.value=s}},function(s){if(n.status==="pending"){var l=n;l.status="rejected",l.reason=s}})}switch(n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Zm(t),t}throw Ps=n,vr}}function Os(t){try{var n=t._init;return n(t._payload)}catch(a){throw a!==null&&typeof a=="object"&&typeof a.then=="function"?(Ps=a,vr):a}}var Ps=null;function jm(){if(Ps===null)throw Error(r(459));var t=Ps;return Ps=null,t}function Zm(t){if(t===vr||t===Wl)throw Error(r(483))}var xr=null,Lo=0;function jl(t){var n=Lo;return Lo+=1,xr===null&&(xr=[]),Ym(xr,t,n)}function Xa(t,n){n=n.props.ref,t.ref=n!==void 0?n:null}function Zl(t,n){throw n.$$typeof===D?Error(r(525)):(t=Object.prototype.toString.call(n),Error(r(31,t==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":t)))}function Km(t){function n(Z,V){if(t){var $=Z.deletions;$===null?(Z.deletions=[V],Z.flags|=16):$.push(V)}}function a(Z,V){if(!t)return null;for(;V!==null;)n(Z,V),V=V.sibling;return null}function s(Z){for(var V=new Map;Z!==null;)Z.key===null?V.set(Z.index,Z):V.set(Z.key,Z),Z=Z.sibling;return V}function l(Z,V){return Z=ma(Z,V),Z.index=0,Z.sibling=null,Z}function c(Z,V,$){return Z.index=$,t?($=Z.alternate,$!==null?($=$.index,$<V?(Z.flags|=2,V):$):(Z.flags|=134217730,V)):(Z.flags|=1048576,V)}function g(Z){return t&&Z.alternate===null&&(Z.flags|=134217730),Z}function R(Z,V,$,_t){return V===null||V.tag!==6?(V=rf($,Z.mode,_t),V.return=Z,V):(V=l(V,$),V.return=Z,V)}function P(Z,V,$,_t){var jt=$.type;return jt===q?(Z=ot(Z,V,$.props.children,_t,$.key),Xa(Z,$),Z):V!==null&&(V.elementType===jt||typeof jt=="object"&&jt!==null&&jt.$$typeof===ft&&Os(jt)===V.type)?(V=l(V,$.props),Xa(V,$),V.return=Z,V):(V=Bl($.type,$.key,$.props,null,Z.mode,_t),Xa(V,$),V.return=Z,V)}function K(Z,V,$,_t){return V===null||V.tag!==4||V.stateNode.containerInfo!==$.containerInfo||V.stateNode.implementation!==$.implementation?(V=of($,Z.mode,_t),V.return=Z,V):(V=l(V,$.children||[]),V.return=Z,V)}function ot(Z,V,$,_t,jt){return V===null||V.tag!==7?(V=Rs($,Z.mode,_t,jt),V.return=Z,V):(V=l(V,$),V.return=Z,V)}function vt(Z,V,$){if(typeof V=="string"&&V!==""||typeof V=="number"||typeof V=="bigint")return V=rf(""+V,Z.mode,$),V.return=Z,V;if(typeof V=="object"&&V!==null){switch(V.$$typeof){case J:return $=Bl(V.type,V.key,V.props,null,Z.mode,$),Xa($,V),$.return=Z,$;case B:return V=of(V,Z.mode,$),V.return=Z,V;case ft:return V=Os(V),vt(Z,V,$)}if($t(V)||Et(V))return V=Rs(V,Z.mode,$,null),V.return=Z,V;if(typeof V.then=="function")return vt(Z,jl(V),$);if(V.$$typeof===at)return vt(Z,Xl(Z,V),$);Zl(Z,V)}return null}function j(Z,V,$,_t){var jt=V!==null?V.key:null;if(typeof $=="string"&&$!==""||typeof $=="number"||typeof $=="bigint")return jt!==null?null:R(Z,V,""+$,_t);if(typeof $=="object"&&$!==null){switch($.$$typeof){case J:return $.key===jt?P(Z,V,$,_t):null;case B:return $.key===jt?K(Z,V,$,_t):null;case ft:return $=Os($),j(Z,V,$,_t)}if($t($)||Et($))return jt!==null?null:ot(Z,V,$,_t,null);if(typeof $.then=="function")return j(Z,V,jl($),_t);if($.$$typeof===at)return j(Z,V,Xl(Z,$),_t);Zl(Z,$)}return null}function rt(Z,V,$,_t,jt){if(typeof _t=="string"&&_t!==""||typeof _t=="number"||typeof _t=="bigint")return Z=Z.get($)||null,R(V,Z,""+_t,jt);if(typeof _t=="object"&&_t!==null){switch(_t.$$typeof){case J:return Z=Z.get(_t.key===null?$:_t.key)||null,P(V,Z,_t,jt);case B:return Z=Z.get(_t.key===null?$:_t.key)||null,K(V,Z,_t,jt);case ft:return _t=Os(_t),rt(Z,V,$,_t,jt)}if($t(_t)||Et(_t))return Z=Z.get($)||null,ot(V,Z,_t,jt,null);if(typeof _t.then=="function")return rt(Z,V,$,jl(_t),jt);if(_t.$$typeof===at)return rt(Z,V,$,Xl(V,_t),jt);Zl(V,_t)}return null}function Ht(Z,V,$,_t){for(var jt=null,Re=null,te=V,oe=V=0,yn=null;te!==null&&oe<$.length;oe++){te.index>oe?(yn=te,te=null):yn=te.sibling;var Le=j(Z,te,$[oe],_t);if(Le===null){te===null&&(te=yn);break}t&&te&&Le.alternate===null&&n(Z,te),V=c(Le,V,oe),Re===null?jt=Le:Re.sibling=Le,Re=Le,te=yn}if(oe===$.length)return a(Z,te),ye&&ga(Z,oe),jt;if(te===null){for(;oe<$.length;oe++)te=vt(Z,$[oe],_t),te!==null&&(V=c(te,V,oe),Re===null?jt=te:Re.sibling=te,Re=te);return ye&&ga(Z,oe),jt}for(te=s(te);oe<$.length;oe++)yn=rt(te,Z,oe,$[oe],_t),yn!==null&&(t&&(Le=yn.alternate,Le!==null&&te.delete(Le.key===null?oe:Le.key)),V=c(yn,V,oe),Re===null?jt=yn:Re.sibling=yn,Re=yn);return t&&te.forEach(function(us){return n(Z,us)}),ye&&ga(Z,oe),jt}function Qt(Z,V,$,_t){if($==null)throw Error(r(151));for(var jt=null,Re=null,te=V,oe=V=0,yn=null,Le=$.next();te!==null&&!Le.done;oe++,Le=$.next()){te.index>oe?(yn=te,te=null):yn=te.sibling;var us=j(Z,te,Le.value,_t);if(us===null){te===null&&(te=yn);break}t&&te&&us.alternate===null&&n(Z,te),V=c(us,V,oe),Re===null?jt=us:Re.sibling=us,Re=us,te=yn}if(Le.done)return a(Z,te),ye&&ga(Z,oe),jt;if(te===null){for(;!Le.done;oe++,Le=$.next())Le=vt(Z,Le.value,_t),Le!==null&&(V=c(Le,V,oe),Re===null?jt=Le:Re.sibling=Le,Re=Le);return ye&&ga(Z,oe),jt}for(te=s(te);!Le.done;oe++,Le=$.next())Le=rt(te,Z,oe,Le.value,_t),Le!==null&&(t&&(yn=Le.alternate,yn!==null&&te.delete(yn.key===null?oe:yn.key)),V=c(Le,V,oe),Re===null?jt=Le:Re.sibling=Le,Re=Le);return t&&te.forEach(function(ky){return n(Z,ky)}),ye&&ga(Z,oe),jt}function ve(Z,V,$,_t){if(typeof $=="object"&&$!==null&&$.type===q&&$.key===null&&$.props.ref===void 0&&($=$.props.children),typeof $=="object"&&$!==null){switch($.$$typeof){case J:t:{for(var jt=$.key;V!==null;){if(V.key===jt){if(jt=$.type,jt===q){if(V.tag===7){a(Z,V.sibling),_t=l(V,$.props.children),Xa(_t,$),_t.return=Z,Z=_t;break t}}else if(V.elementType===jt||typeof jt=="object"&&jt!==null&&jt.$$typeof===ft&&Os(jt)===V.type){a(Z,V.sibling),_t=l(V,$.props),Xa(_t,$),_t.return=Z,Z=_t;break t}a(Z,V);break}else n(Z,V);V=V.sibling}$.type===q?(_t=Rs($.props.children,Z.mode,_t,$.key),Xa(_t,$),_t.return=Z,Z=_t):(_t=Bl($.type,$.key,$.props,null,Z.mode,_t),Xa(_t,$),_t.return=Z,Z=_t)}return g(Z);case B:t:{for(jt=$.key;V!==null;){if(V.key===jt)if(V.tag===4&&V.stateNode.containerInfo===$.containerInfo&&V.stateNode.implementation===$.implementation){a(Z,V.sibling),_t=l(V,$.children||[]),_t.return=Z,Z=_t;break t}else{a(Z,V);break}else n(Z,V);V=V.sibling}_t=of($,Z.mode,_t),_t.return=Z,Z=_t}return g(Z);case ft:return $=Os($),ve(Z,V,$,_t)}if($t($))return Ht(Z,V,$,_t);if(Et($)){if(jt=Et($),typeof jt!="function")throw Error(r(150));return $=jt.call($),Qt(Z,V,$,_t)}if(typeof $.then=="function")return ve(Z,V,jl($),_t);if($.$$typeof===at)return ve(Z,V,Xl(Z,$),_t);Zl(Z,$)}return typeof $=="string"&&$!==""||typeof $=="number"||typeof $=="bigint"?($=""+$,V!==null&&V.tag===6?(a(Z,V.sibling),_t=l(V,$),_t.return=Z,Z=_t):(a(Z,V),_t=rf($,Z.mode,_t),_t.return=Z,Z=_t),g(Z)):a(Z,V)}return function(Z,V,$,_t){try{Lo=0;var jt=ve(Z,V,$,_t);return xr=null,jt}catch(te){if(te===vr||te===Wl)throw te;var Re=Qn(29,te,null,Z.mode);return Re.lanes=_t,Re.return=Z,Re}}}var Is=Km(!0),Qm=Km(!1),qa=!1;function _f(t){t.updateQueue={baseState:t.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function vf(t,n){t=t.updateQueue,n.updateQueue===t&&(n.updateQueue={baseState:t.baseState,firstBaseUpdate:t.firstBaseUpdate,lastBaseUpdate:t.lastBaseUpdate,shared:t.shared,callbacks:null})}function Wa(t){return{lane:t,tag:0,payload:null,callback:null,next:null}}function Ya(t,n,a){var s=t.updateQueue;if(s===null)return null;if(s=s.shared,(Be&2)!==0){var l=s.pending;return l===null?n.next=n:(n.next=l.next,l.next=n),s.pending=n,n=zl(t),Om(t,null,a),n}return Il(t,s,n,a),zl(t)}function Oo(t,n,a){if(n=n.updateQueue,n!==null&&(n=n.shared,(a&4194048)!==0)){var s=n.lanes;s&=t.pendingLanes,a|=s,n.lanes=a,go(t,a)}}function xf(t,n){var a=t.updateQueue,s=t.alternate;if(s!==null&&(s=s.updateQueue,a===s)){var l=null,c=null;if(a=a.firstBaseUpdate,a!==null){do{var g={lane:a.lane,tag:a.tag,payload:a.payload,callback:null,next:null};c===null?l=c=g:c=c.next=g,a=a.next}while(a!==null);c===null?l=c=n:c=c.next=n}else l=c=n;a={baseState:s.baseState,firstBaseUpdate:l,lastBaseUpdate:c,shared:s.shared,callbacks:s.callbacks},t.updateQueue=a;return}t=a.lastBaseUpdate,t===null?a.firstBaseUpdate=n:t.next=n,a.lastBaseUpdate=n}var Sf=!1;function Po(){if(Sf){var t=_r;if(t!==null)throw t}}function Io(t,n,a,s){Sf=!1;var l=t.updateQueue;qa=!1;var c=l.firstBaseUpdate,g=l.lastBaseUpdate,R=l.shared.pending;if(R!==null){l.shared.pending=null;var P=R,K=P.next;P.next=null,g===null?c=K:g.next=K,g=P;var ot=t.alternate;ot!==null&&(ot=ot.updateQueue,R=ot.lastBaseUpdate,R!==g&&(R===null?ot.firstBaseUpdate=K:R.next=K,ot.lastBaseUpdate=P))}if(c!==null){var vt=l.baseState;g=0,ot=K=P=null,R=c;do{var j=R.lane&-536870913,rt=j!==R.lane;if(rt?(Ae&j)===j:(s&j)===j){j!==0&&j===Us&&(Sf=!0),ot!==null&&(ot=ot.next={lane:0,tag:R.tag,payload:R.payload,callback:null,next:null});t:{var Ht=t,Qt=R;j=n;var ve=a;switch(Qt.tag){case 1:if(Ht=Qt.payload,typeof Ht=="function"){vt=Ht.call(ve,vt,j);break t}vt=Ht;break t;case 3:Ht.flags=Ht.flags&-65537|128;case 0:if(Ht=Qt.payload,j=typeof Ht=="function"?Ht.call(ve,vt,j):Ht,j==null)break t;vt=T({},vt,j);break t;case 2:qa=!0}}j=R.callback,j!==null&&(t.flags|=64,rt&&(t.flags|=8192),rt=l.callbacks,rt===null?l.callbacks=[j]:rt.push(j))}else rt={lane:j,tag:R.tag,payload:R.payload,callback:R.callback,next:null},ot===null?(K=ot=rt,P=vt):ot=ot.next=rt,g|=j;if(R=R.next,R===null){if(R=l.shared.pending,R===null)break;rt=R,R=rt.next,rt.next=null,l.lastBaseUpdate=rt,l.shared.pending=null}}while(!0);ot===null&&(P=vt),l.baseState=P,l.firstBaseUpdate=K,l.lastBaseUpdate=ot,c===null&&(l.shared.lanes=0),ts|=g,t.lanes=g,t.memoizedState=vt}}function Jm(t,n){if(typeof t!="function")throw Error(r(191,t));t.call(n)}function $m(t,n){var a=t.callbacks;if(a!==null)for(t.callbacks=null,t=0;t<a.length;t++)Jm(a[t],n)}var ja=Oe(null),Kl=Oe(0);function tg(t,n){t=Ea,se(Kl,t),se(ja,n),Ea=t|n.baseLanes}function Mf(){se(Kl,Ea),se(ja,ja.current)}function yf(){Ea=Kl.current,Ce(ja),Ce(Kl)}var Pn=Oe(null),Gn=null;function Za(t){var n=t.alternate;se(In,In.current&1),se(Pn,t),Gn===null&&(n===null||ja.current!==null||n.memoizedState!==null)&&(Gn=t)}function Ef(t){se(In,In.current),se(Pn,t),Gn===null&&(Gn=t)}function eg(t){t.tag===22?(se(In,In.current),se(Pn,t),Gn===null&&(Gn=t)):Ka()}function Ka(){se(In,In.current),se(Pn,Pn.current)}function li(t){Ce(Pn),Gn===t&&(Gn=null),Ce(In)}var In=Oe(0);function zo(t,n){se(Pn,Pn.current),se(In,n)}function Tf(t){Ce(In),Ce(Pn),Gn===t&&(Gn=null)}function Ql(t){for(var n=t;n!==null;){if(n.tag===13){var a=n.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||Wh(a)||Yh(a)))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!=="independent"){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}var xa=0,_e=null,Ke=null,Sn=null,Jl=!1,Sr=!1,zs=!1,$l=0,Bo=0,Mr=null,cM=0;function mn(){throw Error(r(321))}function bf(t,n){if(n===null)return!1;for(var a=0;a<n.length&&a<t.length;a++)if(!oi(t[a],n[a]))return!1;return!0}function Af(t,n,a,s,l,c){return xa=c,_e=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,yt.H=t===null||t.memoizedState===null?Bg:Fg,zs=!1,c=a(s,l),zs=!1,Sr&&(c=ig(n,a,s,l)),ng(t),c}function ng(t){yt.H=ru;var n=Ke!==null&&Ke.next!==null;if(xa=0,Sn=Ke=_e=null,Jl=!1,Bo=0,Mr=null,n)throw Error(r(300));t===null||Mn||(t=t.dependencies,t!==null&&kl(t)&&(Mn=!0))}function ig(t,n,a,s){_e=t;var l=0;do{if(Sr&&(Mr=null),Bo=0,Sr=!1,25<=l)throw Error(r(301));if(l+=1,Sn=Ke=null,t.updateQueue!=null){var c=t.updateQueue;c.lastEffect=null,c.events=null,c.stores=null,c.memoCache!=null&&(c.memoCache.index=0)}yt.H=vM,c=n(a,s)}while(Sr);return c}function fM(){var t=yt.H,n=t.useState()[0];return n=typeof n.then=="function"?Fo(n):n,t=t.useState()[0],(Ke!==null?Ke.memoizedState:null)!==t&&(_e.flags|=1024),n}function Rf(){var t=$l!==0;return $l=0,t}function Cf(t,n,a){n.updateQueue=t.updateQueue,n.flags&=-2053,t.lanes&=~a}function Nf(t){if(Jl){for(t=t.memoizedState;t!==null;){var n=t.queue;n!==null&&(n.pending=null),t=t.next}Jl=!1}xa=0,Sn=Ke=_e=null,Sr=!1,Bo=$l=0,Mr=null}function qn(){var t={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Sn===null?_e.memoizedState=Sn=t:Sn=Sn.next=t,Sn}function _n(){if(Ke===null){var t=_e.alternate;t=t!==null?t.memoizedState:null}else t=Ke.next;var n=Sn===null?_e.memoizedState:Sn.next;if(n!==null)Sn=n,Ke=t;else{if(t===null)throw _e.alternate===null?Error(r(467)):Error(r(310));Ke=t,t={memoizedState:Ke.memoizedState,baseState:Ke.baseState,baseQueue:Ke.baseQueue,queue:Ke.queue,next:null},Sn===null?_e.memoizedState=Sn=t:Sn=Sn.next=t}return Sn}function tu(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Fo(t){var n=Bo;return Bo+=1,Mr===null&&(Mr=[]),t=Ym(Mr,t,n),n=_e,(Sn===null?n.memoizedState:Sn.next)===null&&(n=n.alternate,yt.H=n===null||n.memoizedState===null?Bg:Fg),t}function eu(t){if(t!==null&&typeof t=="object"){if(typeof t.then=="function")return Fo(t);if(t.$$typeof===Q)return;if(t.$$typeof===at)return On(t)}throw Error(r(438,String(t)))}function wf(t){var n=null,a=_e.updateQueue;if(a!==null&&(n=a.memoCache),n==null){var s=_e.alternate;s!==null&&(s=s.updateQueue,s!==null&&(s=s.memoCache,s!=null&&(n={data:s.data.map(function(l){return l.slice()}),index:0})))}if(n==null&&(n={data:[],index:0}),a===null&&(a=tu(),_e.updateQueue=a),a.memoCache=n,a=n.data[n.index],a===void 0)for(a=n.data[n.index]=Array(t),s=0;s<t;s++)a[s]=ee;return n.index++,a}function Sa(t,n){return typeof n=="function"?n(t):n}function nu(t){var n=_n();return Df(n,Ke,t)}function Df(t,n,a){var s=t.queue;if(s===null)throw Error(r(311));s.lastRenderedReducer=a;var l=t.baseQueue,c=s.pending;if(c!==null){if(l!==null){var g=l.next;l.next=c.next,c.next=g}n.baseQueue=l=c,s.pending=null}if(c=t.baseState,l===null)t.memoizedState=c;else{n=l.next;var R=g=null,P=null,K=n,ot=!1;do{var vt=K.lane&-536870913;if(vt!==K.lane?(Ae&vt)===vt:(xa&vt)===vt){var j=K.revertLane;if(j===0)P!==null&&(P=P.next={lane:0,revertLane:0,gesture:null,action:K.action,hasEagerState:K.hasEagerState,eagerState:K.eagerState,next:null}),vt===Us&&(ot=!0);else if((xa&j)===j){K=K.next,j===Us&&(ot=!0);continue}else vt={lane:0,revertLane:K.revertLane,gesture:null,action:K.action,hasEagerState:K.hasEagerState,eagerState:K.eagerState,next:null},P===null?(R=P=vt,g=c):P=P.next=vt,_e.lanes|=j,ts|=j;vt=K.action,zs&&a(c,vt),c=K.hasEagerState?K.eagerState:a(c,vt)}else j={lane:vt,revertLane:K.revertLane,gesture:K.gesture,action:K.action,hasEagerState:K.hasEagerState,eagerState:K.eagerState,next:null},P===null?(R=P=j,g=c):P=P.next=j,_e.lanes|=vt,ts|=vt;K=K.next}while(K!==null&&K!==n);if(P===null?g=c:P.next=R,!oi(c,t.memoizedState)&&(Mn=!0,ot&&(a=_r,a!==null)))throw a;t.memoizedState=c,t.baseState=g,t.baseQueue=P,s.lastRenderedState=c}return l===null&&(s.lanes=0),[t.memoizedState,s.dispatch]}function Uf(t){var n=_n(),a=n.queue;if(a===null)throw Error(r(311));a.lastRenderedReducer=t;var s=a.dispatch,l=a.pending,c=n.memoizedState;if(l!==null){a.pending=null;var g=l=l.next;do c=t(c,g.action),g=g.next;while(g!==l);oi(c,n.memoizedState)||(Mn=!0),n.memoizedState=c,n.baseQueue===null&&(n.baseState=c),a.lastRenderedState=c}return[c,s]}function ag(t,n,a){var s=_e,l=_n(),c=ye;if(c){if(a===void 0)throw Error(r(407));a=a()}else a=n();var g=!oi((Ke||l).memoizedState,a);if(g&&(l.memoizedState=a,Mn=!0),l=l.queue,Pf(og.bind(null,s,l,t),[t]),t=l.getSnapshot!==n||g||Sn!==null&&(Sn.memoizedState.tag&1)!==0,yr(t?9:8,{destroy:void 0},rg.bind(null,s,l,a,n),null),t){if(s.flags|=2048,Qe===null)throw Error(r(349));c||(xa&127)!==0||sg(s,n,a)}return a}function sg(t,n,a){t.flags|=16384,t={getSnapshot:n,value:a},n=_e.updateQueue,n===null?(n=tu(),_e.updateQueue=n,n.stores=[t]):(a=n.stores,a===null?n.stores=[t]:a.push(t))}function rg(t,n,a,s){n.value=a,n.getSnapshot=s,lg(n)&&ug(t)}function og(t,n,a){return a(function(){lg(n)&&ug(t)})}function lg(t){var n=t.getSnapshot;t=t.value;try{var a=n();return!oi(t,a)}catch{return!0}}function ug(t){var n=As(t,2);n!==null&&ei(n,t,2)}function Lf(t){var n=qn();if(typeof t=="function"){var a=t;if(t=a(),zs){bt(!0);try{a()}finally{bt(!1)}}}return n.memoizedState=n.baseState=t,n.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Sa,lastRenderedState:t},n}function cg(t,n,a,s){return t.baseState=a,Df(t,Ke,typeof s=="function"?s:Sa)}function hM(t,n,a,s,l){if(su(t))throw Error(r(485));if(t=n.action,t!==null){var c={payload:l,action:t,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(g){c.listeners.push(g)}};yt.T!==null?a(!0):c.isTransition=!1,s(c),a=n.pending,a===null?(c.next=n.pending=c,fg(n,c)):(c.next=a.next,n.pending=a.next=c)}}function fg(t,n){var a=n.action,s=n.payload,l=t.state;if(n.isTransition){var c=yt.T,g={};g.types=c!==null?c.types:null,yt.T=g;try{var R=a(l,s),P=yt.S;P!==null&&P(g,R),hg(t,n,R)}catch(K){Of(t,n,K)}finally{c!==null&&g.types!==null&&(c.types=g.types),yt.T=c}}else try{c=a(l,s),hg(t,n,c)}catch(K){Of(t,n,K)}}function hg(t,n,a){a!==null&&typeof a=="object"&&typeof a.then=="function"?a.then(function(s){dg(t,n,s)},function(s){return Of(t,n,s)}):dg(t,n,a)}function dg(t,n,a){n.status="fulfilled",n.value=a,pg(n),t.state=a,n=t.pending,n!==null&&(a=n.next,a===n?t.pending=null:(a=a.next,n.next=a,fg(t,a)))}function Of(t,n,a){var s=t.pending;if(t.pending=null,s!==null){s=s.next;do n.status="rejected",n.reason=a,pg(n),n=n.next;while(n!==s)}t.action=null}function pg(t){t=t.listeners;for(var n=0;n<t.length;n++)(0,t[n])()}function mg(t,n){return n}function gg(t,n){if(ye){var a=Qe.formState;if(a!==null){t:{var s=_e;if(ye){if(tn){e:{for(var l=tn,c=Ti;l.nodeType!==8;){if(!c){l=null;break e}if(l=Ai(l.nextSibling),l===null){l=null;break e}}c=l.data,l=c==="F!"||c==="F"?l:null}if(l){tn=Ai(l.nextSibling),s=l.data==="F!";break t}}Va(s)}s=!1}s&&(n=a[0])}}return a=qn(),a.memoizedState=a.baseState=n,s={pending:null,lanes:0,dispatch:null,lastRenderedReducer:mg,lastRenderedState:n},a.queue=s,a=Pg.bind(null,_e,s),s.dispatch=a,s=Lf(!1),c=Hf.bind(null,_e,!1,s.queue),s=qn(),l={state:n,dispatch:null,action:t,pending:null},s.queue=l,a=hM.bind(null,_e,l,c,a),l.dispatch=a,s.memoizedState=t,[n,a,!1]}function _g(t){var n=_n();return vg(n,Ke,t)}function vg(t,n,a){if(n=Df(t,n,mg)[0],t=nu(Sa)[0],typeof n=="object"&&n!==null&&typeof n.then=="function")try{var s=Fo(n)}catch(g){throw g===vr?Wl:g}else s=n;n=_n();var l=n.queue,c=l.dispatch;return a!==n.memoizedState&&(_e.flags|=2048,yr(9,{destroy:void 0},dM.bind(null,l,a),null)),[s,c,t]}function dM(t,n){t.action=n}function xg(t){var n=_n(),a=Ke;if(a!==null)return vg(n,a,t);_n(),n=n.memoizedState,a=_n();var s=a.queue.dispatch;return a.memoizedState=t,[n,s,!1]}function yr(t,n,a,s){return t={tag:t,create:a,deps:s,inst:n,next:null},n=_e.updateQueue,n===null&&(n=tu(),_e.updateQueue=n),a=n.lastEffect,a===null?n.lastEffect=t.next=t:(s=a.next,a.next=t,t.next=s,n.lastEffect=t),t}function Sg(){return _n().memoizedState}function iu(t,n,a,s){var l=qn();_e.flags|=t,l.memoizedState=yr(1|n,{destroy:void 0},a,s===void 0?null:s)}function au(t,n,a,s){var l=_n();s=s===void 0?null:s;var c=l.memoizedState.inst;Ke!==null&&s!==null&&bf(s,Ke.memoizedState.deps)?l.memoizedState=yr(n,c,a,s):(_e.flags|=t,l.memoizedState=yr(1|n,c,a,s))}function Mg(t,n){iu(8390656,8,t,n)}function Pf(t,n){au(2048,8,t,n)}function pM(t){_e.flags|=4;var n=_e.updateQueue;if(n===null)n=tu(),_e.updateQueue=n,n.events=[t];else{var a=n.events;a===null?n.events=[t]:a.push(t)}}function yg(t){var n=_n().memoizedState;return pM({ref:n,nextImpl:t}),function(){if((Be&2)!==0)throw Error(r(440));return n.impl.apply(void 0,arguments)}}function Eg(t,n){return au(4,2,t,n)}function Tg(t,n){return au(4,4,t,n)}function bg(t,n){if(typeof n=="function"){t=t();var a=n(t);return function(){typeof a=="function"?a():n(null)}}if(n!=null)return t=t(),n.current=t,function(){n.current=null}}function Ag(t,n,a){a=a!=null?a.concat([t]):null,au(4,4,bg.bind(null,n,t),a)}function If(){}function Rg(t,n){var a=_n();n=n===void 0?null:n;var s=a.memoizedState;return n!==null&&bf(n,s[1])?s[0]:(a.memoizedState=[t,n],t)}function Cg(t,n){var a=_n();n=n===void 0?null:n;var s=a.memoizedState;if(n!==null&&bf(n,s[1]))return s[0];if(s=t(),zs){bt(!0);try{t()}finally{bt(!1)}}return a.memoizedState=[s,n],s}function zf(t,n,a){return a===void 0||(xa&1073741824)!==0&&(Ae&261930)===0?t.memoizedState=n:(t.memoizedState=a,t=B_(),_e.lanes|=t,ts|=t,a)}function Ng(t,n,a,s){return oi(a,n)?a:ja.current!==null?(t=zf(t,a,s),oi(t,n)||(Mn=!0),t):(xa&106)===0||(xa&1073741824)!==0&&(Ae&261930)===0?(Mn=!0,t.memoizedState=a):(t=B_(),_e.lanes|=t,ts|=t,n)}function wg(t,n,a,s,l){var c=Nt.p;Nt.p=c!==0&&8>c?c:8;var g=yt.T,R={};R.types=g!==null?g.types:null,yt.T=R,Hf(t,!1,n,a);try{var P=l(),K=yt.S;if(K!==null&&K(R,P),P!==null&&typeof P=="object"&&typeof P.then=="function"){var ot=uM(P,s);Ho(t,n,ot,hi(t))}else Ho(t,n,s,hi(t))}catch(vt){Ho(t,n,{then:function(){},status:"rejected",reason:vt},hi())}finally{Nt.p=c,g!==null&&R.types!==null&&(g.types=R.types),yt.T=g}}function mM(){}function Bf(t,n,a,s){if(t.tag!==5)throw Error(r(476));var l=Dg(t).queue;wg(t,l,n,xe,a===null?mM:function(){return Ug(t),a(s)})}function Dg(t){var n=t.memoizedState;if(n!==null)return n;n={memoizedState:xe,baseState:xe,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Sa,lastRenderedState:xe},next:null};var a={};return n.next={memoizedState:a,baseState:a,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Sa,lastRenderedState:a},next:null},t.memoizedState=n,t=t.alternate,t!==null&&(t.memoizedState=n),n}function Ug(t){var n=Dg(t);n.next===null&&(n=t.alternate.memoizedState),Ho(t,n.next.queue,{},hi())}function Ff(){return On(Gr)}function Lg(){return _n().memoizedState}function Og(){return _n().memoizedState}function gM(t){for(var n=t.return;n!==null;){switch(n.tag){case 24:case 3:var a=hi();t=Wa(a);var s=Ya(n,t,a);s!==null&&(ei(s,n,a),Oo(s,n,a)),n={cache:df()},t.payload=n;return}n=n.return}}function _M(t,n,a){var s=hi();a={lane:s,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},su(t)?Ig(n,a):(a=af(t,n,a,s),a!==null&&(ei(a,t,s),zg(a,n,s)))}function Pg(t,n,a){var s=hi();Ho(t,n,a,s)}function Ho(t,n,a,s){var l={lane:s,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};if(su(t))Ig(n,l);else{var c=t.alternate;if(t.lanes===0&&(c===null||c.lanes===0)&&(c=n.lastRenderedReducer,c!==null))try{var g=n.lastRenderedState,R=c(g,a);if(l.hasEagerState=!0,l.eagerState=R,oi(R,g))return Il(t,n,l,0),Qe===null&&Pl(),!1}catch{}if(a=af(t,n,l,s),a!==null)return ei(a,t,s),zg(a,n,s),!0}return!1}function Hf(t,n,a,s){if(s={lane:2,revertLane:wh(),gesture:null,action:s,hasEagerState:!1,eagerState:null,next:null},su(t)){if(n)throw Error(r(479))}else n=af(t,a,s,2),n!==null&&ei(n,t,2)}function su(t){var n=t.alternate;return t===_e||n!==null&&n===_e}function Ig(t,n){Sr=Jl=!0;var a=t.pending;a===null?n.next=n:(n.next=a.next,a.next=n),t.pending=n}function zg(t,n,a){if((a&4194048)!==0){var s=n.lanes;s&=t.pendingLanes,a|=s,n.lanes=a,go(t,a)}}var ru={readContext:On,use:eu,useCallback:mn,useContext:mn,useEffect:mn,useImperativeHandle:mn,useLayoutEffect:mn,useInsertionEffect:mn,useMemo:mn,useReducer:mn,useRef:mn,useState:mn,useDebugValue:mn,useDeferredValue:mn,useTransition:mn,useSyncExternalStore:mn,useId:mn,useHostTransitionStatus:mn,useFormState:mn,useActionState:mn,useOptimistic:mn,useMemoCache:mn,useCacheRefresh:mn,useEffectEvent:mn},Bg={readContext:On,use:eu,useCallback:function(t,n){return qn().memoizedState=[t,n===void 0?null:n],t},useContext:On,useEffect:Mg,useImperativeHandle:function(t,n,a){a=a!=null?a.concat([t]):null,iu(4194308,4,bg.bind(null,n,t),a)},useLayoutEffect:function(t,n){return iu(4194308,4,t,n)},useInsertionEffect:function(t,n){iu(4,2,t,n)},useMemo:function(t,n){var a=qn();n=n===void 0?null:n;var s=t();if(zs){bt(!0);try{t()}finally{bt(!1)}}return a.memoizedState=[s,n],s},useReducer:function(t,n,a){var s=qn();if(a!==void 0){var l=a(n);if(zs){bt(!0);try{a(n)}finally{bt(!1)}}}else l=n;return s.memoizedState=s.baseState=l,t={pending:null,lanes:0,dispatch:null,lastRenderedReducer:t,lastRenderedState:l},s.queue=t,t=t.dispatch=_M.bind(null,_e,t),[s.memoizedState,t]},useRef:function(t){var n=qn();return t={current:t},n.memoizedState=t},useState:function(t){t=Lf(t);var n=t.queue,a=Pg.bind(null,_e,n);return n.dispatch=a,[t.memoizedState,a]},useDebugValue:If,useDeferredValue:function(t,n){var a=qn();return zf(a,t,n)},useTransition:function(){var t=Lf(!1);return t=wg.bind(null,_e,t.queue,!0,!1),qn().memoizedState=t,[!1,t]},useSyncExternalStore:function(t,n,a){var s=_e,l=qn();if(ye){if(a===void 0)throw Error(r(407));a=a()}else{if(a=n(),Qe===null)throw Error(r(349));(Ae&127)!==0||sg(s,n,a)}l.memoizedState=a;var c={value:a,getSnapshot:n};return l.queue=c,Mg(og.bind(null,s,c,t),[t]),s.flags|=2048,yr(9,{destroy:void 0},rg.bind(null,s,c,a,n),null),a},useId:function(){var t=qn(),n=Qe.identifierPrefix;if(ye){var a=Wi,s=qi;a=(s&~(1<<32-Yt(s)-1)).toString(32)+a,n="_"+n+"R_"+a,a=$l++,0<a&&(n+="H"+a.toString(32)),n+="_"}else a=cM++,n="_"+n+"r_"+a.toString(32)+"_";return t.memoizedState=n},useHostTransitionStatus:Ff,useFormState:gg,useActionState:gg,useOptimistic:function(t){var n=qn();n.memoizedState=n.baseState=t;var a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return n.queue=a,n=Hf.bind(null,_e,!0,a),a.dispatch=n,[t,n]},useMemoCache:wf,useCacheRefresh:function(){return qn().memoizedState=gM.bind(null,_e)},useEffectEvent:function(t){var n=qn(),a={impl:t};return n.memoizedState=a,function(){if((Be&2)!==0)throw Error(r(440));return a.impl.apply(void 0,arguments)}}},Fg={readContext:On,use:eu,useCallback:Rg,useContext:On,useEffect:Pf,useImperativeHandle:Ag,useInsertionEffect:Eg,useLayoutEffect:Tg,useMemo:Cg,useReducer:nu,useRef:Sg,useState:function(){return nu(Sa)},useDebugValue:If,useDeferredValue:function(t,n){var a=_n();return Ng(a,Ke.memoizedState,t,n)},useTransition:function(){var t=nu(Sa)[0],n=_n().memoizedState;return[typeof t=="boolean"?t:Fo(t),n]},useSyncExternalStore:ag,useId:Lg,useHostTransitionStatus:Ff,useFormState:_g,useActionState:_g,useOptimistic:function(t,n){var a=_n();return cg(a,Ke,t,n)},useMemoCache:wf,useCacheRefresh:Og,useEffectEvent:yg},vM={readContext:On,use:eu,useCallback:Rg,useContext:On,useEffect:Pf,useImperativeHandle:Ag,useInsertionEffect:Eg,useLayoutEffect:Tg,useMemo:Cg,useReducer:Uf,useRef:Sg,useState:function(){return Uf(Sa)},useDebugValue:If,useDeferredValue:function(t,n){var a=_n();return Ke===null?zf(a,t,n):Ng(a,Ke.memoizedState,t,n)},useTransition:function(){var t=Uf(Sa)[0],n=_n().memoizedState;return[typeof t=="boolean"?t:Fo(t),n]},useSyncExternalStore:ag,useId:Lg,useHostTransitionStatus:Ff,useFormState:xg,useActionState:xg,useOptimistic:function(t,n){var a=_n();return Ke!==null?cg(a,Ke,t,n):(a.baseState=t,[t,a.queue.dispatch])},useMemoCache:wf,useCacheRefresh:Og,useEffectEvent:yg};function Gf(t,n,a,s){n=t.memoizedState,a=a(s,n),a=a==null?n:T({},n,a),t.memoizedState=a,t.lanes===0&&(t.updateQueue.baseState=a)}var Vf={enqueueSetState:function(t,n,a){t=t._reactInternals;var s=hi(),l=Wa(s);l.payload=n,a!=null&&(l.callback=a),n=Ya(t,l,s),n!==null&&(ei(n,t,s),Oo(n,t,s))},enqueueReplaceState:function(t,n,a){t=t._reactInternals;var s=hi(),l=Wa(s);l.tag=1,l.payload=n,a!=null&&(l.callback=a),n=Ya(t,l,s),n!==null&&(ei(n,t,s),Oo(n,t,s))},enqueueForceUpdate:function(t,n){t=t._reactInternals;var a=hi(),s=Wa(a);s.tag=2,n!=null&&(s.callback=n),n=Ya(t,s,a),n!==null&&(ei(n,t,a),Oo(n,t,a))}};function Hg(t,n,a,s,l,c,g){return t=t.stateNode,typeof t.shouldComponentUpdate=="function"?t.shouldComponentUpdate(s,c,g):n.prototype&&n.prototype.isPureReactComponent?!Ao(a,s)||!Ao(l,c):!0}function Gg(t,n,a,s){t=n.state,typeof n.componentWillReceiveProps=="function"&&n.componentWillReceiveProps(a,s),typeof n.UNSAFE_componentWillReceiveProps=="function"&&n.UNSAFE_componentWillReceiveProps(a,s),n.state!==t&&Vf.enqueueReplaceState(n,n.state,null)}function Bs(t,n){var a=n;if("ref"in n){a={};for(var s in n)s!=="ref"&&(a[s]=n[s])}if(t=t.defaultProps){a===n&&(a=T({},a));for(var l in t)a[l]===void 0&&(a[l]=t[l])}return a}function Vg(t){Ol(t)}function kg(t){console.error(t)}function Xg(t){Ol(t)}function ou(t,n){try{var a=t.onUncaughtError;a(n.value,{componentStack:n.stack})}catch(s){setTimeout(function(){throw s})}}function qg(t,n,a){try{var s=t.onCaughtError;s(a.value,{componentStack:a.stack,errorBoundary:n.tag===1?n.stateNode:null})}catch(l){setTimeout(function(){throw l})}}function kf(t,n,a){return a=Wa(a),a.tag=3,a.payload={element:null},a.callback=function(){ou(t,n)},a}function Wg(t){return t=Wa(t),t.tag=3,t}function Yg(t,n,a,s){var l=a.type.getDerivedStateFromError;if(typeof l=="function"){var c=s.value;t.payload=function(){return l(c)},t.callback=function(){qg(n,a,s)}}var g=a.stateNode;g!==null&&typeof g.componentDidCatch=="function"&&(t.callback=function(){qg(n,a,s),typeof l!="function"&&(es===null?es=new Set([this]):es.add(this));var R=s.stack;this.componentDidCatch(s.value,{componentStack:R!==null?R:""})})}function xM(t,n,a,s,l){if(a.flags|=32768,s!==null&&typeof s=="object"&&typeof s.then=="function"){if(n=a.alternate,n!==null&&ws(n,a,l,!0),a=Pn.current,a!==null){switch(a.tag){case 31:case 13:case 19:return Gn===null?Cu():a.alternate===null&&gn===0&&(gn=3),a.flags&=-257,a.flags|=65536,a.lanes=l,s===Yl?a.flags|=16384:(n=a.updateQueue,n===null?a.updateQueue=new Set([s]):n.add(s),Rh(t,s,l)),!1;case 22:return a.flags|=65536,s===Yl?a.flags|=16384:(n=a.updateQueue,n===null?(n={transitions:null,markerInstances:null,retryQueue:new Set([s])},a.updateQueue=n):(a=n.retryQueue,a===null?n.retryQueue=new Set([s]):a.add(s)),Rh(t,s,l)),!1}throw Error(r(435,a.tag))}return Rh(t,s,l),Cu(),!1}if(ye)return n=Pn.current,n!==null?((n.flags&65536)===0&&(n.flags|=256),n.flags|=65536,n.lanes=l,s!==uf&&(t=Error(r(422),{cause:s}),No(Mi(t,a)))):(s!==uf&&(n=Error(r(423),{cause:s}),No(Mi(n,a))),t=t.current.alternate,t.flags|=65536,l&=-l,t.lanes|=l,s=Mi(s,a),l=kf(t.stateNode,s,l),xf(t,l),gn!==4&&(gn=2)),!1;var c=Error(r(520),{cause:s});if(c=Mi(c,a),jo===null?jo=[c]:jo.push(c),gn!==4&&(gn=2),n===null)return!0;s=Mi(s,a),a=n;do{switch(a.tag){case 3:return a.flags|=65536,t=l&-l,a.lanes|=t,t=kf(a.stateNode,s,t),xf(a,t),!1;case 1:if(n=a.type,c=a.stateNode,(a.flags&128)===0&&(typeof n.getDerivedStateFromError=="function"||c!==null&&typeof c.componentDidCatch=="function"&&(es===null||!es.has(c))))return a.flags|=65536,l&=-l,a.lanes|=l,l=Wg(l),Yg(l,t,a,s),xf(a,l),!1;break;case 22:if(a.memoizedState!==null)return a.flags|=65536,!1}a=a.return}while(a!==null);return!1}var Xf=Error(r(461)),Mn=!1;function bn(t,n,a,s){n.child=t===null?Qm(n,null,a,s):Is(n,t.child,a,s)}function jg(t,n,a,s,l){a=a.render;var c=n.ref;if("ref"in s){var g={};for(var R in s)R!=="ref"&&(g[R]=s[R])}else g=s;return Ds(n),s=Af(t,n,a,g,c,l),R=Rf(),t!==null&&!Mn?(Cf(t,n,l),Ma(t,n,l)):(ye&&R&&Hl(n),n.flags|=1,bn(t,n,s,l),n.child)}function Zg(t,n,a,s,l){if(t===null){var c=a.type;return typeof c=="function"&&!sf(c)&&c.defaultProps===void 0&&a.compare===null?(n.tag=15,n.type=c,Kg(t,n,c,s,l)):(t=Bl(a.type,null,s,n,n.mode,l),t.ref=n.ref,t.return=n,n.child=t)}if(c=t.child,!Jf(t,l)){var g=c.memoizedProps;if(a=a.compare,a=a!==null?a:Ao,a(g,s)&&t.ref===n.ref)return Ma(t,n,l)}return n.flags|=1,t=ma(c,s),t.ref=n.ref,t.return=n,n.child=t}function Kg(t,n,a,s,l){if(t!==null){var c=t.memoizedProps;if(Ao(c,s)&&t.ref===n.ref)if(Mn=!1,n.pendingProps=s=c,Jf(t,l))(t.flags&131072)!==0&&(Mn=!0);else return n.lanes=t.lanes,Ma(t,n,l)}return qf(t,n,a,s,l)}function Qg(t,n,a,s){var l=s.children,c=t!==null?t.memoizedState:null;if(t===null&&n.stateNode===null&&(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),s.mode==="hidden"){if((n.flags&128)!==0){if(c=c!==null?c.baseLanes|a:a,t!==null){for(s=n.child=t.child,l=0;s!==null;)l=l|s.lanes|s.childLanes,s=s.sibling;s=l&~c}else s=0,n.child=null;return Jg(t,n,c,a,s)}if((a&536870912)!==0)n.memoizedState={baseLanes:0,cachePool:null},t!==null&&ql(n,c!==null?c.cachePool:null),c!==null?tg(n,c):Mf(),eg(n);else return s=n.lanes=536870912,Jg(t,n,c!==null?c.baseLanes|a:a,a,s)}else c!==null?(ql(n,c.cachePool),tg(n,c),Ka(),n.memoizedState=null):(t!==null&&ql(n,null),Mf(),Ka());return bn(t,n,l,a),n.child}function Go(t,n){return t!==null&&t.tag===22||n.stateNode!==null||(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),n.sibling}function Jg(t,n,a,s,l){var c=mf();return c=c===null?null:{parent:xn._currentValue,pool:c},n.memoizedState={baseLanes:a,cachePool:c},t!==null&&ql(n,null),Mf(),eg(n),t!==null&&ws(t,n,s,!0),n.childLanes=l,null}function lu(t,n){return n=uu({mode:n.mode,children:n.children},t.mode),n.ref=t.ref,t.child=n,n.return=t,n}function $g(t,n,a){return Is(n,t.child,null,a),t=lu(n,n.pendingProps),t.flags|=2,li(n),n.memoizedState=null,t}function SM(t,n,a){var s=n.pendingProps,l=(n.flags&128)!==0;if(n.flags&=-129,t===null){if(ye){if(s.mode==="hidden")return t=lu(n,s),n.lanes=536870912,t.memoizedState={baseLanes:0,cachePool:null},Go(null,t);if(Ef(n),(t=tn)?(t=b0(t,Ti),t=t!==null&&t.data==="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:Ha!==null?{id:qi,overflow:Wi}:null,retryLane:536870912,hydrationErrors:null},a=Im(t),a.return=n,n.child=a,Nn=n,tn=null)):t=null,t===null)throw Va(n);return n.lanes=536870912,null}return lu(n,s)}var c=t.memoizedState;if(c!==null){var g=c.dehydrated;if(Ef(n),l)if(n.flags&256)n.flags&=-257,n=$g(t,n,a);else if(n.memoizedState!==null)n.child=t.child,n.flags|=128,n=null;else throw Error(r(558));else if(Mn||ws(t,n,a,!1),l=(a&t.childLanes)!==0,Mn||l){if(ja.current===null){if(s=Qe,s!==null&&(g=za(s,a),g!==0&&g!==c.retryLane))throw c.retryLane=g,As(t,g),ei(s,t,g),Xf;Cu()}n=$g(t,n,a)}else t=c.treeContext,tn=Ai(g.nextSibling),Nn=n,ye=!0,Ga=null,Ti=!1,t!==null&&Fm(n,t),n=lu(n,s),n.flags|=134221824;return n}return t=ma(t.child,{mode:s.mode,children:s.children}),t.ref=n.ref,n.child=t,t.return=n,t}function Er(t,n){var a=n.ref;if(a===null)t!==null&&t.ref!==null&&(n.flags|=4194816);else{if(typeof a!="function"&&typeof a!="object")throw Error(r(284));(t===null||t.ref!==a)&&(n.flags|=4194816)}}function qf(t,n,a,s,l){return Ds(n),a=Af(t,n,a,s,void 0,l),s=Rf(),t!==null&&!Mn?(Cf(t,n,l),Ma(t,n,l)):(ye&&s&&Hl(n),n.flags|=1,bn(t,n,a,l),n.child)}function t_(t,n,a,s,l,c){return Ds(n),n.updateQueue=null,a=ig(n,s,a,l),ng(t),s=Rf(),t!==null&&!Mn?(Cf(t,n,c),Ma(t,n,c)):(ye&&s&&Hl(n),n.flags|=1,bn(t,n,a,c),n.child)}function e_(t,n,a,s,l){if(Ds(n),n.stateNode===null){var c=dr,g=a.contextType;typeof g=="object"&&g!==null&&(c=On(g)),c=new a(s,c),n.memoizedState=c.state!==null&&c.state!==void 0?c.state:null,c.updater=Vf,n.stateNode=c,c._reactInternals=n,c=n.stateNode,c.props=s,c.state=n.memoizedState,c.refs={},_f(n),g=a.contextType,c.context=typeof g=="object"&&g!==null?On(g):dr,c.state=n.memoizedState,g=a.getDerivedStateFromProps,typeof g=="function"&&(Gf(n,a,g,s),c.state=n.memoizedState),typeof a.getDerivedStateFromProps=="function"||typeof c.getSnapshotBeforeUpdate=="function"||typeof c.UNSAFE_componentWillMount!="function"&&typeof c.componentWillMount!="function"||(g=c.state,typeof c.componentWillMount=="function"&&c.componentWillMount(),typeof c.UNSAFE_componentWillMount=="function"&&c.UNSAFE_componentWillMount(),g!==c.state&&Vf.enqueueReplaceState(c,c.state,null),Io(n,s,c,l),Po(),c.state=n.memoizedState),typeof c.componentDidMount=="function"&&(n.flags|=4194308),s=!0}else if(t===null){c=n.stateNode;var R=n.memoizedProps,P=Bs(a,R);c.props=P;var K=c.context,ot=a.contextType;g=dr,typeof ot=="object"&&ot!==null&&(g=On(ot));var vt=a.getDerivedStateFromProps;ot=typeof vt=="function"||typeof c.getSnapshotBeforeUpdate=="function",R=n.pendingProps!==R,ot||typeof c.UNSAFE_componentWillReceiveProps!="function"&&typeof c.componentWillReceiveProps!="function"||(R||K!==g)&&Gg(n,c,s,g),qa=!1;var j=n.memoizedState;c.state=j,Io(n,s,c,l),Po(),K=n.memoizedState,R||j!==K||qa?(typeof vt=="function"&&(Gf(n,a,vt,s),K=n.memoizedState),(P=qa||Hg(n,a,P,s,j,K,g))?(ot||typeof c.UNSAFE_componentWillMount!="function"&&typeof c.componentWillMount!="function"||(typeof c.componentWillMount=="function"&&c.componentWillMount(),typeof c.UNSAFE_componentWillMount=="function"&&c.UNSAFE_componentWillMount()),typeof c.componentDidMount=="function"&&(n.flags|=4194308)):(typeof c.componentDidMount=="function"&&(n.flags|=4194308),n.memoizedProps=s,n.memoizedState=K),c.props=s,c.state=K,c.context=g,s=P):(typeof c.componentDidMount=="function"&&(n.flags|=4194308),s=!1)}else{c=n.stateNode,vf(t,n),g=n.memoizedProps,ot=Bs(a,g),c.props=ot,vt=n.pendingProps,j=c.context,K=a.contextType,P=dr,typeof K=="object"&&K!==null&&(P=On(K)),R=a.getDerivedStateFromProps,(K=typeof R=="function"||typeof c.getSnapshotBeforeUpdate=="function")||typeof c.UNSAFE_componentWillReceiveProps!="function"&&typeof c.componentWillReceiveProps!="function"||(g!==vt||j!==P)&&Gg(n,c,s,P),qa=!1,j=n.memoizedState,c.state=j,Io(n,s,c,l),Po();var rt=n.memoizedState;g!==vt||j!==rt||qa||t!==null&&t.dependencies!==null&&kl(t.dependencies)?(typeof R=="function"&&(Gf(n,a,R,s),rt=n.memoizedState),(ot=qa||Hg(n,a,ot,s,j,rt,P)||t!==null&&t.dependencies!==null&&kl(t.dependencies))?(K||typeof c.UNSAFE_componentWillUpdate!="function"&&typeof c.componentWillUpdate!="function"||(typeof c.componentWillUpdate=="function"&&c.componentWillUpdate(s,rt,P),typeof c.UNSAFE_componentWillUpdate=="function"&&c.UNSAFE_componentWillUpdate(s,rt,P)),typeof c.componentDidUpdate=="function"&&(n.flags|=4),typeof c.getSnapshotBeforeUpdate=="function"&&(n.flags|=1024)):(typeof c.componentDidUpdate!="function"||g===t.memoizedProps&&j===t.memoizedState||(n.flags|=4),typeof c.getSnapshotBeforeUpdate!="function"||g===t.memoizedProps&&j===t.memoizedState||(n.flags|=1024),n.memoizedProps=s,n.memoizedState=rt),c.props=s,c.state=rt,c.context=P,s=ot):(typeof c.componentDidUpdate!="function"||g===t.memoizedProps&&j===t.memoizedState||(n.flags|=4),typeof c.getSnapshotBeforeUpdate!="function"||g===t.memoizedProps&&j===t.memoizedState||(n.flags|=1024),s=!1)}return c=s,Er(t,n),s=(n.flags&128)!==0,c||s?(c=n.stateNode,a=s&&typeof a.getDerivedStateFromError!="function"?null:c.render(),n.flags|=1,t!==null&&s?(n.child=Is(n,t.child,null,l),n.child=Is(n,null,a,l)):bn(t,n,a,l),n.memoizedState=c.state,t=n.child):t=Ma(t,n,l),t}function n_(t,n,a,s){return Cs(),n.flags|=256,bn(t,n,a,s),n.child}var Wf={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function Yf(t){return{baseLanes:t,cachePool:qm()}}function jf(t,n,a){return t=t!==null?t.childLanes&~a:0,n&&(t|=fi),t}function i_(t,n,a){var s=n.pendingProps,l=!1,c=(n.flags&128)!==0,g;if((g=c)||(g=t!==null&&t.memoizedState===null?!1:(In.current&2)!==0),g&&(l=!0,n.flags&=-129),g=(n.flags&32)!==0,n.flags&=-33,t===null){if(ye){if(l?Za(n):Ka(),(t=tn)?(t=b0(t,Ti),t=t!==null&&t.data!=="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:Ha!==null?{id:qi,overflow:Wi}:null,retryLane:536870912,hydrationErrors:null},a=Im(t),a.return=n,n.child=a,Nn=n,tn=null)):t=null,t===null)throw Va(n);return Yh(t)?n.lanes=32:n.lanes=536870912,null}return c=s.children,s=s.fallback,l?(Ka(),l=n.mode,c=uu({mode:"hidden",children:c},l),s=Rs(s,l,a,null),c.return=n,s.return=n,c.sibling=s,n.child=c,s=n.child,s.memoizedState=Yf(a),s.childLanes=jf(t,g,a),n.memoizedState=Wf,Go(null,s)):(Za(n),Zf(n,c))}var R=t.memoizedState;if(R!==null){var P=R.dehydrated;if(P!==null)return MM(t,n,c,g,s,P,R,a)}return l?(Ka(),l=s.fallback,c=n.mode,R=t.child,P=R.sibling,s=ma(R,{mode:"hidden",children:s.children}),s.subtreeFlags=R.subtreeFlags&1206910976,P!==null?l=ma(P,l):(l=Rs(l,c,a,null),l.flags|=2),l.return=n,s.return=n,s.sibling=l,n.child=s,Go(null,s),s=n.child,l=t.child.memoizedState,l===null?l=Yf(a):(c=l.cachePool,c!==null?(R=xn._currentValue,c=c.parent!==R?{parent:R,pool:R}:c):c=qm(),l={baseLanes:l.baseLanes|a,cachePool:c}),s.memoizedState=l,s.childLanes=jf(t,g,a),n.memoizedState=Wf,Go(t.child,s)):(Za(n),a=t.child,t=a.sibling,a=ma(a,{mode:"visible",children:s.children}),a.return=n,a.sibling=null,t!==null&&(g=n.deletions,g===null?(n.deletions=[t],n.flags|=16):g.push(t)),n.child=a,n.memoizedState=null,a)}function Zf(t,n){return n=uu({mode:"visible",children:n},t.mode),n.return=t,t.child=n}function uu(t,n){return t=Qn(22,t,null,n),t.lanes=0,t}function cu(t,n,a){return Is(n,t.child,null,a),t=Zf(n,n.pendingProps.children),t.flags|=2,n.memoizedState=null,t}function MM(t,n,a,s,l,c,g,R){if(a)return n.flags&256?(Za(n),n.flags&=-257,cu(t,n,R)):n.memoizedState!==null?(Ka(),n.child=t.child,n.flags|=128,null):(Ka(),c=l.fallback,g=n.mode,l=uu({mode:"visible",children:l.children},g),c=Rs(c,g,R,null),c.flags|=2,l.return=n,c.return=n,l.sibling=c,n.child=l,Is(n,t.child,null,R),l=n.child,l.memoizedState=Yf(R),l.childLanes=jf(t,s,R),n.memoizedState=Wf,Go(null,l));if(Za(n),Yh(c)){if(s=c.nextSibling&&c.nextSibling.dataset,s)var P=s.dgst;return s=P,s!==""&&(l=Error(r(419)),l.stack="",l.digest=s,No({value:l,source:null,stack:null})),cu(t,n,R)}if(Mn||ws(t,n,R,!1),s=(R&t.childLanes)!==0,Mn||s){if(ja.current!==null)return cu(t,n,R);if(s=Qe,s!==null&&(l=za(s,R),l!==0&&l!==g.retryLane))throw g.retryLane=l,As(t,l),ei(s,t,l),Xf;return Wh(c)||Cu(),cu(t,n,R)}return Wh(c)?(n.flags|=192,n.child=t.child,null):(t=g.treeContext,tn=Ai(c.nextSibling),Nn=n,ye=!0,Ga=null,Ti=!1,t!==null&&Fm(n,t),n=Zf(n,l.children),n.flags|=134221824,n)}function a_(t,n,a){t.lanes|=n;var s=t.alternate;s!==null&&(s.lanes|=n),Vl(t.return,n,a)}function s_(t){for(var n=null;t!==null;){var a=t.alternate;a!==null&&Ql(a)===null&&(n=t),t=t.sibling}return n}function fu(t,n,a,s,l,c){var g=t.memoizedState;g===null?t.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:s,tail:a,tailMode:l,treeForkCount:c}:(g.isBackwards=n,g.rendering=null,g.renderingStartTime=0,g.last=s,g.tail=a,g.tailMode=l,g.treeForkCount=c)}function Kf(t){var n=t.child;for(t.child=null;n!==null;){var a=n.sibling;n.sibling=t.child,t.child=n,n=a}}function Qf(t,n,a){var s=n.pendingProps,l=s.revealOrder,c=s.tail;s=s.children;var g=In.current;if(n.flags&128)return zo(n,g),null;var R=(g&2)!==0;if(R?(g=g&1|2,n.flags|=128):g&=1,zo(n,g),l==="backwards"&&t!==null?(Kf(t),bn(t,n,s,a),Kf(t)):bn(t,n,s,a),s=ye?Co:0,!R&&t!==null&&(t.flags&128)!==0)t:for(t=n.child;t!==null;){if(t.tag===13)t.memoizedState!==null&&a_(t,a,n);else if(t.tag===19)a_(t,a,n);else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break t;for(;t.sibling===null;){if(t.return===null||t.return===n)break t;t=t.return}t.sibling.return=t.return,t=t.sibling}switch(l){case"backwards":a=s_(n.child),a===null?(l=n.child,n.child=null):(l=a.sibling,a.sibling=null,Kf(n)),fu(n,!0,l,null,c,s);break;case"unstable_legacy-backwards":for(a=null,l=n.child,n.child=null;l!==null;){if(t=l.alternate,t!==null&&Ql(t)===null){n.child=l;break}t=l.sibling,l.sibling=a,a=l,l=t}fu(n,!0,a,null,c,s);break;case"together":fu(n,!1,null,null,void 0,s);break;case"independent":n.memoizedState=null;break;default:a=s_(n.child),a===null?(l=n.child,n.child=null):(l=a.sibling,a.sibling=null),fu(n,!1,l,a,c,s)}return n.child}function r_(t,n,a){var s=n.pendingProps;return ka(n,n.type,s.value),bn(t,n,s.children,a),n.child}function Ma(t,n,a){if(t!==null&&(n.dependencies=t.dependencies),ts|=n.lanes,(a&n.childLanes)===0)if(t!==null){if(ws(t,n,a,!1),(a&n.childLanes)===0)return null}else return null;if(t!==null&&n.child!==t.child)throw Error(r(153));if(n.child!==null){for(t=n.child,a=ma(t,t.pendingProps),n.child=a,a.return=n;t.sibling!==null;)t=t.sibling,a=a.sibling=ma(t,t.pendingProps),a.return=n;a.sibling=null}return n.child}function Jf(t,n){return(t.lanes&n)!==0?!0:(t=t.dependencies,!!(t!==null&&kl(t)))}function yM(t,n,a){switch(n.tag){case 3:He(n,n.stateNode.containerInfo),ka(n,xn,t.memoizedState.cache),Cs();break;case 27:case 5:dn(n);break;case 4:He(n,n.stateNode.containerInfo);break;case 10:ka(n,n.type,n.memoizedProps.value);break;case 31:if(n.memoizedState!==null)return n.flags|=128,Ef(n),null;break;case 13:var s=n.memoizedState;if(s!==null){if(s.dehydrated!==null)return Za(n),n.flags|=128,null;s=ws(t,n,a,!1);var l=n.child.childLanes;return s||(a&l)!==0?i_(t,n,a):(Za(n),t=Ma(t,n,a),t!==null?t.sibling:null)}Za(n);break;case 19:if(n.flags&128)return Qf(t,n,a);if(l=(t.flags&128)!==0,s=(a&n.childLanes)!==0,s||(ws(t,n,a,!1),s=(a&n.childLanes)!==0),l){if(s)return Qf(t,n,a);n.flags|=128}if(l=n.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),zo(n,In.current),s)break;return null;case 22:return n.lanes=0,Qg(t,n,a,n.pendingProps);case 24:ka(n,xn,t.memoizedState.cache)}return Ma(t,n,a)}function o_(t,n,a){if(t!==null)if(t.memoizedProps!==n.pendingProps)Mn=!0;else{if(!Jf(t,a)&&(n.flags&128)===0)return Mn=!1,yM(t,n,a);Mn=(t.flags&131072)!==0}else Mn=!1,ye&&(n.flags&1048576)!==0&&Bm(n,Co,n.index);switch(n.lanes=0,n.tag){case 16:t:{var s=n.pendingProps;if(t=Os(n.elementType),n.type=t,typeof t=="function")sf(t)?(s=Bs(t,s),n.tag=1,n=e_(null,n,t,s,a)):(n.tag=0,n=qf(null,n,t,s,a));else{if(t!=null){var l=t.$$typeof;if(l===Y){n.tag=11,n=jg(null,n,t,s,a);break t}else if(l===it){n.tag=14,n=Zg(null,n,t,s,a);break t}else if(l===at){n.tag=10,n.type=t,n=r_(null,n,a);break t}}throw n=Gt(t)||t,Error(r(306,n,""))}}return n;case 0:return qf(t,n,n.type,n.pendingProps,a);case 1:return s=n.type,l=Bs(s,n.pendingProps),e_(t,n,s,l,a);case 3:t:{if(He(n,n.stateNode.containerInfo),t===null)throw Error(r(387));s=n.pendingProps;var c=n.memoizedState;l=c.element,vf(t,n),Io(n,s,null,a);var g=n.memoizedState;if(s=g.cache,ka(n,xn,s),s!==c.cache&&hf(n,[xn],a,!0),Po(),s=g.element,c.isDehydrated)if(c={element:s,isDehydrated:!1,cache:g.cache},n.updateQueue.baseState=c,n.memoizedState=c,n.flags&256){n=n_(t,n,s,a);break t}else if(s!==l){l=Mi(Error(r(424)),n),No(l),n=n_(t,n,s,a);break t}else for(t=n.stateNode.containerInfo,t.nodeType===9?t=t.body:t=t.nodeName==="HTML"?t.ownerDocument.body:t,tn=Ai(t.firstChild),Nn=n,ye=!0,Ga=null,Ti=!0,a=Qm(n,null,s,a),n.child=a;a;)a.flags=a.flags&-3|134221824,a=a.sibling;else{if(Cs(),s===l){n=Ma(t,n,a);break t}bn(t,n,s,a)}n=n.child}return n;case 26:return Er(t,n),t===null?(a=U0(n.type,null,n.pendingProps,null))?n.memoizedState=a:ye||(n.stateNode=f0(n.type,n.pendingProps,kt.current,n)):n.memoizedState=U0(n.type,t.memoizedProps,n.pendingProps,t.memoizedState),null;case 27:return dn(n),t===null&&ye&&(s=n.stateNode=C0(n.type,n.pendingProps,kt.current),Nn=n,Ti=!0,l=tn,as(n.type)?(jh=l,tn=Ai(s.firstChild)):tn=l),bn(t,n,n.pendingProps.children,a),Er(t,n),t===null&&(n.flags|=4194304),n.child;case 5:return t===null&&ye&&((l=s=tn)&&(s=gy(s,n.type,n.pendingProps,Ti),s!==null?(n.stateNode=s,Nn=n,tn=Ai(s.firstChild),Ti=!1,l=!0):l=!1),l||Va(n)),dn(n),l=n.type,c=n.pendingProps,g=t!==null?t.memoizedProps:null,s=c.children,Fh(l,c)?s=null:g!==null&&Fh(l,g)&&(n.flags|=32),n.memoizedState!==null&&(l=Af(t,n,fM,null,null,a),Gr._currentValue=l),Er(t,n),bn(t,n,s,a),n.child;case 6:return t===null&&ye&&((t=a=tn)&&(a=_y(a,n.pendingProps,Ti),a!==null?(n.stateNode=a,Nn=n,tn=null,t=!0):t=!1),t||Va(n)),null;case 13:return i_(t,n,a);case 4:return He(n,n.stateNode.containerInfo),s=n.pendingProps,t===null?n.child=Is(n,null,s,a):bn(t,n,s,a),n.child;case 11:return jg(t,n,n.type,n.pendingProps,a);case 7:return s=n.pendingProps,Er(t,n),bn(t,n,s,a),n.child;case 8:return bn(t,n,n.pendingProps.children,a),n.child;case 12:return bn(t,n,n.pendingProps.children,a),n.child;case 10:return r_(t,n,a);case 9:return l=n.type._context,s=n.pendingProps.children,Ds(n),l=On(l),s=s(l),n.flags|=1,bn(t,n,s,a),n.child;case 14:return Zg(t,n,n.type,n.pendingProps,a);case 15:return Kg(t,n,n.type,n.pendingProps,a);case 19:return Qf(t,n,a);case 31:return SM(t,n,a);case 22:return Qg(t,n,a,n.pendingProps);case 24:return Ds(n),s=On(xn),t===null?(l=mf(),l===null&&(l=Qe,c=df(),l.pooledCache=c,c.refCount++,c!==null&&(l.pooledCacheLanes|=a),l=c),n.memoizedState={parent:s,cache:l},_f(n),ka(n,xn,l)):((t.lanes&a)!==0&&(vf(t,n),Io(n,null,null,a),Po()),l=t.memoizedState,c=n.memoizedState,l.parent!==s?(l={parent:s,cache:s},n.memoizedState=l,n.lanes===0&&(n.memoizedState=n.updateQueue.baseState=l),ka(n,xn,s)):(s=c.cache,ka(n,xn,s),s!==l.cache&&hf(n,[xn],a,!0))),bn(t,n,n.pendingProps.children,a),n.child;case 30:return n.stateNode===null&&(n.stateNode={autoName:null,paired:null,clones:null,ref:null}),s=n.pendingProps,s.name!=null&&s.name!=="auto"?n.flags|=t===null?18882560:18874368:ye&&Hl(n),t!==null&&t.memoizedProps.name!==s.name?n.flags|=4194816:Er(t,n),bn(t,n,s.children,a),n.child;case 29:throw n.pendingProps}throw Error(r(156,n.tag))}function ya(t){t.flags|=4}function $f(t,n,a,s,l){var c;if((c=(t.mode&32)!==0)&&(c=a===null?I0(n,s):I0(n,s)&&(s.src!==a.src||s.srcSet!==a.srcSet)),c){if(t.flags|=16777216,(l&335544128)===l)if(t.stateNode.complete)t.flags|=8192;else if(V_())t.flags|=8192;else throw Ps=Yl,gf}else t.flags&=-16777217}function l_(t,n){if(n.type!=="stylesheet"||(n.state.loading&4)!==0)t.flags&=-16777217;else if(t.flags|=16777216,!z0(n))if(V_())t.flags|=8192;else throw Ps=Yl,gf}function hu(t,n){n!==null&&(t.flags|=4),t.flags&16384&&(n=t.tag!==22?er():536870912,t.lanes|=n,Cr|=n)}function Vo(t,n){if(!ye)switch(t.tailMode){case"visible":break;case"collapsed":for(var a=t.tail,s=null;a!==null;)a.alternate!==null&&(s=a),a=a.sibling;s===null?n||t.tail===null?t.tail=null:t.tail.sibling=null:s.sibling=null;break;default:for(n=t.tail,a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?t.tail=null:a.sibling=null}}function en(t){var n=t.alternate!==null&&t.alternate.child===t.child,a=0,s=0;if(n)for(var l=t.child;l!==null;)a|=l.lanes|l.childLanes,s|=l.subtreeFlags&1206910976,s|=l.flags&1206910976,l.return=t,l=l.sibling;else for(l=t.child;l!==null;)a|=l.lanes|l.childLanes,s|=l.subtreeFlags,s|=l.flags,l.return=t,l=l.sibling;return t.subtreeFlags|=s,t.childLanes=a,n}function EM(t,n,a){var s=n.pendingProps;switch(lf(n),n.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return en(n),null;case 1:return en(n),null;case 3:return a=n.stateNode,s=null,t!==null&&(s=t.memoizedState.cache),n.memoizedState.cache!==s&&(n.flags|=2048),va(xn),W(),a.pendingContext&&(a.context=a.pendingContext,a.pendingContext=null),(t===null||t.child===null)&&(gr(n)?ya(n):t===null||t.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,cf())),en(n),null;case 26:var l=n.type,c=n.memoizedState;return t===null?(ya(n),c!==null?(en(n),l_(n,c)):(en(n),$f(n,l,null,s,a))):c?c!==t.memoizedState?(ya(n),en(n),l_(n,c)):(en(n),n.flags&=-16777217):(t=t.memoizedProps,t!==s&&ya(n),en(n),$f(n,l,t,s,a)),null;case 27:if(Ee(n),a=kt.current,l=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==s&&ya(n);else{if(!s){if(n.stateNode===null)throw Error(r(166));return en(n),n.subtreeFlags&=-33554433,null}t=rn.current,gr(n)?Hm(n):(t=C0(l,s,a),n.stateNode=t,ya(n))}return en(n),n.subtreeFlags&=-33554433,null;case 5:if(Ee(n),l=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==s&&ya(n);else{if(!s){if(n.stateNode===null)throw Error(r(166));return en(n),n.subtreeFlags&=-33554433,null}if(c=rn.current,gr(n))Hm(n);else{var g=$o(kt.current);switch(c){case 1:c=g.createElementNS("http://www.w3.org/2000/svg",l);break;case 2:c=g.createElementNS("http://www.w3.org/1998/Math/MathML",l);break;default:switch(l){case"svg":c=g.createElementNS("http://www.w3.org/2000/svg",l);break;case"math":c=g.createElementNS("http://www.w3.org/1998/Math/MathML",l);break;case"script":c=g.createElement("div"),c.innerHTML="<script><\/script>",c=c.removeChild(c.firstChild);break;case"select":c=typeof s.is=="string"?g.createElement("select",{is:s.is}):g.createElement("select"),s.multiple?c.multiple=!0:s.size&&(c.size=s.size);break;default:c=typeof s.is=="string"?g.createElement(l,{is:s.is}):g.createElement(l)}}c[Tn]=n,c[Ln]=s;t:for(g=n.child;g!==null;){if(g.tag===5||g.tag===6)c.appendChild(g.stateNode);else if(g.tag!==4&&g.tag!==27&&g.child!==null){g.child.return=g,g=g.child;continue}if(g===n)break t;for(;g.sibling===null;){if(g.return===null||g.return===n)break t;g=g.return}g.sibling.return=g.return,g=g.sibling}n.stateNode=c;t:switch(Bn(c,l,s),l){case"button":case"input":case"select":case"textarea":s=!!s.autoFocus;break t;case"img":s=!0;break t;default:s=!1}s&&ya(n)}}return en(n),n.subtreeFlags&=-33554433,$f(n,n.type,t===null?null:t.memoizedProps,n.pendingProps,a),null;case 6:if(t&&n.stateNode!=null)t.memoizedProps!==s&&ya(n);else{if(typeof s!="string"&&n.stateNode===null)throw Error(r(166));if(t=kt.current,gr(n)){if(t=n.stateNode,a=n.memoizedProps,s=null,l=Nn,l!==null)switch(l.tag){case 27:case 5:s=l.memoizedProps}t[Tn]=n,t=!!(t.nodeValue===a||s!==null&&s.suppressHydrationWarning===!0||o0(t.nodeValue,a)),t||Va(n,!0)}else t=$o(t).createTextNode(s),t[Tn]=n,n.stateNode=t}return en(n),null;case 31:if(a=n.memoizedState,t===null||t.memoizedState!==null){if(s=gr(n),a!==null){if(t===null){if(!s)throw Error(r(318));if(t=n.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(r(557));t[Tn]=n}else Cs(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;en(n),t=!1}else a=cf(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=a),t=!0;if(!t)return n.flags&256?(li(n),n):(li(n),null);if((n.flags&128)!==0)throw Error(r(558))}return en(n),null;case 13:if(s=n.memoizedState,t===null||t.memoizedState!==null&&t.memoizedState.dehydrated!==null){if(l=gr(n),s!==null&&s.dehydrated!==null){if(t===null){if(!l)throw Error(r(318));if(l=n.memoizedState,l=l!==null?l.dehydrated:null,!l)throw Error(r(317));l[Tn]=n}else Cs(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;en(n),l=!1}else l=cf(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=l),l=!0;if(!l)return n.flags&256?(li(n),n):(li(n),null)}return li(n),(n.flags&128)!==0?(n.lanes=a,n):(a=s!==null,t=t!==null&&t.memoizedState!==null,a&&(s=n.child,l=null,s.alternate!==null&&s.alternate.memoizedState!==null&&s.alternate.memoizedState.cachePool!==null&&(l=s.alternate.memoizedState.cachePool.pool),c=null,s.memoizedState!==null&&s.memoizedState.cachePool!==null&&(c=s.memoizedState.cachePool.pool),c!==l&&(s.flags|=2048)),a!==t&&a&&(n.child.flags|=8192),hu(n,n.updateQueue),en(n),null);case 4:return W(),t===null&&Oh(n.stateNode.containerInfo),n.flags|=67108864,en(n),null;case 10:return va(n.type),en(n),null;case 19:if(Tf(n),s=n.memoizedState,s===null)return en(n),null;if(l=(n.flags&128)!==0,c=s.rendering,c===null)if(l)Vo(s,!1);else{if(gn!==0||t!==null&&(t.flags&128)!==0)for(t=n.child;t!==null;){if(c=Ql(t),c!==null){for(n.flags|=128,Vo(s,!1),t=c.updateQueue,n.updateQueue=t,hu(n,t),n.subtreeFlags=0,t=a,a=n.child;a!==null;)Pm(a,t),a=a.sibling;return zo(n,In.current&1|2),ye&&ga(n,s.treeForkCount),n.child}t=t.sibling}s.tail!==null&&dt()>Tu&&(n.flags|=128,l=!0,Vo(s,!1),n.lanes=4194304)}else{if(!l)if(t=Ql(c),t!==null){if(n.flags|=128,l=!0,t=t.updateQueue,n.updateQueue=t,hu(n,t),Vo(s,!0),s.tail===null&&s.tailMode!=="collapsed"&&s.tailMode!=="visible"&&!c.alternate&&!ye)return en(n),null}else 2*dt()-s.renderingStartTime>Tu&&a!==536870912&&(n.flags|=128,l=!0,Vo(s,!1),n.lanes=4194304);s.isBackwards?(c.sibling=n.child,n.child=c):(t=s.last,t!==null?t.sibling=c:n.child=c,s.last=c)}if(s.tail!==null){t=s.tail;t:{for(a=t;a!==null;){if(a.alternate!==null){a=!1;break t}a=a.sibling}a=!0}return s.rendering=t,s.tail=t.sibling,s.renderingStartTime=dt(),t.sibling=null,c=In.current,c=l?c&1|2:c&1,s.tailMode==="visible"||s.tailMode==="collapsed"||!a||ye?zo(n,c):(a=c,se(Pn,n),se(In,a),Gn===null&&(Gn=n)),ye&&ga(n,s.treeForkCount),t}return en(n),null;case 22:case 23:return li(n),yf(),s=n.memoizedState!==null,t!==null?t.memoizedState!==null!==s&&(n.flags|=8192):s&&(n.flags|=8192),s?(a&536870912)!==0&&(n.flags&128)===0&&(en(n),n.subtreeFlags&6&&(n.flags|=8192)):en(n),a=n.updateQueue,a!==null&&hu(n,a.retryQueue),a=null,t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),s=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(s=n.memoizedState.cachePool.pool),s!==a&&(n.flags|=2048),t!==null&&Ce(Ls),null;case 24:return a=null,t!==null&&(a=t.memoizedState.cache),n.memoizedState.cache!==a&&(n.flags|=2048),va(xn),en(n),null;case 25:return null;case 30:return n.flags|=33554432,en(n),null}throw Error(r(156,n.tag))}function TM(t,n){switch(lf(n),n.tag){case 1:return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 3:return va(xn),W(),t=n.flags,(t&65536)!==0&&(t&128)===0?(n.flags=t&-65537|128,n):null;case 26:case 27:case 5:return Ee(n),null;case 31:if(n.memoizedState!==null){if(li(n),n.alternate===null)throw Error(r(340));Cs()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 13:if(li(n),t=n.memoizedState,t!==null&&t.dehydrated!==null){if(n.alternate===null)throw Error(r(340));Cs()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 19:return Tf(n),t=n.flags,t&65536?(n.flags=t&-65537|128,t=n.memoizedState,t!==null&&(t.rendering=null,t.tail=null),n.flags|=4,n):null;case 4:return W(),null;case 10:return va(n.type),null;case 22:case 23:return li(n),yf(),t!==null&&Ce(Ls),t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 24:return va(xn),null;case 25:return null;default:return null}}function u_(t,n){switch(lf(n),n.tag){case 3:va(xn),W();break;case 26:case 27:case 5:Ee(n);break;case 4:W();break;case 31:n.memoizedState!==null&&li(n);break;case 13:li(n);break;case 19:Tf(n);break;case 10:va(n.type);break;case 22:case 23:li(n),yf(),t!==null&&Ce(Ls);break;case 24:va(xn)}}function ko(t,n){try{var a=n.updateQueue,s=a!==null?a.lastEffect:null;if(s!==null){var l=s.next;a=l;do{if((a.tag&t)===t){s=void 0;var c=a.create,g=a.inst;s=c(),g.destroy=s}a=a.next}while(a!==l)}}catch(R){qe(n,n.return,R)}}function Qa(t,n,a){try{var s=n.updateQueue,l=s!==null?s.lastEffect:null;if(l!==null){var c=l.next;s=c;do{if((s.tag&t)===t){var g=s.inst,R=g.destroy;if(R!==void 0){g.destroy=void 0,l=n;var P=a,K=R;try{K()}catch(ot){qe(l,P,ot)}}}s=s.next}while(s!==c)}}catch(ot){qe(n,n.return,ot)}}function c_(t){var n=t.updateQueue;if(n!==null){var a=t.stateNode;try{$m(n,a)}catch(s){qe(t,t.return,s)}}}function f_(t,n,a){a.props=Bs(t.type,t.memoizedProps),a.state=t.memoizedState;try{a.componentWillUnmount()}catch(s){qe(t,n,s)}}function Yi(t,n){try{var a=t.ref;if(a!==null){switch(t.tag){case 26:case 27:case 5:var s=t.stateNode;break;case 30:var l=t.stateNode,c=da(t.memoizedProps,l);(l.ref===null||l.ref.name!==c)&&(l.ref=v0(c)),s=l.ref;break;case 7:if(t.stateNode===null){var g=new di(t);_(t.child,!1,py,g,void 0,void 0),t.stateNode=g}s=t.stateNode;break;default:s=t.stateNode}typeof a=="function"?t.refCleanup=a(s):a.current=s}}catch(R){qe(t,n,R)}}function zn(t,n){var a=t.ref,s=t.refCleanup;if(a!==null)if(typeof s=="function")try{s()}catch(l){qe(t,n,l)}finally{t.refCleanup=null,t=t.alternate,t!=null&&(t.refCleanup=null)}else if(typeof a=="function")try{a(null)}catch(l){qe(t,n,l)}else a.current=null}function du(t,n){if((t.tag===5||t.tag===27||t.tag===6)&&t.alternate===null&&n!==null)for(var a=0;a<n.length;a++)T0(t.stateNode,n[a])}function h_(t){for(var n=t.return;n!==null&&(eh(n)&&T0(t.stateNode,n.stateNode),!th(n));)n=n.return}function Xo(t){for(var n=t.return;n!==null&&(eh(n)&&my(t.stateNode,n.stateNode),!th(n));)n=n.return}function th(t){return t.tag===5||t.tag===3||t.tag===27}function eh(t){return t&&t.tag===7&&t.stateNode!==null}function nh(t){var n=t.type,a=t.memoizedProps,s=t.stateNode;try{t:switch(n){case"button":case"input":case"select":case"textarea":a.autoFocus&&s.focus();break t;case"img":a.src?s.src=a.src:a.srcSet&&(s.srcset=a.srcSet)}}catch(l){qe(t,t.return,l)}}function ih(t,n,a){try{var s=t.stateNode;KM(s,t.type,a,n),s[Ln]=n}catch(l){qe(t,t.return,l)}}function d_(t){return t.tag===5||t.tag===3||t.tag===26||t.tag===27&&as(t.type)||t.tag===4}function ah(t){t:for(;;){for(;t.sibling===null;){if(t.return===null||d_(t.return))return null;t=t.return}for(t.sibling.return=t.return,t=t.sibling;t.tag!==5&&t.tag!==6&&t.tag!==18;){if(t.tag===27&&as(t.type)||t.flags&2||t.child===null||t.tag===4)continue t;t.child.return=t,t=t.child}if(!(t.flags&2))return t.stateNode}}function sh(t,n,a,s){var l=t.tag;if(l===5||l===6)l=t.stateNode,n?(a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a).insertBefore(l,n):(n=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,n.appendChild(l),a=a._reactRootContainer,a!=null||n.onclick!==null||(n.onclick=Xi)),du(t,s),ue=!0;else if(l!==4&&(l===27&&(du(t,s),s=null,as(t.type)&&(a=t.stateNode,n=null)),t=t.child,t!==null))for(sh(t,n,a,s),t=t.sibling;t!==null;)sh(t,n,a,s),t=t.sibling}function pu(t,n,a,s){var l=t.tag;if(l===5||l===6)l=t.stateNode,n?a.insertBefore(l,n):a.appendChild(l),du(t,s),ue=!0;else if(l!==4&&(l===27&&(du(t,s),s=null,as(t.type)&&(a=t.stateNode)),t=t.child,t!==null))for(pu(t,n,a,s),t=t.sibling;t!==null;)pu(t,n,a,s),t=t.sibling}function p_(t){var n=t.stateNode,a=t.memoizedProps;try{for(var s=t.type,l=n.attributes;l.length;)n.removeAttributeNode(l[0]);Bn(n,s,a),n[Tn]=t,n[Ln]=a}catch(c){qe(t,t.return,c)}}var mu=!1,ui=null;function m_(t){(t.tag===30||(t.subtreeFlags&33554432)!==0)&&(mu=!0)}var ji=null;function g_(){var t=ji;return ji=null,t}var Jn=0;function Tr(t,n,a,s,l){return Jn=0,__(t.child,n,a,s,l)}function __(t,n,a,s,l){for(var c=!1;t!==null;){if(t.tag===5){var g=t.stateNode;if(s!==null){var R=Vh(g);s.push(R),R.view&&(c=!0)}else c||Vh(g).view&&(c=!0);mu=!0,g0(g,Jn===0?n:n+"_"+Jn,a),Jn++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&l||__(t.child,n,a,s,l)&&(c=!0));t=t.sibling}return c}function Zi(t,n){for(;t!==null;)t.tag===5?_0(t.stateNode,t.memoizedProps):(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&n||Zi(t.child,n)),t=t.sibling}function gu(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if((t.tag!==22||t.memoizedState===null)&&(gu(t),t.tag===30&&(t.flags&18874368)!==0&&t.stateNode.paired)){var n=t.memoizedProps;if(n.name==null||n.name==="auto")throw Error(r(544));var a=n.name;n=pa(n.default,n.share),n!=="none"&&(Tr(t,a,n,null,!1)||Zi(t.child,!1))}t=t.sibling}}function rh(t,n){if(t.tag===30){var a=t.stateNode,s=t.memoizedProps,l=da(s,a),c=pa(s.default,a.paired?s.share:s.enter);c!=="none"?Tr(t,l,c,null,!1)?(gu(t),a.paired||n||Ur(t,s.onEnter)):Zi(t.child,!1):gu(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)rh(t,n),t=t.sibling;else gu(t)}function oh(t){if(ui!==null&&ui.size!==0){var n=ui;if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var a=t.memoizedProps,s=a.name;if(s!=null&&s!=="auto"){var l=n.get(s);if(l!==void 0){var c=pa(a.default,a.share);if(c!=="none"&&(Tr(t,s,c,null,!1)?(c=t.stateNode,l.paired=c,c.paired=l,Ur(t,a.onShare)):Zi(t.child,!1)),n.delete(s),n.size===0)break}}}oh(t)}t=t.sibling}}}function lh(t){if(t.tag===30){var n=t.memoizedProps,a=da(n,t.stateNode),s=ui!==null?ui.get(a):void 0,l=pa(n.default,s!==void 0?n.share:n.exit);l!=="none"&&(Tr(t,a,l,null,!1)?s!==void 0?(l=t.stateNode,s.paired=l,l.paired=s,ui.delete(a),Ur(t,n.onShare)):Ur(t,n.onExit):Zi(t.child,!1)),ui!==null&&oh(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)lh(t),t=t.sibling;else ui!==null&&oh(t)}function v_(t){for(t=t.child;t!==null;){if(t.tag===30){var n=t.memoizedProps,a=da(n,t.stateNode);n=pa(n.default,n.update),t.flags&=-5,n!=="none"&&Tr(t,a,n,t.memoizedState=[],!1)}else(t.subtreeFlags&33554432)!==0&&v_(t);t=t.sibling}}function uh(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var n=t.stateNode;n.paired!==null&&(n.paired=null,Zi(t.child,!1))}uh(t)}t=t.sibling}}function _u(t){if(t.tag===30)t.stateNode.paired=null,Zi(t.child,!1),uh(t);else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)_u(t),t=t.sibling;else uh(t)}function x_(t){for(t=t.child;t!==null;)t.tag===30?Zi(t.child,!1):(t.subtreeFlags&33554432)!==0&&x_(t),t=t.sibling}function ch(t,n,a,s,l,c,g){for(var R=!1;n!==null;){if(n.tag===5){var P=n.stateNode;if(c!==null&&Jn<c.length){var K=c[Jn],ot=Vh(P);(K.view||ot.view)&&(R=!0);var vt;if(vt=(t.flags&4)===0)if(ot.clip)vt=!0;else{vt=K.rect;var j=ot.rect;vt=vt.y!==j.y||vt.x!==j.x||vt.height!==j.height||vt.width!==j.width}vt&&(t.flags|=4),ot.abs?ot=!K.abs:(K=K.rect,ot=ot.rect,ot=K.height!==ot.height||K.width!==ot.width),ot&&(t.flags|=32)}else t.flags|=32;(t.flags&4)!==0&&g0(P,Jn===0?a:a+"_"+Jn,l),R&&(t.flags&4)!==0||(ji===null&&(ji=[]),ji.push(P,Jn===0?s:s+"_"+Jn,n.memoizedProps)),Jn++}else(n.tag!==22||n.memoizedState===null)&&(n.tag===30&&g?t.flags|=n.flags&32:ch(t,n.child,a,s,l,c,g)&&(R=!0));n=n.sibling}return R}function S_(t,n){for(t=t.child;t!==null;){if(t.tag===30){var a=t.memoizedProps,s=t.stateNode,l=da(a,s),c=pa(a.default,a.update),g;g=t.memoizedState,t.memoizedState=null,s=t;var R=t.child;Jn=0,l=ch(s,R,l,l,c,g,!1),(t.flags&4)!==0&&l&&Ur(t,a.onUpdate)}else(t.subtreeFlags&33554432)!==0&&S_(t);t=t.sibling}}var wn=!1,Ge=!1,Ki=!1,fh=!1,M_=typeof WeakSet=="function"?WeakSet:Set,Dn=null,Qi=!1,qo=!1,vu=!1,hh=!1;function bM(t,n,a){if(t=t.containerInfo,zh=Vr,t=bm(t),Qc(t)){if("selectionStart"in t)var s={start:t.selectionStart,end:t.selectionEnd};else t:{s=(s=t.ownerDocument)&&s.defaultView||window;var l=s.getSelection&&s.getSelection();if(l&&l.rangeCount!==0){s=l.anchorNode;var c=l.anchorOffset,g=l.focusNode;l=l.focusOffset;try{s.nodeType,g.nodeType}catch{s=null;break t}var R=0,P=-1,K=-1,ot=0,vt=0,j=t,rt=null;e:for(;;){for(var Ht;j!==s||c!==0&&j.nodeType!==3||(P=R+c),j!==g||l!==0&&j.nodeType!==3||(K=R+l),j.nodeType===3&&(R+=j.nodeValue.length),(Ht=j.firstChild)!==null;)rt=j,j=Ht;for(;;){if(j===t)break e;if(rt===s&&++ot===c&&(P=R),rt===g&&++vt===l&&(K=R),(Ht=j.nextSibling)!==null)break;j=rt,rt=j.parentNode}j=Ht}s=P===-1||K===-1?null:{start:P,end:K}}else s=null}s=s||{start:0,end:0}}else s=null;for(Bh={focusedElem:t,selectionRange:s},Vr=!1,a=(a&335544064)===a,Dn=n,n=a?9270:1024;Dn!==null;){if(t=Dn,a&&(s=t.deletions,s!==null))for(c=0;c<s.length;c++)a&&lh(s[c]);if(t.alternate===null&&(t.flags&2)!==0)a&&m_(t),xu(a);else{if(t.tag===22){if(s=t.alternate,t.memoizedState!==null){s!==null&&s.memoizedState===null&&a&&lh(s),xu(a);continue}else if(s!==null&&s.memoizedState!==null){a&&m_(t),xu(a);continue}}s=t.child,(t.subtreeFlags&n)!==0&&s!==null?(s.return=t,Dn=s):(a&&v_(t),xu(a))}}ui=null}function xu(t){for(;Dn!==null;){var n=Dn,a=t,s=n.alternate,l=n.flags;switch(n.tag){case 0:case 11:case 15:break;case 1:if((l&1024)!==0&&s!==null){a=void 0,l=s.memoizedProps,s=s.memoizedState;var c=n.stateNode;try{var g=Bs(n.type,l);a=c.getSnapshotBeforeUpdate(g,s),c.__reactInternalSnapshotBeforeUpdate=a}catch(R){qe(n,n.return,R)}}break;case 3:if((l&1024)!==0){if(s=n.stateNode.containerInfo,a=s.nodeType,a===9)qh(s);else if(a===1)switch(s.nodeName){case"HEAD":case"HTML":case"BODY":qh(s);break;default:s.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:a&&s!==null&&(a=da(s.memoizedProps,s.stateNode),l=n.memoizedProps,l=pa(l.default,l.update),l!=="none"&&Tr(s,a,l,s.memoizedState=[],!0));break;default:if((l&1024)!==0)throw Error(r(163))}if(s=n.sibling,s!==null){s.return=n.return,Dn=s;break}Dn=n.return}}function y_(t,n,a){var s=a.flags;switch(a.tag){case 0:case 11:case 15:Ji(t,a),s&4&&ko(5,a);break;case 1:if(Ji(t,a),s&4)if(t=a.stateNode,n===null)try{t.componentDidMount()}catch(g){qe(a,a.return,g)}else{var l=Bs(a.type,n.memoizedProps);n=n.memoizedState;try{t.componentDidUpdate(l,n,t.__reactInternalSnapshotBeforeUpdate)}catch(g){qe(a,a.return,g)}}s&64&&c_(a),s&512&&Yi(a,a.return);break;case 3:if(Ji(t,a),s&64&&(t=a.updateQueue,t!==null)){if(n=null,a.child!==null)switch(a.child.tag){case 27:case 5:n=a.child.stateNode;break;case 1:n=a.child.stateNode}try{$m(t,n)}catch(g){qe(a,a.return,g)}}break;case 27:n===null&&s&4&&p_(a);case 26:case 5:Ji(t,a),n===null&&s&4&&nh(a),s&512&&Yi(a,a.return);break;case 12:Ji(t,a);break;case 31:Ji(t,a),s&4&&A_(t,a);break;case 13:Ji(t,a),s&4&&R_(t,a),s&64&&(t=a.memoizedState,t!==null&&(t=t.dehydrated,t!==null&&(a=zM.bind(null,a),vy(t,a))));break;case 22:if(s=a.memoizedState!==null||wn,!s){var c=n!==null&&n.memoizedState!==null||Ge;n=wn,l=Ge,wn=s,(Ge=c)&&!l?(s=2,(a.subtreeFlags&8772)!==0&&(s|=1),Ii(t,a,s)):Ji(t,a),wn=n,Ge=l}break;case 30:Ji(t,a),s&512&&Yi(a,a.return);break;case 7:s&512&&Yi(a,a.return);default:Ji(t,a)}}function dh(t,n){for(t=t.child;t!==null;)E_(t,n),t=t.sibling}function E_(t,n){switch(t.tag){case 5:case 26:try{var a=t.stateNode;if(n){var s=a.style;typeof s.setProperty=="function"?s.setProperty("display","none","important"):s.display="none"}else{var l=t.stateNode,c=t.memoizedProps.style,g=c!=null&&c.hasOwnProperty("display")?c.display:null;l.style.display=g==null||typeof g=="boolean"?"":(""+g).trim()}}catch(P){qe(t,t.return,P)}ph(t,n);break;case 6:try{t.stateNode.nodeValue=n?"":t.memoizedProps,ue=!0}catch(P){qe(t,t.return,P)}break;case 18:try{var R=t.stateNode;n?m0(R,!0):m0(t.stateNode,!1)}catch(P){qe(t,t.return,P)}break;case 22:case 23:t.memoizedState===null&&dh(t,n);break;default:dh(t,n)}}function ph(t,n){if(t.subtreeFlags&67108864)for(t=t.child;t!==null;){t:{var a=t,s=n;switch(a.tag){case 4:E_(a,s);break t;case 22:a.memoizedState===null&&ph(a,s);break t;default:ph(a,s)}}t=t.sibling}}function T_(t){var n=t.alternate;n!==null&&(t.alternate=null,T_(n)),t.child=null,t.deletions=null,t.sibling=null,t.tag===5&&(n=t.stateNode,n!==null&&Dt(n)),t.stateNode=null,t.return=null,t.dependencies=null,t.memoizedProps=null,t.memoizedState=null,t.pendingProps=null,t.stateNode=null,t.updateQueue=null}var an=null,$n=!1;function Oi(t,n,a){for(a=a.child;a!==null;)b_(t,n,a),a=a.sibling}function b_(t,n,a){if(ae&&typeof ae.onCommitFiberUnmount=="function")try{ae.onCommitFiberUnmount(Jt,a)}catch{}switch(a.tag){case 26:Ge||zn(a,n),Oi(t,n,a),a.memoizedState?a.memoizedState.count--:a.stateNode&&!Ge&&(a=a.stateNode,a.parentNode.removeChild(a));break;case 27:Ge||zn(a,n),Xo(a);var s=an,l=$n;as(a.type)&&(an=a.stateNode,$n=!1),Oi(t,n,a),N0(a.stateNode,a.type,a.memoizedProps),an=s,$n=l;break;case 5:Ge||zn(a,n),Xo(a);case 6:if(a.tag===6&&Xo(a),s=an,l=$n,an=null,Oi(t,n,a),an=s,$n=l,an!==null)if($n)try{(an.nodeType===9?an.body:an.nodeName==="HTML"?an.ownerDocument.body:an).removeChild(a.stateNode),ue=!0}catch(c){qe(a,n,c)}else try{an.removeChild(a.stateNode),ue=!0}catch(c){qe(a,n,c)}break;case 18:an!==null&&($n?(t=an,p0(t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,a.stateNode),kr(t)):p0(an,a.stateNode));break;case 4:s=an,l=$n,an=a.stateNode.containerInfo,$n=!0,Oi(t,n,a),an=s,$n=l;break;case 0:case 11:case 14:case 15:Qa(2,a,n),Ge||Qa(4,a,n),Oi(t,n,a);break;case 1:Ge||(zn(a,n),s=a.stateNode,typeof s.componentWillUnmount=="function"&&f_(a,n,s)),Oi(t,n,a);break;case 21:Oi(t,n,a);break;case 22:Ge=(s=Ge)||a.memoizedState!==null,Oi(t,n,a),Ge=s;break;case 30:zn(a,n),Oi(t,n,a);break;case 7:Ge||zn(a,n),Oi(t,n,a);break;default:Oi(t,n,a)}}function A_(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null))){t=t.dehydrated;try{kr(t)}catch(a){qe(n,n.return,a)}}}function R_(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null&&(t=t.dehydrated,t!==null))))try{kr(t)}catch(a){qe(n,n.return,a)}}function AM(t){switch(t.tag){case 31:case 13:case 19:var n=t.stateNode;return n===null&&(n=t.stateNode=new M_),n;case 22:return t=t.stateNode,n=t._retryCache,n===null&&(n=t._retryCache=new M_),n;default:throw Error(r(435,t.tag))}}function Su(t,n){var a=AM(t);n.forEach(function(s){if(!a.has(s)){a.add(s);var l=BM.bind(null,t,s);s.then(l,l)}})}function Wn(t,n,a){var s=n.deletions;if(s!==null)for(var l=0;l<s.length;l++){var c=s[l],g=t,R=n,P=R;t:for(;P!==null;){switch(P.tag){case 27:if(as(P.type)){an=P.stateNode,$n=!1;break t}break;case 5:an=P.stateNode,$n=!1;break t;case 3:case 4:an=P.stateNode.containerInfo,$n=!0;break t}P=P.return}if(an===null)throw Error(r(160));b_(g,R,c),an=null,$n=!1,g=c.alternate,g!==null&&(g.return=null),c.return=null}if(n.subtreeFlags&13886)for(n=n.child;n!==null;)C_(n,t,a),n=n.sibling}var Pi=null;function C_(t,n,a){var s=t.alternate,l=t.flags;switch(t.tag){case 0:case 11:case 14:case 15:if(l&4&&(s=t.updateQueue,s=s!==null?s.events:null,s!==null))for(var c=0;c<s.length;c++){var g=s[c];g.ref.impl=g.nextImpl}Wn(n,t,a),Yn(t),l&4&&(Qa(3,t,t.return),ko(3,t),Qa(5,t,t.return));break;case 1:Wn(n,t,a),Yn(t),l&512&&(Ge||s===null||zn(s,s.return)),l&64&&wn&&(t=t.updateQueue,t!==null&&(n=t.callbacks,n!==null&&(a=t.shared.hiddenCallbacks,t.shared.hiddenCallbacks=a===null?n:a.concat(n))));break;case 26:if(c=Pi,Wn(n,t,a),Yn(t),l&512&&(Ge||s===null||zn(s,s.return)),l&4)if(l=s!==null?s.memoizedState:null,a=t.memoizedState,s===null)if(a===null)if(t.stateNode===null)if(wn)t.stateNode=f0(t.type,t.memoizedProps,n.containerInfo,t);else{t:{n=t.type,a=t.memoizedProps,l=c.ownerDocument||c;e:switch(n){case"title":s=l.getElementsByTagName("title")[0],(!s||s[wt]||s[Tn]||s.namespaceURI==="http://www.w3.org/2000/svg"||s.hasAttribute("itemprop"))&&(s=l.createElement(n),l.head.insertBefore(s,l.querySelector("head > title"))),Bn(s,n,a),s[Tn]=t,zt(s),n=s;break t;case"link":if(c=P0("link","href",l).get(n+(a.href||""))){for(g=0;g<c.length;g++)if(s=c[g],s.getAttribute("href")===(a.href==null||a.href===""?null:a.href)&&s.getAttribute("rel")===(a.rel==null?null:a.rel)&&s.getAttribute("title")===(a.title==null?null:a.title)&&s.getAttribute("crossorigin")===(a.crossOrigin==null?null:a.crossOrigin)){c.splice(g,1);break e}}s=l.createElement(n),Bn(s,n,a),l.head.appendChild(s);break;case"meta":if(c=P0("meta","content",l).get(n+(a.content||""))){for(g=0;g<c.length;g++)if(s=c[g],s.getAttribute("content")===(a.content==null?null:""+a.content)&&s.getAttribute("name")===(a.name==null?null:a.name)&&s.getAttribute("property")===(a.property==null?null:a.property)&&s.getAttribute("http-equiv")===(a.httpEquiv==null?null:a.httpEquiv)&&s.getAttribute("charset")===(a.charSet==null?null:a.charSet)){c.splice(g,1);break e}}s=l.createElement(n),Bn(s,n,a),l.head.appendChild(s);break;default:throw Error(r(468,n))}s[Tn]=t,zt(s),n=s}t.stateNode=n}else wn||Jh(c,t.type,t.stateNode);else t.stateNode=O0(c,a,t.memoizedProps);else l!==a?(l===null?(n=s.stateNode,n===null||Ge||n.parentNode.removeChild(n)):l.count--,a===null?wn||Jh(c,t.type,t.stateNode):O0(c,a,t.memoizedProps)):a===null&&t.stateNode!==null&&ih(t,t.memoizedProps,s.memoizedProps);break;case 27:Wn(n,t,a),Yn(t),l&512&&(Ge||s===null||zn(s,s.return)),s!==null&&l&4&&ih(t,t.memoizedProps,s.memoizedProps);break;case 5:if(c=Ki,Ki=!1,Wn(n,t,a),Ki=c,Yn(t),l&512&&(Ge||s===null||zn(s,s.return)),t.flags&32){n=t.stateNode;try{rr(n,""),ue=!0}catch(ot){qe(t,t.return,ot)}}l&4&&t.stateNode!=null&&(n=t.memoizedProps,ih(t,n,s!==null?s.memoizedProps:n)),l&1024&&(fh=!0);break;case 6:if(Wn(n,t,a),Yn(t),l&4){if(t.stateNode===null)throw Error(r(162));n=t.memoizedProps,a=t.stateNode;try{a.nodeValue=n,ue=!0}catch(ot){qe(t,t.return,ot)}}break;case 3:if(ue=!1,Pu=null,c=Pi,Pi=tl(n.containerInfo),Wn(n,t,a),Pi=c,Yn(t),l&4&&s!==null&&s.memoizedState.isDehydrated)try{kr(n.containerInfo)}catch(ot){qe(t,t.return,ot)}fh&&(fh=!1,N_(t)),ue=!1;break;case 4:l=Ki,Ki=wn,s=Es(),c=Pi,Pi=tl(t.stateNode.containerInfo),Wn(n,t,a),Yn(t),Pi=c,ue&&qo&&(vu=!0),ue=s,Ki=l;break;case 12:Wn(n,t,a),Yn(t);break;case 31:Wn(n,t,a),Yn(t),l&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Su(t,n)));break;case 13:Wn(n,t,a),Yn(t),t.child.flags&8192&&t.memoizedState!==null!=(s!==null&&s.memoizedState!==null)&&(Eu=dt()),l&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Su(t,n)));break;case 22:c=t.memoizedState!==null,g=s!==null&&s.memoizedState!==null;var R=wn,P=Ge,K=Ki;wn=R||c,Ki=K||c,Ge=P||g,Wn(n,t,a),Ge=P,Ki=K,wn=R,Yn(t),l&8192&&(n=t.stateNode,n._visibility=c?n._visibility&-2:n._visibility|1,!c||s===null||g||wn||Ge||(n=g||Ge,a=wn,s=Ge,wn=c||wn,Ge=n,Ja(t,2),wn=a,Ge=s),!c&&Ki||dh(t,c)),l&4&&(n=t.updateQueue,n!==null&&(a=n.retryQueue,a!==null&&(n.retryQueue=null,Su(t,a))));break;case 19:Wn(n,t,a),Yn(t),l&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Su(t,n)));break;case 30:l&512&&(Ge||s===null||zn(s,s.return)),l=Es(),c=qo,g=(a&335544064)===a,R=t.memoizedProps,qo=g&&pa(R.default,R.update)!=="none",Wn(n,t,a),Yn(t),g&&s!==null&&ue&&(t.flags|=4),qo=c,ue=l;break;case 21:break;case 7:l&512&&(Ge||s===null||zn(s,s.return)),s&&s.stateNode!==null&&(s.stateNode._fragmentFiber=t);default:Wn(n,t,a),Yn(t)}}function Yn(t){var n=t.flags;if(n&2){try{for(var a,s=t.return;s!==null;){if(d_(s)){a=s;break}s=s.return}s=null;for(var l=t.return;l!==null;){if(eh(l)){var c=l.stateNode;s===null?s=[c]:s.push(c)}if(th(l))break;l=l.return}var g=s;if(a==null)throw Error(r(160));switch(a.tag){case 27:var R=a.stateNode,P=ah(t);pu(t,P,R,g);break;case 5:var K=a.stateNode;a.flags&32&&(rr(K,""),a.flags&=-33);var ot=ah(t);pu(t,ot,K,g);break;case 3:case 4:var vt=a.stateNode.containerInfo,j=ah(t);sh(t,j,vt,g);break;default:throw Error(r(161))}}catch(rt){qe(t,t.return,rt)}t.flags&=-3}n&4096&&(t.flags&=-4097)}function N_(t){if(t.subtreeFlags&1024)for(t=t.child;t!==null;){var n=t;N_(n),n.tag===5&&n.flags&1024&&(n=n.stateNode,Vr=!0,n.reset(),Vr=!1),t=t.sibling}}function br(t,n){if(n.subtreeFlags&9270)for(n=n.child;n!==null;)w_(n,t),n=n.sibling;else S_(n)}function w_(t,n){var a=t.alternate;if(a===null)rh(t,!1);else switch(t.tag){case 3:if(hh=Qi=!1,g_(),br(n,t),!Qi&&!vu){if(t=ji,t!==null)for(var s=0;s<t.length;s+=3){a=t[s];var l=t[s+1];_0(a,t[s+2]),a=a.ownerDocument.documentElement,a!==null&&a.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+l+")"})}t=n.containerInfo,t=t.nodeType===9?t.documentElement:t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName===""&&(t.style.viewTransitionName="none",t.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),t.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),hh=!0}ji=null;break;case 5:br(n,t);break;case 4:s=Qi,Qi=!1,br(n,t),Qi&&(vu=!0),Qi=s;break;case 22:t.memoizedState===null&&(a.memoizedState!==null?rh(t,!1):br(n,t));break;case 30:s=Qi,l=g_(),Qi=!1,br(n,t),Qi&&(t.flags|=4);var c=t.memoizedProps,g=t.stateNode;n=da(c,g),g=da(a.memoizedProps,g);var R=pa(c.default,c.update);R==="none"?n=!1:(c=a.memoizedState,a.memoizedState=null,a=t.child,Jn=0,n=ch(t,a,n,g,R,c,!0),Jn!==(c===null?0:c.length)&&(t.flags|=32)),(t.flags&4)!==0&&n?(Ur(t,t.memoizedProps.onUpdate),ji=l):l!==null&&(l.push.apply(l,ji),ji=l),Qi=(t.flags&32)!==0?!0:s;break;default:br(n,t)}}function Ji(t,n){if(n.subtreeFlags&8772)for(n=n.child;n!==null;)y_(t,n.alternate,n),n=n.sibling}function Ja(t,n){for(t=t.child;t!==null;){var a=t,s=n;switch(a.tag){case 0:case 11:case 14:case 15:Qa(4,a,a.return),Ja(a,s);break;case 1:zn(a,a.return);var l=a.stateNode;typeof l.componentWillUnmount=="function"&&f_(a,a.return,l),Ja(a,s);break;case 27:(s&2)!==0&&N0(a.stateNode,a.type,a.memoizedProps);case 5:zn(a,a.return),a.tag!==5&&a.tag!==27||Xo(a),Ja(a,s);break;case 6:Xo(a);break;case 26:zn(a,a.return),l=a.stateNode,a.memoizedState!==null||l===null||Ge||l.parentNode.removeChild(l),Ja(a,s);break;case 22:a.memoizedState===null&&Ja(a,s);break;case 30:zn(a,a.return),Ja(a,s);break;case 7:zn(a,a.return);default:Ja(a,s)}t=t.sibling}}function Ii(t,n,a){for(a=(n.subtreeFlags&8772)!==0?a:a&-2,n=n.child;n!==null;){var s=n.alternate,l=t,c=n,g=c.flags,R=(a&1)!==0;switch(c.tag){case 0:case 11:case 15:Ii(l,c,a),ko(4,c);break;case 1:if(Ii(l,c,a),s=c,l=s.stateNode,typeof l.componentDidMount=="function")try{l.componentDidMount()}catch(ot){qe(s,s.return,ot)}if(s=c,l=s.updateQueue,l!==null){var P=s.stateNode;try{var K=l.shared.hiddenCallbacks;if(K!==null)for(l.shared.hiddenCallbacks=null,l=0;l<K.length;l++)Jm(K[l],P)}catch(ot){qe(s,s.return,ot)}}R&&g&64&&c_(c),Yi(c,c.return);break;case 27:(a&2)!==0&&p_(c);case 5:c.tag!==5&&c.tag!==27||h_(c),Ii(l,c,a),R&&s===null&&g&4&&nh(c),Yi(c,c.return);break;case 6:h_(c);break;case 26:P=c.stateNode,c.memoizedState!==null||P===null||wn||Jh(tl(P.ownerDocument),c.type,P),Ii(l,c,a),R&&s===null&&g&4&&nh(c),Yi(c,c.return);break;case 12:Ii(l,c,a);break;case 31:Ii(l,c,a),R&&g&4&&A_(l,c);break;case 13:Ii(l,c,a),R&&g&4&&R_(l,c);break;case 22:c.memoizedState===null&&Ii(l,c,a),Yi(c,c.return);break;case 30:Ii(l,c,a),Yi(c,c.return);break;case 7:Yi(c,c.return);default:Ii(l,c,a)}n=n.sibling}}function mh(t,n){var a=null;t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),t=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(t=n.memoizedState.cachePool.pool),t!==a&&(t!=null&&t.refCount++,a!=null&&wo(a))}function gh(t,n){t=null,n.alternate!==null&&(t=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==t&&(n.refCount++,t!=null&&wo(t))}function bi(t,n,a,s){var l=(a&335544064)===a;if(n.subtreeFlags&(l?10262:10256))for(n=n.child;n!==null;)D_(t,n,a,s),n=n.sibling;else l&&x_(n)}function D_(t,n,a,s){var l=(a&335544064)===a;l&&n.alternate===null&&n.return!==null&&n.return.alternate!==null&&_u(n);var c=n.flags;switch(n.tag){case 0:case 11:case 15:bi(t,n,a,s),c&2048&&ko(9,n);break;case 1:bi(t,n,a,s);break;case 3:bi(t,n,a,s),l&&hh&&(t=t.containerInfo,t=t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,t.style.viewTransitionName==="root"&&(t.style.viewTransitionName=""),t=t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName==="none"&&(t.style.viewTransitionName="")),c&2048&&(c=null,n.alternate!==null&&(c=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==c&&(n.refCount++,c!=null&&wo(c)));break;case 12:if(c&2048){bi(t,n,a,s),c=n.stateNode;try{var g=n.memoizedProps,R=g.id,P=g.onPostCommit;typeof P=="function"&&P(R,n.alternate===null?"mount":"update",c.passiveEffectDuration,-0)}catch(K){qe(n,n.return,K)}}else bi(t,n,a,s);break;case 31:bi(t,n,a,s);break;case 13:bi(t,n,a,s);break;case 23:break;case 22:g=n.stateNode,R=n.alternate,n.memoizedState!==null?(l&&R!==null&&R.memoizedState===null&&_u(R),g._visibility&2?bi(t,n,a,s):Wo(t,n)):(l&&R!==null&&R.memoizedState!==null&&_u(n),g._visibility&2?bi(t,n,a,s):(g._visibility|=2,Ar(t,n,a,s,(n.subtreeFlags&10256)!==0||!1))),c&2048&&mh(R,n);break;case 24:bi(t,n,a,s),c&2048&&gh(n.alternate,n);break;case 30:l&&(c=n.alternate,c!==null&&(Zi(c.child,!0),Zi(n.child,!0))),bi(t,n,a,s);break;default:bi(t,n,a,s)}}function Ar(t,n,a,s,l){for(l=l&&((n.subtreeFlags&10256)!==0||!1),n=n.child;n!==null;){var c=t,g=n,R=a,P=s,K=g.flags;switch(g.tag){case 0:case 11:case 15:Ar(c,g,R,P,l),ko(8,g);break;case 23:break;case 22:var ot=g.stateNode;g.memoizedState!==null?ot._visibility&2?Ar(c,g,R,P,l):Wo(c,g):(ot._visibility|=2,Ar(c,g,R,P,l)),l&&K&2048&&mh(g.alternate,g);break;case 24:Ar(c,g,R,P,l),l&&K&2048&&gh(g.alternate,g);break;default:Ar(c,g,R,P,l)}n=n.sibling}}function Wo(t,n){if(n.subtreeFlags&10256)for(n=n.child;n!==null;){var a=t,s=n,l=s.flags;switch(s.tag){case 22:Wo(a,s),l&2048&&mh(s.alternate,s);break;case 24:Wo(a,s),l&2048&&gh(s.alternate,s);break;default:Wo(a,s)}n=n.sibling}}var Fs=8192;function Hs(t,n,a){if(t.subtreeFlags&Fs)for(t=t.child;t!==null;)U_(t,n,a),t=t.sibling}function U_(t,n,a){switch(t.tag){case 26:Hs(t,n,a),t.flags&Fs&&(t.memoizedState!==null?Uy(a,Pi,t.memoizedState,t.memoizedProps):(t=t.stateNode,(n&335544128)===n&&F0(a,t)));break;case 5:Hs(t,n,a),t.flags&Fs&&(t=t.stateNode,(n&335544128)===n&&F0(a,t));break;case 3:case 4:var s=Pi;Pi=tl(t.stateNode.containerInfo),Hs(t,n,a),Pi=s;break;case 22:t.memoizedState===null&&(s=t.alternate,s!==null&&s.memoizedState!==null?(s=Fs,Fs=16777216,Hs(t,n,a),Fs=s):Hs(t,n,a));break;case 30:if((t.flags&Fs)!==0&&(s=t.memoizedProps.name,s!=null&&s!=="auto")){var l=t.stateNode;l.paired=null,ui===null&&(ui=new Map),ui.set(s,l)}Hs(t,n,a);break;default:Hs(t,n,a)}}function L_(t){var n=t.alternate;if(n!==null&&(t=n.child,t!==null)){n.child=null;do n=t.sibling,t.sibling=null,t=n;while(t!==null)}}function Yo(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var s=n[a];Dn=s,P_(s,t)}L_(t)}if(t.subtreeFlags&10256)for(t=t.child;t!==null;)O_(t),t=t.sibling}function O_(t){switch(t.tag){case 0:case 11:case 15:Yo(t),t.flags&2048&&Qa(9,t,t.return);break;case 3:Yo(t);break;case 12:Yo(t);break;case 22:var n=t.stateNode;t.memoizedState!==null&&n._visibility&2&&(t.return===null||t.return.tag!==13)?(n._visibility&=-3,Mu(t)):Yo(t);break;default:Yo(t)}}function Mu(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var s=n[a];Dn=s,P_(s,t)}L_(t)}for(t=t.child;t!==null;){switch(n=t,n.tag){case 0:case 11:case 15:Qa(8,n,n.return),Mu(n);break;case 22:a=n.stateNode,a._visibility&2&&(a._visibility&=-3,Mu(n));break;default:Mu(n)}t=t.sibling}}function P_(t,n){for(;Dn!==null;){var a=Dn;switch(a.tag){case 0:case 11:case 15:Qa(8,a,n);break;case 23:case 22:if(a.memoizedState!==null&&a.memoizedState.cachePool!==null){var s=a.memoizedState.cachePool.pool;s!=null&&s.refCount++}break;case 24:wo(a.memoizedState.cache)}if(s=a.child,s!==null)s.return=a,Dn=s;else t:for(a=t;Dn!==null;){s=Dn;var l=s.sibling,c=s.return;if(T_(s),s===a){Dn=null;break t}if(l!==null){l.return=c,Dn=l;break t}Dn=c}}}var RM={getCacheForType:function(t){var n=On(xn),a=n.data.get(t);return a===void 0&&(a=t(),n.data.set(t,a)),a},cacheSignal:function(){return On(xn).controller.signal}},CM=typeof WeakMap=="function"?WeakMap:Map,Be=0,Qe=null,Te=null,Ae=0,Xe=0,ci=null,$a=!1,Rr=!1,_h=!1,Ea=0,gn=0,ts=0,Gs=0,yu=0,fi=0,Cr=0,jo=null,ti=null,vh=!1,Eu=0,I_=0,Tu=1/0,bu=null,es=null,cn=0,zi=null,Vs=null,$i=0,xh=0,Sh=null,z_=null,Nr=null,wr=null,Dr=null,Zo=0,Au=null;function hi(){return(Be&2)!==0&&Ae!==0?Ae&-Ae:yt.T!==null?wh():vo()}function B_(){if(fi===0)if((Ae&536870912)===0||ye){var t=si;si<<=1,(si&3932160)===0&&(si=262144),fi=t}else fi=536870912;return t=Pn.current,t!==null&&(t.flags|=32),fi}function Ur(t,n){if(n!=null){var a=t.stateNode,s=a.ref;s===null&&(s=a.ref=v0(da(t.memoizedProps,a))),wr===null&&(wr=[]),wr.push(n.bind(null,s))}}function ei(t,n,a){(t===Qe&&(Xe===2||Xe===9)||t.cancelPendingCommit!==null)&&(Lr(t,0),ns(t,Ae,fi,!1)),Ia(t,a),((Be&2)===0||t!==Qe)&&(t===Qe&&((Be&2)===0&&(Gs|=a),gn===4&&ns(t,Ae,fi,!1)),ta(t))}function F_(t,n,a){if((Be&6)!==0)throw Error(r(327));var s=!a&&(n&127)===0&&(n&t.expiredLanes)===0||Pa(t,n),l=s?DM(t,n):yh(t,n,!0),c=s;do{if(l===0){Rr&&!s&&ns(t,n,0,!1);break}else{if(a=t.current.alternate,c&&!NM(a)){l=yh(t,n,!1),c=!1;continue}if(l===2){if(c=n,t.errorRecoveryDisabledLanes&c)var g=0;else g=t.pendingLanes&-536870913,g=g!==0?g:g&536870912?536870912:0;if(g!==0){n=g;t:{var R=t;l=jo;var P=R.current.memoizedState.isDehydrated;if(P&&(Lr(R,g).flags|=256),g=yh(R,g,!1),g!==2&&g!==6){if(_h&&!P){R.errorRecoveryDisabledLanes|=c,Gs|=c,l=4;break t}c=ti,ti=l,c!==null&&(ti===null?ti=c:ti.push.apply(ti,c))}l=g}if(c=!1,l!==2)continue}}if(l===1){Lr(t,0),ns(t,n,0,!0);break}t:{switch(s=t,c=l,c){case 0:case 1:throw Error(r(345));case 4:if((n&4194048)!==n&&(n&62914560)!==n)break;case 6:ns(s,n,fi,!$a);break t;case 2:ti=null;break;case 3:case 5:break;default:throw Error(r(329))}if((n&62914560)===n&&(l=Eu+300-dt(),10<l)){if(ns(s,n,fi,!$a),tr(s,0,!0)!==0)break t;$i=n,s.timeoutHandle=Gh(H_.bind(null,s,a,ti,bu,vh,n,fi,Gs,Cr,$a,c,"Throttled",-0,0),l);break t}H_(s,a,ti,bu,vh,n,fi,Gs,Cr,$a,c,null,-0,0)}}break}while(!0);ta(t)}function H_(t,n,a,s,l,c,g,R,P,K,ot,vt,j,rt){t.timeoutHandle=-1;var Ht=n.subtreeFlags,Qt=(c&335544064)===c;if(vt=null,(Qt||Ht&8192||(Ht&16785408)===16785408)&&(vt={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:Xi},ui=null,U_(n,c,vt),Qt&&(Ht=vt,Qt=t.containerInfo,Qt=(Qt.nodeType===9?Qt:Qt.ownerDocument).__reactViewTransition,Qt!=null&&(Ht.count++,Ht.waitingForViewTransition=!0,Ht=il.bind(Ht),Qt.finished.then(Ht,Ht))),Ht=(c&62914560)===c?Eu-dt():(c&4194048)===c?I_-dt():0,Ht=Ly(vt,Ht),Ht!==null)){$i=c,t.cancelPendingCommit=Ht(j_.bind(null,t,n,c,a,s,l,g,R,P,K,ot,vt,null,j,rt)),ns(t,c,g,!K);return}j_(t,n,c,a,s,l,g,R,P,K,ot,vt)}function NM(t){for(var n=t;;){var a=n.tag;if((a===0||a===11||a===15)&&n.flags&16384&&(a=n.updateQueue,a!==null&&(a=a.stores,a!==null)))for(var s=0;s<a.length;s++){var l=a[s],c=l.getSnapshot;l=l.value;try{if(!oi(c(),l))return!1}catch{return!1}}if(a=n.child,n.subtreeFlags&16384&&a!==null)a.return=n,n=a;else{if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function ns(t,n,a,s){n=po(t,n),n&=~yu,n&=~Gs,t.suspendedLanes|=n,t.pingedLanes&=~n,s&&(t.warmLanes|=n),s=t.expirationTimes;for(var l=n;0<l;){var c=31-Yt(l),g=1<<c;s[c]=-1,l&=~g}a!==0&&mo(t,a,n)}function Ru(){return(Be&6)===0?(Ko(0),!1):!0}function Mh(){if(Te!==null){if(Xe===0)var t=Te.return;else t=Te,_a=Ns=null,Nf(t),xr=null,Lo=0,t=Te;for(;t!==null;)u_(t.alternate,t),t=t.return;Te=null}}function Lr(t,n){var a=t.timeoutHandle;return a!==-1&&(t.timeoutHandle=-1,$M(a)),a=t.cancelPendingCommit,a!==null&&(t.cancelPendingCommit=null,a()),$i=0,Mh(),Qe=t,Te=a=ma(t.current,null),Ae=n,Xe=0,ci=null,$a=!1,Rr=Pa(t,n),_h=!1,Cr=fi=yu=Gs=ts=gn=0,ti=jo=null,vh=!1,Ea=po(t,n),Pl(),a}function G_(t,n){_e=null,yt.H=ru,n===vr||n===Wl?(n=jm(),Xe=3):n===gf?(n=jm(),Xe=4):Xe=n===Xf?8:n!==null&&typeof n=="object"&&typeof n.then=="function"?6:1,ci=n,Te===null&&(gn=1,ou(t,Mi(n,t.current)))}function V_(){var t=Pn.current;return t===null?!0:(Ae&4194048)===Ae?Gn===null:(Ae&62914560)===Ae||(Ae&536870912)!==0?t===Gn:!1}function k_(){var t=yt.H;return yt.H=ru,t===null?ru:t}function X_(){var t=yt.A;return yt.A=RM,t}function Cu(){gn=4,$a||(Ae&4194048)!==Ae&&Pn.current!==null||(Rr=!0),(ts&134217727)===0&&(Gs&134217727)===0||Qe===null||ns(Qe,Ae,fi,!1)}function yh(t,n,a){var s=Be;Be|=2;var l=k_(),c=X_();(Qe!==t||Ae!==n)&&(bu=null,Lr(t,n)),n=!1;var g=gn;t:do try{if(Xe!==0&&Te!==null){var R=Te,P=ci;switch(Xe){case 8:Mh(),g=6;break t;case 3:case 2:case 9:case 6:Pn.current===null&&(n=!0);var K=Xe;if(Xe=0,ci=null,Or(t,R,P,K),a&&Rr){g=0;break t}break;default:K=Xe,Xe=0,ci=null,Or(t,R,P,K)}}wM(),g=gn;break}catch(ot){G_(t,ot)}while(!0);return n&&t.shellSuspendCounter++,_a=Ns=null,Be=s,yt.H=l,yt.A=c,Te===null&&(Qe=null,Ae=0,Pl()),g}function wM(){for(;Te!==null;)q_(Te)}function DM(t,n){var a=Be;Be|=2;var s=k_(),l=X_();Qe!==t||Ae!==n?(bu=null,Tu=dt()+500,Lr(t,n)):Rr=Pa(t,n);t:do try{if(Xe!==0&&Te!==null){n=Te;var c=ci;e:switch(Xe){case 1:Xe=0,ci=null,Or(t,n,c,1);break;case 2:case 9:if(Wm(c)){Xe=0,ci=null,W_(n);break}n=function(){Xe!==2&&Xe!==9||Qe!==t||(Xe=7),ta(t)},c.then(n,n);break t;case 3:Xe=7;break t;case 4:Xe=5;break t;case 7:Wm(c)?(Xe=0,ci=null,W_(n)):(Xe=0,ci=null,Or(t,n,c,7));break;case 5:var g=null;switch(Te.tag){case 26:g=Te.memoizedState;case 5:case 27:var R=Te;if(g?z0(g):R.stateNode.complete){Xe=0,ci=null;var P=R.sibling;if(P!==null)Te=P;else{var K=R.return;K!==null?(Te=K,Nu(K)):Te=null}break e}}Xe=0,ci=null,Or(t,n,c,5);break;case 6:Xe=0,ci=null,Or(t,n,c,6);break;case 8:Mh(),gn=6;break t;default:throw Error(r(462))}}UM();break}catch(ot){G_(t,ot)}while(!0);return _a=Ns=null,yt.H=s,yt.A=l,Be=a,Te!==null?0:(Qe=null,Ae=0,Pl(),gn)}function UM(){for(;Te!==null&&!Ut();)q_(Te)}function q_(t){var n=o_(t.alternate,t,Ea);t.memoizedProps=t.pendingProps,n===null?Nu(t):Te=n}function W_(t){var n=t,a=n.alternate;switch(n.tag){case 15:case 0:n=t_(a,n,n.pendingProps,n.type,void 0,Ae);break;case 11:n=t_(a,n,n.pendingProps,n.type.render,n.ref,Ae);break;case 5:Nf(n);var s=n;s===Nn&&(ye?(Gl(s),s.tag===5&&s.stateNode!=null&&(tn=s.stateNode)):(Gl(s),ye=!0));default:u_(a,n),n=Te=Pm(n,Ea),n=o_(a,n,Ea)}t.memoizedProps=t.pendingProps,n===null?Nu(t):Te=n}function Or(t,n,a,s){_a=Ns=null,Nf(n),xr=null,Lo=0;var l=n.return;try{if(xM(t,l,n,a,Ae)){gn=1,ou(t,Mi(a,t.current)),Te=null;return}}catch(c){if(l!==null)throw Te=l,c;gn=1,ou(t,Mi(a,t.current)),Te=null;return}n.flags&32768?(ye||s===1?t=!0:Rr||(Ae&536870912)!==0?t=!1:($a=t=!0,(s===2||s===9||s===3||s===6)&&(s=Pn.current,s!==null&&s.tag===13&&(s.flags|=16384))),Y_(n,t)):Nu(n)}function Nu(t){var n=t;do{if((n.flags&32768)!==0){Y_(n,$a);return}t=n.return;var a=EM(n.alternate,n,Ea);if(a!==null){Te=a;return}if(n=n.sibling,n!==null){Te=n;return}Te=n=t}while(n!==null);gn===0&&(gn=5)}function Y_(t,n){do{var a=TM(t.alternate,t);if(a!==null){a.flags&=32767,Te=a;return}if(a=t.return,a!==null&&(a.flags|=32768,a.subtreeFlags=0,a.deletions=null),!n&&(t=t.sibling,t!==null)){Te=t;return}Te=t=a}while(t!==null);gn=6,Te=null}function j_(t,n,a,s,l,c,g,R,P,K,ot,vt){t.cancelPendingCommit=null;do wu();while(cn!==0);if((Be&6)!==0)throw Error(r(327));if(n!==null){if(n===t.current)throw Error(r(177));t===Qe&&(Te=Qe=null,Ae=0),Vs=n,zi=t,$i=a,Sh=l,z_=s,LM(t,n,a,g,R,P,vt)}}function LM(t,n,a,s,l,c,g){var R=n.lanes|n.childLanes;if(xh=R,R|=nf,ir(t,a,R,s,l,c),wr=null,(a&335544064)===a?(Dr=oM(t),s=10262):(Dr=null,s=10256),(n.subtreeFlags&s)!==0||(n.flags&s)!==0?(t.callbackNode=null,t.callbackPriority=0,FM(mt,function(){return Ah(),null})):(t.callbackNode=null,t.callbackPriority=0),mu=!1,s=(n.flags&13878)!==0,(n.subtreeFlags&13878)!==0||s){s=yt.T,yt.T=null,l=Nt.p,Nt.p=2,c=Be,Be|=4;try{bM(t,n,a)}finally{Be=c,Nt.p=l,yt.T=s}}cn=1,mu?Nr=sy(g,t.containerInfo,Dr,Eh,Th,PM,bh,Ah,OM):(Eh(),Th(),bh())}function OM(t){if(cn!==0){var n=zi.onRecoverableError;n(t,{componentStack:null})}}function PM(){cn===3&&(cn=0,w_(Vs,zi),cn=4)}function Eh(){if(cn===1){cn=0;var t=zi,n=Vs,a=$i,s=(n.flags&13878)!==0;if((n.subtreeFlags&13878)!==0||s){s=yt.T,yt.T=null;var l=Nt.p;Nt.p=2;var c=Be;Be|=4;try{qo=vu=!1,C_(n,t,a),a=Bh;var g=bm(t.containerInfo),R=a.focusedElem,P=a.selectionRange;if(g!==R&&R&&R.ownerDocument&&Tm(R.ownerDocument.documentElement,R)){if(P!==null&&Qc(R)){var K=P.start,ot=P.end;if(ot===void 0&&(ot=K),"selectionStart"in R)R.selectionStart=K,R.selectionEnd=Math.min(ot,R.value.length);else{var vt=R.ownerDocument||document,j=vt&&vt.defaultView||window;if(j.getSelection){var rt=j.getSelection(),Ht=R.textContent.length,Qt=Math.min(P.start,Ht),ve=P.end===void 0?Qt:Math.min(P.end,Ht);!rt.extend&&Qt>ve&&(g=ve,ve=Qt,Qt=g);var Z=Em(R,Qt),V=Em(R,ve);if(Z&&V&&(rt.rangeCount!==1||rt.anchorNode!==Z.node||rt.anchorOffset!==Z.offset||rt.focusNode!==V.node||rt.focusOffset!==V.offset)){var $=vt.createRange();$.setStart(Z.node,Z.offset),rt.removeAllRanges(),Qt>ve?(rt.addRange($),rt.extend(V.node,V.offset)):($.setEnd(V.node,V.offset),rt.addRange($))}}}}for(vt=[],rt=R;rt=rt.parentNode;)rt.nodeType===1&&vt.push({element:rt,left:rt.scrollLeft,top:rt.scrollTop});for(typeof R.focus=="function"&&R.focus(),R=0;R<vt.length;R++){var _t=vt[R];_t.element.scrollLeft=_t.left,_t.element.scrollTop=_t.top}}Vr=!!zh,Bh=zh=null}finally{Be=c,Nt.p=l,yt.T=s}}t.current=n,cn=2}}function Th(){if(cn===2){cn=0;var t=zi,n=Vs,a=(n.flags&8772)!==0;if((n.subtreeFlags&8772)!==0||a){a=yt.T,yt.T=null;var s=Nt.p;Nt.p=2;var l=Be;Be|=4;try{y_(t,n.alternate,n)}finally{Be=l,Nt.p=s,yt.T=a}}cn=3}}function bh(){if(cn===4||cn===3){cn=0;var t=Nr;Nr=null,It();var n=zi,a=Vs,s=$i,l=z_,c=(s&335544064)===s?10262:10256;if((a.subtreeFlags&c)!==0||(a.flags&c)!==0?cn=5:(cn=0,Vs=zi=null,Z_(n,n.pendingLanes)),c=n.pendingLanes,c===0&&(es=null),ar(s),a=a.stateNode,ae&&typeof ae.onCommitFiberRoot=="function")try{ae.onCommitFiberRoot(Jt,a,void 0,(a.current.flags&128)===128)}catch{}if(l!==null){a=yt.T,c=Nt.p,Nt.p=2,yt.T=null;try{for(var g=n.onRecoverableError,R=0;R<l.length;R++){var P=l[R];g(P.value,{componentStack:P.stack})}}finally{yt.T=a,Nt.p=c}}if(l=wr,g=Dr,Dr=null,l!==null&&(wr=null,g===null&&(g=[]),t!==null))for(P=0;P<l.length;P++)a=(0,l[P])(g),a!==void 0&&t.finished.finally(a);($i&3)!==0&&wu(),ta(n),c=n.pendingLanes,(s&261930)!==0&&(c&42)!==0?n===Au?Zo++:(Zo=0,Au=n):(Zo=0,Au=null),Ko(0)}}function Z_(t,n){(t.pooledCacheLanes&=n)===0&&(n=t.pooledCache,n!=null&&(t.pooledCache=null,wo(n)))}function wu(){return Nr!==null&&(Nr.skipTransition(),Nr=null),Eh(),Th(),bh(),Ah()}function Ah(){if(cn!==5)return!1;var t=zi,n=xh;xh=0;var a=ar($i),s=yt.T,l=Nt.p;try{Nt.p=32>a?32:a,yt.T=null,a=Sh,Sh=null;var c=zi,g=$i;if(cn=0,Vs=zi=null,$i=0,(Be&6)!==0)throw Error(r(331));var R=Be;if(Be|=4,O_(c.current),D_(c,c.current,g,a),Be=R,Ko(0,!1),ae&&typeof ae.onPostCommitFiberRoot=="function")try{ae.onPostCommitFiberRoot(Jt,c)}catch{}return!0}finally{Nt.p=l,yt.T=s,Z_(t,n)}}function K_(t,n,a){n=Mi(a,n),n=kf(t.stateNode,n,2),t=Ya(t,n,2),t!==null&&(Ia(t,2),ta(t))}function qe(t,n,a){if(t.tag===3)K_(t,t,a);else for(;n!==null;){if(n.tag===3){K_(n,t,a);break}else if(n.tag===1){var s=n.stateNode;if(typeof n.type.getDerivedStateFromError=="function"||typeof s.componentDidCatch=="function"&&(es===null||!es.has(s))){t=Mi(a,t),a=Wg(2),s=Ya(n,a,2),s!==null&&(Yg(a,s,n,t),Ia(s,2),ta(s));break}}n=n.return}}function Rh(t,n,a){var s=t.pingCache;if(s===null){s=t.pingCache=new CM;var l=new Set;s.set(n,l)}else l=s.get(n),l===void 0&&(l=new Set,s.set(n,l));l.has(a)||(_h=!0,l.add(a),t=IM.bind(null,t,n,a),n.then(t,t))}function IM(t,n,a){var s=t.pingCache;s!==null&&s.delete(n),t.pingedLanes|=t.suspendedLanes&a,t.warmLanes&=~a,Qe===t&&(Ae&a)===a&&((gn===4||gn===3&&(Ae&62914560)===Ae&&300>dt()-Eu)&&(Be&2)===0?Lr(t,0):yu|=a,Cr===Ae&&(Cr=0)),ta(t)}function Q_(t,n){n===0&&(n=er()),t=As(t,n),t!==null&&(Ia(t,n),ta(t))}function zM(t){var n=t.memoizedState,a=0;n!==null&&(a=n.retryLane),Q_(t,a)}function BM(t,n){var a=0;switch(t.tag){case 31:case 13:var s=t.stateNode,l=t.memoizedState;l!==null&&(a=l.retryLane);break;case 19:s=t.stateNode;break;case 22:s=t.stateNode._retryCache;break;default:throw Error(r(314))}s!==null&&s.delete(n),Q_(t,a)}function FM(t,n){return Rt(t,n)}var Pr=null,Ir=null,Ch=!1,Du=!1,Nh=!1,is=0;function ta(t){t!==Ir&&t.next===null&&(Ir===null?Pr=Ir=t:Ir=Ir.next=t),Du=!0,Ch||(Ch=!0,GM())}function Ko(t,n){if(!Nh&&Du){Nh=!0;do for(var a=!1,s=Pr;s!==null;){if(t!==0){var l=s.pendingLanes;if(l===0)var c=0;else{var g=s.suspendedLanes,R=s.pingedLanes;c=(1<<31-Yt(42|t)+1)-1,c&=l&~(g&~R),c=c&201326741?c&201326741|1:c?c|2:0}c!==0&&(a=!0,e0(s,c))}else c=Ae,c=tr(s,s===Qe?c:0,s.cancelPendingCommit!==null||s.timeoutHandle!==-1),(c&3)===0||Pa(s,c)||(a=!0,e0(s,c));s=s.next}while(a);Nh=!1}}function HM(){J_()}function J_(){Du=Ch=!1;var t=0;is!==0&&JM()&&(t=is);for(var n=dt(),a=null,s=Pr;s!==null;){var l=s.next,c=$_(s,n);c===0?(s.next=null,a===null?Pr=l:a.next=l,l===null&&(Ir=a)):(a=s,(t!==0||(c&3)!==0)&&(Du=!0)),s=l}cn!==0&&cn!==5||Ko(t),is!==0&&(is=0)}function $_(t,n){for(var a=t.suspendedLanes,s=t.pingedLanes,l=t.expirationTimes,c=t.pendingLanes&-62914561;0<c;){var g=31-Yt(c),R=1<<g,P=l[g];P===-1?((R&a)===0||(R&s)!==0)&&(l[g]=ca(R,n)):P<=n&&(t.expiredLanes|=R),c&=~R}if(n=Qe,a=Ae,a=tr(t,t===n?a:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),s=t.callbackNode,a===0||t===n&&(Xe===2||Xe===9)||t.cancelPendingCommit!==null)return s!==null&&s!==null&&St(s),t.callbackNode=null,t.callbackPriority=0;if((a&3)===0||Pa(t,a)){if(n=a&-a,n===t.callbackPriority)return n;switch(s!==null&&St(s),ar(a)){case 2:case 8:a=H;break;case 32:a=mt;break;case 268435456:a=Ot;break;default:a=mt}return s=t0.bind(null,t),a=Rt(a,s),t.callbackPriority=n,t.callbackNode=a,n}return s!==null&&s!==null&&St(s),t.callbackPriority=2,t.callbackNode=null,2}function t0(t,n){if(cn!==0&&cn!==5)return t.callbackNode=null,t.callbackPriority=0,null;var a=t.callbackNode;if(wu()&&t.callbackNode!==a)return null;var s=Ae;return s=tr(t,t===Qe?s:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),s===0?null:(F_(t,s,n),$_(t,dt()),t.callbackNode!=null&&t.callbackNode===a?t0.bind(null,t):null)}function e0(t,n){if(wu())return null;F_(t,n,!0)}function GM(){ty(function(){(Be&6)!==0?Rt(Lt,HM):J_()})}function wh(){if(is===0){var t=Us;t===0&&(t=on,on<<=1,(on&261888)===0&&(on=256)),is=t}return is}function n0(t){return t==null||typeof t=="symbol"||typeof t=="boolean"?null:typeof t=="function"?t:Rl(t)}function VM(t,n,a,s,l){if(n==="submit"&&a&&a.stateNode===l){var c=n0((l[Ln]||null).action),g=s.submitter;g&&(n=(n=g[Ln]||null)?n0(n.formAction):g.getAttribute("formAction"),n!==null&&(c=n,g=null));var R=new Dl("action","action",null,s,l);t.push({event:R,listeners:[{instance:null,listener:function(){if(s.defaultPrevented){if(is!==0){var P=new FormData(l,g);Bf(a,{pending:!0,data:P,method:l.method,action:c},null,P)}}else typeof c=="function"&&(R.preventDefault(),P=new FormData(l,g),Bf(a,{pending:!0,data:P,method:l.method,action:c},c,P))},currentTarget:l}]})}}for(var Dh=0;Dh<ef.length;Dh++){var Uh=ef[Dh],kM=Uh.toLowerCase(),XM=Uh[0].toUpperCase()+Uh.slice(1);Li(kM,"on"+XM)}Li(Cm,"onAnimationEnd"),Li(Nm,"onAnimationIteration"),Li(wm,"onAnimationStart"),Li("dblclick","onDoubleClick"),Li("focusin","onFocus"),Li("focusout","onBlur"),Li($S,"onTransitionRun"),Li(tM,"onTransitionStart"),Li(eM,"onTransitionCancel"),Li(Dm,"onTransitionEnd"),un("onMouseEnter",["mouseout","mouseover"]),un("onMouseLeave",["mouseout","mouseover"]),un("onPointerEnter",["pointerout","pointerover"]),un("onPointerLeave",["pointerout","pointerover"]),Ne("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),Ne("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),Ne("onBeforeInput",["compositionend","keypress","textInput","paste"]),Ne("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),Ne("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),Ne("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var Qo="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),qM=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Qo));function i0(t,n){n=(n&4)!==0;for(var a=0;a<t.length;a++){var s=t[a],l=s.event;s=s.listeners;t:{var c=void 0;if(n)for(var g=s.length-1;0<=g;g--){var R=s[g],P=R.instance,K=R.currentTarget;if(R=R.listener,P!==c&&l.isPropagationStopped())break t;c=R,l.currentTarget=K;try{c(l)}catch(ot){Ol(ot)}l.currentTarget=null,c=P}else for(g=0;g<s.length;g++){if(R=s[g],P=R.instance,K=R.currentTarget,R=R.listener,P!==c&&l.isPropagationStopped())break t;c=R,l.currentTarget=K;try{c(l)}catch(ot){Ol(ot)}l.currentTarget=null,c=P}}}}function be(t,n){var a=n[G];a===void 0&&(a=n[G]=new Set);var s=t+"__bubble";a.has(s)||(a0(n,t,2,!1),a.add(s))}function Lh(t,n,a){var s=0;n&&(s|=4),a0(a,t,s,n)}var Uu="_reactListening"+Math.random().toString(36).slice(2);function Oh(t){if(!t[Uu]){t[Uu]=!0,ln.forEach(function(a){a!=="selectionchange"&&(qM.has(a)||Lh(a,!1,t),Lh(a,!0,t))});var n=t.nodeType===9?t:t.ownerDocument;n===null||n[Uu]||(n[Uu]=!0,Lh("selectionchange",!1,n))}}function a0(t,n,a,s){switch(Y0(n)){case 2:var l=zy;break;case 8:l=By;break;default:l=td}a=l.bind(null,n,a,t),l=void 0,!Gc||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(l=!0),s?l!==void 0?t.addEventListener(n,a,{capture:!0,passive:l}):t.addEventListener(n,a,!0):l!==void 0?t.addEventListener(n,a,{passive:l}):t.addEventListener(n,a,!1)}function Ph(t,n,a,s,l){var c=s;if((n&1)===0&&(n&2)===0&&s!==null)t:for(;;){if(s===null)return;var g=s.tag;if(g===3||g===4){var R=s.stateNode.containerInfo;if(R===l)break;if(g===4)for(g=s.return;g!==null;){var P=g.tag;if((P===3||P===4)&&g.stateNode.containerInfo===l)return;g=g.return}for(;R!==null;){if(g=Ft(R),g===null)return;if(P=g.tag,P===5||P===6||P===26||P===27){s=c=g;continue t}R=R.parentNode}}s=s.return}am(function(){var K=c,ot=Fc(a),vt=[];t:{var j=Um.get(t);if(j!==void 0){var rt=Dl,Ht=t;switch(t){case"keypress":if(Nl(a)===0)break t;case"keydown":case"keyup":rt=NS;break;case"focusin":Ht="focus",rt=qc;break;case"focusout":Ht="blur",rt=qc;break;case"beforeblur":case"afterblur":rt=qc;break;case"click":if(a.button===2)break t;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":rt=om;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":rt=_S;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":rt=OS;break;case Cm:case Nm:case wm:rt=SS;break;case Dm:rt=IS;break;case"scroll":case"scrollend":rt=mS;break;case"wheel":rt=BS;break;case"copy":case"cut":case"paste":rt=yS;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":rt=um;break;case"submit":rt=US;break;case"toggle":case"beforetoggle":rt=HS}var Qt=(n&4)!==0,ve=!Qt&&(t==="scroll"||t==="scrollend"),Z=Qt?j!==null?j+"Capture":null:j;Qt=[];for(var V=K,$;V!==null;){var _t=V;if($=_t.stateNode,_t=_t.tag,_t!==5&&_t!==26&&_t!==27||$===null||Z===null||(_t=xo(V,Z),_t!=null&&Qt.push(Jo(V,_t,$))),ve)break;V=V.return}0<Qt.length&&(j=new rt(j,Ht,null,a,ot),vt.push({event:j,listeners:Qt}))}}if((n&7)===0){t:{if(rt=t==="mouseover"||t==="pointerover",j=t==="mouseout"||t==="pointerout",rt&&a!==Bc&&(Ht=a.relatedTarget||a.fromElement)&&(Ft(Ht)||Ht[C]))break t;(j||rt)&&(Ht=ot.window===ot?ot:(rt=ot.ownerDocument)?rt.defaultView||rt.parentWindow:window,j?(rt=a.relatedTarget||a.toElement,j=K,rt=rt?Ft(rt):null,rt!==null&&(ve=f(rt),Qt=rt.tag,rt!==ve||Qt!==5&&Qt!==27&&Qt!==6)&&(rt=null)):(j=null,rt=K),j!==rt&&(Qt=om,_t="onMouseLeave",Z="onMouseEnter",V="mouse",(t==="pointerout"||t==="pointerover")&&(Qt=um,_t="onPointerLeave",Z="onPointerEnter",V="pointer"),ve=j==null?Ht:re(j),$=rt==null?Ht:re(rt),Ht=new Qt(_t,V+"leave",j,a,ot),Ht.target=ve,Ht.relatedTarget=$,_t=null,Ft(ot)===K&&(Qt=new Qt(Z,V+"enter",rt,a,ot),Qt.target=$,Qt.relatedTarget=ve,_t=Qt),ve=_t,Qt=j&&rt?z(j,rt,WM):null,j!==null&&s0(vt,Ht,j,Qt,!1),rt!==null&&ve!==null&&s0(vt,ve,rt,Qt,!0)))}t:{if(j=K?re(K):window,rt=j.nodeName&&j.nodeName.toLowerCase(),rt==="select"||rt==="input"&&j.type==="file")var jt=_m;else if(mm(j))if(vm)jt=KS;else{jt=jS;var Re=YS}else rt=j.nodeName,!rt||rt.toLowerCase()!=="input"||j.type!=="checkbox"&&j.type!=="radio"?K&&zc(K.elementType)&&(jt=_m):jt=ZS;if(jt&&(jt=jt(t,K))){gm(vt,jt,a,ot);break t}Re&&Re(t,j,K)}switch(Re=K?re(K):window,t){case"focusin":(mm(Re)||Re.contentEditable==="true")&&(cr=Re,Jc=K,Ro=null);break;case"focusout":Ro=Jc=cr=null;break;case"mousedown":$c=!0;break;case"contextmenu":case"mouseup":case"dragend":$c=!1,Am(vt,a,ot);break;case"selectionchange":if(JS)break;case"keydown":case"keyup":Am(vt,a,ot)}var te;if(Yc)t:{switch(t){case"compositionstart":var oe="onCompositionStart";break t;case"compositionend":oe="onCompositionEnd";break t;case"compositionupdate":oe="onCompositionUpdate";break t}oe=void 0}else ur?dm(t,a)&&(oe="onCompositionEnd"):t==="keydown"&&a.keyCode===229&&(oe="onCompositionStart");oe&&(cm&&a.locale!=="ko"&&(ur||oe!=="onCompositionStart"?oe==="onCompositionEnd"&&ur&&(te=sm()):(Ba=ot,Vc="value"in Ba?Ba.value:Ba.textContent,ur=!0)),Re=Lu(K,oe),0<Re.length&&(oe=new lm(oe,t,null,a,ot),vt.push({event:oe,listeners:Re}),te?oe.data=te:(te=pm(a),te!==null&&(oe.data=te)))),(te=VS?kS(t,a):XS(t,a))&&(oe=Lu(K,"onBeforeInput"),0<oe.length&&(Re=new lm("onBeforeInput","beforeinput",null,a,ot),vt.push({event:Re,listeners:oe}),Re.data=te)),VM(vt,t,K,a,ot)}i0(vt,n)})}function Jo(t,n,a){return{instance:t,listener:n,currentTarget:a}}function Lu(t,n){for(var a=n+"Capture",s=[];t!==null;){var l=t,c=l.stateNode;if(l=l.tag,l!==5&&l!==26&&l!==27||c===null||(l=xo(t,a),l!=null&&s.unshift(Jo(t,l,c)),l=xo(t,n),l!=null&&s.push(Jo(t,l,c))),t.tag===3)return s;t=t.return}return[]}function WM(t){if(t===null)return null;do t=t.return;while(t&&t.tag!==5&&t.tag!==27);return t||null}function s0(t,n,a,s,l){for(var c=n._reactName,g=[];a!==null&&a!==s;){var R=a,P=R.alternate,K=R.stateNode;if(R=R.tag,P!==null&&P===s)break;R!==5&&R!==26&&R!==27||K===null||(P=K,l?(K=xo(a,c),K!=null&&g.unshift(Jo(a,K,P))):l||(K=xo(a,c),K!=null&&g.push(Jo(a,K,P)))),a=a.return}g.length!==0&&t.push({event:n,listeners:g})}var YM=/\r\n?/g,jM=/\u0000|\uFFFD/g;function r0(t){return(typeof t=="string"?t:""+t).replace(YM,`
`).replace(jM,"")}function o0(t,n){return n=r0(n),r0(t)===n}function We(t,n,a,s,l,c){switch(a){case"children":if(typeof s=="string")n==="body"||n==="textarea"&&s===""||rr(t,s);else if(typeof s=="number"||typeof s=="bigint")n!=="body"&&rr(t,""+s);else return;break;case"className":_i(t,"class",s);break;case"tabIndex":_i(t,"tabindex",s);break;case"dir":case"role":case"viewBox":case"width":case"height":_i(t,a,s);break;case"style":nm(t,s,c);return;case"data":if(n!=="object"){_i(t,"data",s);break}case"src":case"href":if(s===""&&(n!=="a"||a!=="href")){t.removeAttribute(a);break}if(s==null||typeof s=="function"||typeof s=="symbol"||typeof s=="boolean"){t.removeAttribute(a);break}s=Rl(s),t.setAttribute(a,s);break;case"action":case"formAction":if(typeof s=="function"){t.setAttribute(a,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof c=="function"&&(a==="formAction"?(n!=="input"&&We(t,n,"name",l.name,l,null),We(t,n,"formEncType",l.formEncType,l,null),We(t,n,"formMethod",l.formMethod,l,null),We(t,n,"formTarget",l.formTarget,l,null)):(We(t,n,"encType",l.encType,l,null),We(t,n,"method",l.method,l,null),We(t,n,"target",l.target,l,null)));if(s==null||typeof s=="symbol"||typeof s=="boolean"){t.removeAttribute(a);break}s=Rl(s),t.setAttribute(a,s);break;case"onClick":s!=null&&(t.onclick=Xi);return;case"onScroll":s!=null&&be("scroll",t);return;case"onScrollEnd":s!=null&&be("scrollend",t);return;case"dangerouslySetInnerHTML":if(s!=null){if(typeof s!="object"||!("__html"in s))throw Error(r(61));if(a=s.__html,a!=null){if(l.children!=null)throw Error(r(60));c?.__html!==a&&(t.innerHTML=a)}}break;case"multiple":t.multiple=s&&typeof s!="function"&&typeof s!="symbol";break;case"muted":t.muted=s&&typeof s!="function"&&typeof s!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(s==null||typeof s=="function"||typeof s=="boolean"||typeof s=="symbol"){t.removeAttribute("xlink:href");break}a=Rl(s),t.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",a);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":s!=null&&typeof s!="function"&&typeof s!="symbol"?t.setAttribute(a,s):t.removeAttribute(a);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":s&&typeof s!="function"&&typeof s!="symbol"?t.setAttribute(a,""):t.removeAttribute(a);break;case"capture":case"download":s===!0?t.setAttribute(a,""):s!==!1&&s!=null&&typeof s!="function"&&typeof s!="symbol"?t.setAttribute(a,s):t.removeAttribute(a);break;case"cols":case"rows":case"size":case"span":s!=null&&typeof s!="function"&&typeof s!="symbol"&&!isNaN(s)&&1<=s?t.setAttribute(a,s):t.removeAttribute(a);break;case"rowSpan":case"start":s==null||typeof s=="function"||typeof s=="symbol"||isNaN(s)?t.removeAttribute(a):t.setAttribute(a,s);break;case"popover":be("beforetoggle",t),be("toggle",t),ri(t,"popover",s);break;case"xlinkActuate":me(t,"http://www.w3.org/1999/xlink","xlink:actuate",s);break;case"xlinkArcrole":me(t,"http://www.w3.org/1999/xlink","xlink:arcrole",s);break;case"xlinkRole":me(t,"http://www.w3.org/1999/xlink","xlink:role",s);break;case"xlinkShow":me(t,"http://www.w3.org/1999/xlink","xlink:show",s);break;case"xlinkTitle":me(t,"http://www.w3.org/1999/xlink","xlink:title",s);break;case"xlinkType":me(t,"http://www.w3.org/1999/xlink","xlink:type",s);break;case"xmlBase":me(t,"http://www.w3.org/XML/1998/namespace","xml:base",s);break;case"xmlLang":me(t,"http://www.w3.org/XML/1998/namespace","xml:lang",s);break;case"xmlSpace":me(t,"http://www.w3.org/XML/1998/namespace","xml:space",s);break;case"is":ri(t,"is",s);break;case"innerText":case"textContent":return;default:if(!(2<a.length)||a[0]!=="o"&&a[0]!=="O"||a[1]!=="n"&&a[1]!=="N")a=dS.get(a)||a,ri(t,a,s);else return}ue=!0}function Ih(t,n,a,s,l,c){switch(a){case"style":nm(t,s,c);return;case"dangerouslySetInnerHTML":if(s!=null){if(typeof s!="object"||!("__html"in s))throw Error(r(61));if(a=s.__html,a!=null){if(l.children!=null)throw Error(r(60));c?.__html!==a&&(t.innerHTML=a)}}break;case"children":if(typeof s=="string")rr(t,s);else if(typeof s=="number"||typeof s=="bigint")rr(t,""+s);else return;break;case"onScroll":s!=null&&be("scroll",t);return;case"onScrollEnd":s!=null&&be("scrollend",t);return;case"onClick":s!=null&&(t.onclick=Xi);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:if(!ke.hasOwnProperty(a))t:{if(a[0]==="o"&&a[1]==="n"&&(l=a.endsWith("Capture"),c=a.slice(2,l?a.length-7:void 0),n=t[Ln]||null,n=n!=null?n[a]:null,typeof n=="function"&&t.removeEventListener(c,n,l),typeof s=="function")){typeof n!="function"&&n!==null&&(a in t?t[a]=null:t.hasAttribute(a)&&t.removeAttribute(a)),t.addEventListener(c,s,l);break t}ue=!0,a in t?t[a]=s:s===!0?t.setAttribute(a,""):ri(t,a,s)}return}ue=!0}function Bn(t,n,a){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":be("error",t),be("load",t);var s=!1,l=!1,c;for(c in a)if(a.hasOwnProperty(c)){var g=a[c];if(g!=null)switch(c){case"src":s=!0;break;case"srcSet":l=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(r(137,n));default:We(t,n,c,g,a,null)}}l&&We(t,n,"srcSet",a.srcSet,a,null),s&&We(t,n,"src",a.src,a,null);return;case"input":be("invalid",t);var R=c=g=l=null,P=null,K=null;for(s in a)if(a.hasOwnProperty(s)){var ot=a[s];if(ot!=null)switch(s){case"name":l=ot;break;case"type":g=ot;break;case"checked":P=ot;break;case"defaultChecked":K=ot;break;case"value":c=ot;break;case"defaultValue":R=ot;break;case"children":case"dangerouslySetInnerHTML":if(ot!=null)throw Error(r(137,n));break;default:We(t,n,s,ot,a,null)}}Jp(t,c,R,P,K,g,l,!1);return;case"select":be("invalid",t),s=g=c=null;for(l in a)if(a.hasOwnProperty(l)&&(R=a[l],R!=null))switch(l){case"value":c=R;break;case"defaultValue":g=R;break;case"multiple":s=R;default:We(t,n,l,R,a,null)}n=c,a=g,t.multiple=!!s,n!=null?sr(t,!!s,n,!1):a!=null&&sr(t,!!s,a,!0);return;case"textarea":be("invalid",t),c=l=s=null;for(g in a)if(a.hasOwnProperty(g)&&(R=a[g],R!=null))switch(g){case"value":s=R;break;case"defaultValue":l=R;break;case"children":c=R;break;case"dangerouslySetInnerHTML":if(R!=null)throw Error(r(91));break;default:We(t,n,g,R,a,null)}tm(t,s,l,c);return;case"option":for(P in a)a.hasOwnProperty(P)&&(s=a[P],s!=null)&&(P==="selected"?t.selected=s&&typeof s!="function"&&typeof s!="symbol":We(t,n,P,s,a,null));return;case"dialog":be("beforetoggle",t),be("toggle",t),be("cancel",t),be("close",t);break;case"iframe":case"object":be("load",t);break;case"video":case"audio":for(s=0;s<Qo.length;s++)be(Qo[s],t);break;case"image":be("error",t),be("load",t);break;case"details":be("toggle",t);break;case"embed":case"source":case"link":be("error",t),be("load",t);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(K in a)if(a.hasOwnProperty(K)&&(s=a[K],s!=null))switch(K){case"children":case"dangerouslySetInnerHTML":throw Error(r(137,n));default:We(t,n,K,s,a,null)}return;default:if(zc(n)){for(ot in a)a.hasOwnProperty(ot)&&(s=a[ot],s!==void 0&&Ih(t,n,ot,s,a,void 0));return}}for(R in a)a.hasOwnProperty(R)&&(s=a[R],s!=null&&We(t,n,R,s,a,null))}var ZM={};function KM(t,n,a,s){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var l=null,c=null,g=null,R=null,P=null,K=null,ot=null;for(rt in a){var vt=a[rt];if(a.hasOwnProperty(rt)&&vt!=null)switch(rt){case"checked":break;case"value":break;case"defaultValue":P=vt;default:s.hasOwnProperty(rt)||We(t,n,rt,null,s,vt)}}for(var j in s){var rt=s[j];if(vt=a[j],s.hasOwnProperty(j)&&(rt!=null||vt!=null))switch(j){case"type":rt!==vt&&(ue=!0),c=rt;break;case"name":rt!==vt&&(ue=!0),l=rt;break;case"checked":rt!==vt&&(ue=!0),K=rt;break;case"defaultChecked":rt!==vt&&(ue=!0),ot=rt;break;case"value":rt!==vt&&(ue=!0),g=rt;break;case"defaultValue":rt!==vt&&(ue=!0),R=rt;break;case"children":case"dangerouslySetInnerHTML":if(rt!=null)throw Error(r(137,n));break;default:rt!==vt&&We(t,n,j,rt,s,vt)}}Pc(t,g,R,P,K,ot,c,l);return;case"select":rt=g=R=j=null;for(c in a)if(P=a[c],a.hasOwnProperty(c)&&P!=null)switch(c){case"value":break;case"multiple":rt=P;default:s.hasOwnProperty(c)||We(t,n,c,null,s,P)}for(l in s)if(c=s[l],P=a[l],s.hasOwnProperty(l)&&(c!=null||P!=null))switch(l){case"value":c!==P&&(ue=!0),j=c;break;case"defaultValue":c!==P&&(ue=!0),R=c;break;case"multiple":c!==P&&(ue=!0),g=c;default:c!==P&&We(t,n,l,c,s,P)}n=R,a=g,s=rt,j!=null?sr(t,!!a,j,!1):!!s!=!!a&&(n!=null?sr(t,!!a,n,!0):sr(t,!!a,a?[]:"",!1));return;case"textarea":rt=j=null;for(R in a)if(l=a[R],a.hasOwnProperty(R)&&l!=null&&!s.hasOwnProperty(R))switch(R){case"value":break;case"children":break;default:We(t,n,R,null,s,l)}for(g in s)if(l=s[g],c=a[g],s.hasOwnProperty(g)&&(l!=null||c!=null))switch(g){case"value":l!==c&&(ue=!0),j=l;break;case"defaultValue":l!==c&&(ue=!0),rt=l;break;case"children":break;case"dangerouslySetInnerHTML":if(l!=null)throw Error(r(91));break;default:l!==c&&We(t,n,g,l,s,c)}$p(t,j,rt);return;case"option":for(var Ht in a)j=a[Ht],a.hasOwnProperty(Ht)&&j!=null&&!s.hasOwnProperty(Ht)&&(Ht==="selected"?t.selected=!1:We(t,n,Ht,null,s,j));for(P in s)j=s[P],rt=a[P],s.hasOwnProperty(P)&&j!==rt&&(j!=null||rt!=null)&&(P==="selected"?(j!==rt&&(ue=!0),t.selected=j&&typeof j!="function"&&typeof j!="symbol"):We(t,n,P,j,s,rt));return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var Qt in a)j=a[Qt],a.hasOwnProperty(Qt)&&j!=null&&!s.hasOwnProperty(Qt)&&We(t,n,Qt,null,s,j);for(K in s)if(j=s[K],rt=a[K],s.hasOwnProperty(K)&&j!==rt&&(j!=null||rt!=null))switch(K){case"children":case"dangerouslySetInnerHTML":if(j!=null)throw Error(r(137,n));break;default:We(t,n,K,j,s,rt)}return;default:if(zc(n)){for(var ve in a)j=a[ve],a.hasOwnProperty(ve)&&j!==void 0&&!s.hasOwnProperty(ve)&&Ih(t,n,ve,void 0,s,j);for(ot in s)j=s[ot],rt=a[ot],!s.hasOwnProperty(ot)||j===rt||j===void 0&&rt===void 0||Ih(t,n,ot,j,s,rt);return}}for(var Z in a)j=a[Z],a.hasOwnProperty(Z)&&j!=null&&!s.hasOwnProperty(Z)&&We(t,n,Z,null,s,j);for(vt in s)j=s[vt],rt=a[vt],!s.hasOwnProperty(vt)||j===rt||j==null&&rt==null||We(t,n,vt,j,s,rt)}function l0(t){switch(t){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function QM(){if(typeof performance.getEntriesByType=="function"){for(var t=0,n=0,a=performance.getEntriesByType("resource"),s=0;s<a.length;s++){var l=a[s],c=l.transferSize,g=l.initiatorType,R=l.duration;if(c&&R&&l0(g)){for(g=0,R=l.responseEnd,s+=1;s<a.length;s++){var P=a[s],K=P.startTime;if(K>R)break;var ot=P.transferSize,vt=P.initiatorType;ot&&l0(vt)&&(P=P.responseEnd,g+=ot*(P<R?1:(R-K)/(P-K)))}if(--s,n+=8*(c+g)/(l.duration/1e3),t++,10<t)break}}if(0<t)return n/t/1e6}return navigator.connection&&(t=navigator.connection.downlink,typeof t=="number")?t:5}var zh=null,Bh=null;function $o(t){return t.nodeType===9?t:t.ownerDocument}function u0(t){switch(t){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function c0(t,n){if(t===0)switch(n){case"svg":return 1;case"math":return 2;default:return 0}return t===1&&n==="foreignObject"?0:t}function f0(t,n,a,s){return a=$o(a).createElement(t),a[Tn]=s,a[Ln]=n,Bn(a,t,n),zt(a),a}function Fh(t,n){return t==="textarea"||t==="noscript"||typeof n.children=="string"||typeof n.children=="number"||typeof n.children=="bigint"||typeof n.dangerouslySetInnerHTML=="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}var Hh=null;function JM(){var t=window.event;return t&&t.type==="popstate"?t===Hh?!1:(Hh=t,!0):(Hh=null,!1)}var Gh=typeof setTimeout=="function"?setTimeout:void 0,$M=typeof clearTimeout=="function"?clearTimeout:void 0,h0=typeof Promise=="function"?Promise:void 0,d0=typeof requestAnimationFrame=="function"?requestAnimationFrame:Gh,ty=typeof queueMicrotask=="function"?queueMicrotask:typeof h0<"u"?function(t){return h0.resolve(null).then(t).catch(ey)}:Gh;function ey(t){setTimeout(function(){throw t})}function as(t){return t==="head"}function p0(t,n){var a=n,s=0;do{var l=a.nextSibling;if(t.removeChild(a),l&&l.nodeType===8)if(a=l.data,a==="/$"||a==="/&"){if(s===0){t.removeChild(l),kr(n);return}s--}else if(a==="$"||a==="$?"||a==="$~"||a==="$!"||a==="&")s++;else if(a==="html")Zh(t.ownerDocument.documentElement);else if(a==="head"){a=t.ownerDocument.head,Zh(a);for(var c=a.firstChild;c;){var g=c.nextSibling,R=c.nodeName;c[wt]||R==="SCRIPT"||R==="STYLE"||R==="LINK"&&c.rel.toLowerCase()==="stylesheet"||a.removeChild(c),c=g}}else a==="body"&&Zh(t.ownerDocument.body);a=l}while(a);kr(n)}function m0(t,n){var a=t;t=0;do{var s=a.nextSibling;if(a.nodeType===1?n?(a._stashedDisplay=a.style.display,a.style.display="none"):(a.style.display=a._stashedDisplay||"",a.getAttribute("style")===""&&a.removeAttribute("style")):a.nodeType===3&&(n?(a._stashedText=a.nodeValue,a.nodeValue=""):a.nodeValue=a._stashedText||""),s&&s.nodeType===8)if(a=s.data,a==="/$"){if(t===0)break;t--}else a!=="$"&&a!=="$?"&&a!=="$~"&&a!=="$!"||t++;a=s}while(a)}function g0(t,n,a){if(n=CSS.escape(n)!==n?"r-"+btoa(n).replace(/=/g,""):n,t.style.viewTransitionName=n,a!=null&&(t.style.viewTransitionClass=a),a=getComputedStyle(t),a.display==="inline"){if(n=t.getClientRects(),n.length===1)var s=1;else for(var l=s=0;l<n.length;l++){var c=n[l];0<c.width&&0<c.height&&s++}s===1&&(t=t.style,t.display=n.length===1?"inline-block":"block",t.marginTop="-"+a.paddingTop,t.marginBottom="-"+a.paddingBottom)}}function _0(t,n){t=t.style,n=n.style;var a=n!=null?n.hasOwnProperty("viewTransitionName")?n.viewTransitionName:n.hasOwnProperty("view-transition-name")?n["view-transition-name"]:null:null;t.viewTransitionName=a==null||typeof a=="boolean"?"":(""+a).trim(),a=n!=null?n.hasOwnProperty("viewTransitionClass")?n.viewTransitionClass:n.hasOwnProperty("view-transition-class")?n["view-transition-class"]:null:null,t.viewTransitionClass=a==null||typeof a=="boolean"?"":(""+a).trim(),t.display==="inline-block"&&(n==null?t.display=t.margin="":(a=n.display,t.display=a==null||typeof a=="boolean"?"":a,a=n.margin,a!=null?t.margin=a:(a=n.hasOwnProperty("marginTop")?n.marginTop:n["margin-top"],t.marginTop=a==null||typeof a=="boolean"?"":a,n=n.hasOwnProperty("marginBottom")?n.marginBottom:n["margin-bottom"],t.marginBottom=n==null||typeof n=="boolean"?"":n)))}function ny(t,n,a){return a=a.ownerDocument.defaultView,{rect:t,abs:n.position==="absolute"||n.position==="fixed",clip:n.clipPath!=="none"||n.overflow!=="visible"||n.filter!=="none"||n.mask!=="none"||n.mask!=="none"||n.borderRadius!=="0px",view:0<=t.bottom&&0<=t.right&&t.top<=a.innerHeight&&t.left<=a.innerWidth}}function Vh(t){var n=t.getBoundingClientRect(),a=getComputedStyle(t);return ny(n,a,t)}function iy(t){return t.documentElement.clientHeight}function ay(t){this.addEventListener("load",t),this.addEventListener("error",t)}function sy(t,n,a,s,l,c,g,R,P){var K=n.nodeType===9?n:n.ownerDocument;try{var ot=K.startViewTransition({update:function(){var j=K.defaultView,rt=j.navigation&&j.navigation.transition,Ht=K.fonts.status;s();var Qt=[];if(Ht==="loaded"&&(iy(K),K.fonts.status==="loading"&&Qt.push(K.fonts.ready)),Ht=Qt.length,t!==null)for(var ve=t.suspenseyImages,Z=0,V=0;V<ve.length;V++){var $=ve[V];if(!$.complete){var _t=$.getBoundingClientRect();if(0<_t.bottom&&0<_t.right&&_t.top<j.innerHeight&&_t.left<j.innerWidth){if(Z+=B0($),Z>Iu){Qt.length=Ht;break}$=new Promise(ay.bind($)),Qt.push($)}}}if(0<Qt.length)return j=Promise.race([Promise.all(Qt),new Promise(function(jt){return setTimeout(jt,500)})]).then(l,l),(rt?Promise.allSettled([rt.finished,j]):j).then(c,c);if(l(),rt)return rt.finished.then(c,c);c()},types:a});K.__reactViewTransition=ot;var vt=[];return ot.ready.then(function(){for(var j=K.documentElement.getAnimations({subtree:!0}),rt=0;rt<j.length;rt++){var Ht=j[rt],Qt=Ht.effect,ve=Qt.pseudoElement;if(ve!=null&&ve.startsWith("::view-transition")){vt.push(Ht),Ht=Qt.getKeyframes();for(var Z=ve=void 0,V=!0,$=0;$<Ht.length;$++){var _t=Ht[$],jt=_t.width;if(ve===void 0)ve=jt;else if(ve!==jt){V=!1;break}if(jt=_t.height,Z===void 0)Z=jt;else if(Z!==jt){V=!1;break}delete _t.width,delete _t.height,_t.transform==="none"&&delete _t.transform}V&&ve!==void 0&&Z!==void 0&&(Qt.setKeyframes(Ht),V=getComputedStyle(Qt.target,Qt.pseudoElement),V.width!==ve||V.height!==Z)&&(V=Ht[0],V.width=ve,V.height=Z,V=Ht[Ht.length-1],V.width=ve,V.height=Z,Qt.setKeyframes(Ht))}}g()},function(j){K.__reactViewTransition===ot&&(K.__reactViewTransition=null);try{typeof j=="object"&&j!==null&&j.name==="InvalidStateError"&&(j.message==="View transition was skipped because document visibility state is hidden."||j.message==="Skipping view transition because document visibility state has become hidden."||j.message==="Skipping view transition because viewport size changed."||j.message==="Transition was aborted because of invalid state")&&(j=null),j!==null&&P(j)}finally{s(),l(),g()}}),ot.finished.finally(function(){for(var j=0;j<vt.length;j++)vt[j].cancel();K.__reactViewTransition===ot&&(K.__reactViewTransition=null),R()}),ot}catch{return s(),l(),g(),null}}function ks(t,n){this._scope=document.documentElement,this._selector="::view-transition-"+t+"("+n+")"}ks.prototype.animate=function(t,n){return n=typeof n=="number"?{duration:n}:T({},n),n.pseudoElement=this._selector,this._scope.animate(t,n)},ks.prototype.getAnimations=function(){for(var t=this._scope,n=this._selector,a=t.getAnimations({subtree:!0}),s=[],l=0;l<a.length;l++){var c=a[l].effect;c!==null&&c.target===t&&c.pseudoElement===n&&s.push(a[l])}return s},ks.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function v0(t){return{name:t,group:new ks("group",t),imagePair:new ks("image-pair",t),old:new ks("old",t),new:new ks("new",t)}}function di(t){this._fragmentFiber=t,this._observers=this._eventListeners=null}di.prototype.addEventListener=function(t,n,a){var s=null,l=null;if(!(a!=null&&typeof a!="boolean"&&(s=a.signal||null,s!==null&&s.aborted))){this._eventListeners===null&&(this._eventListeners=[]);var c=this._eventListeners;if(S0(c,t,n,a)===-1){var g=this,R=n;a!=null&&typeof a!="boolean"&&a.once===!0&&(R=function(P){g.removeEventListener(t,n,a),typeof n=="function"?n.call(this,P):n.handleEvent(P)}),s!==null&&(l=g.removeEventListener.bind(g,t,n,a),s.addEventListener("abort",l,{once:!0}),l=s.removeEventListener.bind(s,"abort",l)),s=zr(a),c.push({type:t,listener:n,optionsOrUseCapture:a,attachedListener:R,cleanup:l}),_(this._fragmentFiber.child,!1,ry,t,R,s)}this._eventListeners=c}};function ry(t,n,a,s){return x(t).addEventListener(n,a,s),!1}di.prototype.removeEventListener=function(t,n,a){var s=this._eventListeners;if(s!==null&&(n=S0(s,t,n,a),n!==-1)){var l=s[n];a=l.attachedListener;var c=l.cleanup;l=zr(l.optionsOrUseCapture),_(this._fragmentFiber.child,!1,oy,t,a,l),s.splice(n,1),c!==null&&c()}};function oy(t,n,a,s){return x(t).removeEventListener(n,a,s),!1}function zr(t){return t!=null&&typeof t!="boolean"&&(t.once===!0||t.signal instanceof AbortSignal)?{capture:t.capture,passive:t.passive}:t}function x0(t){return t==null?"c=0":typeof t=="boolean"?"c="+(t?"1":"0"):"c="+(t.capture?"1":"0")}function S0(t,n,a,s){if(t.length===0)return-1;s=x0(s);for(var l=0;l<t.length;l++){var c=t[l];if(c.type===n&&c.listener===a&&x0(c.optionsOrUseCapture)===s)return l}return-1}di.prototype.dispatchEvent=function(t){var n=v(this._fragmentFiber);if(n===null)return!0;n=x(n);var a=this._eventListeners;if(a!==null&&0<a.length||!t.bubbles){var s=n.nodeType===9?n.createComment(""):document.createTextNode("");if(a)for(var l=0;l<a.length;l++){var c=a[l];s.addEventListener(c.type,c.attachedListener,zr(c.optionsOrUseCapture))}if(n.appendChild(s),t=s.dispatchEvent(t),a)for(l=0;l<a.length;l++)c=a[l],s.removeEventListener(c.type,c.attachedListener,zr(c.optionsOrUseCapture));return n.removeChild(s),t}return n.dispatchEvent(t)},di.prototype.focus=function(t){_(this._fragmentFiber.child,!0,M0,t,void 0,void 0)};function M0(t,n){return t.tag===6?!1:(t=x(t),xy(t,n))}di.prototype.focusLast=function(t){var n=[];_(this._fragmentFiber.child,!0,kh,n,void 0,void 0);for(var a=n.length-1;0<=a&&!M0(n[a],t);a--);};function kh(t,n){return n.push(t),!1}di.prototype.blur=function(){var t=v(this._fragmentFiber);t!==null&&(t=x(t),t=$o(t).activeElement,t!==null&&_(this._fragmentFiber.child,!1,ly,t,void 0,void 0))};function ly(t,n){return t.tag===6?!1:(t=x(t),t===n||t.contains(n)?(n.blur(),!0):!1)}di.prototype.observeUsing=function(t){this._observers===null&&(this._observers=new Set),this._observers.add(t),_(this._fragmentFiber.child,!1,uy,t,void 0,void 0)};function uy(t,n){return t.tag===6||(t=x(t),n.observe(t)),!1}di.prototype.unobserveUsing=function(t){var n=this._observers;if(n!==null&&n.has(t)){n.delete(t),_(this._fragmentFiber.child,!1,cy,t,void 0,void 0);for(var a=n=0;a<Bi.length;a++){var s=Bi[a];s.fragmentInstance===this&&s.observer===t?t.unobserve(s.instance):Bi[n++]=s}Bi.length=n}};function cy(t,n){return t.tag===6||(t=x(t),n.unobserve(t)),!1}var Bi=[],Xh=!1;function fy(t,n,a){Bi.push({fragmentInstance:t,observer:n,instance:a}),Xh||(Xh=!0,Sy(function(){Xh=!1;var s=Bi;Bi=[];for(var l=0;l<s.length;l++){var c=s[l];c.observer.unobserve(c.instance)}}))}di.prototype.getClientRects=function(){var t=[];return _(this._fragmentFiber.child,!1,hy,t,void 0,void 0),t};function hy(t,n){if(t.tag===6){t=t.stateNode;var a=t.ownerDocument.createRange();a.selectNodeContents(t),n.push.apply(n,a.getClientRects())}else t=x(t),n.push.apply(n,t.getClientRects());return!1}di.prototype.getRootNode=function(t){var n=v(this._fragmentFiber);return n===null?this:x(n).getRootNode(t)},di.prototype.compareDocumentPosition=function(t){var n=v(this._fragmentFiber);if(n===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var a=[];_(this._fragmentFiber.child,!1,kh,a,void 0,void 0);var s=x(n);if(a.length===0){if(a=s,M(this._fragmentFiber)){t:{for(n=this._fragmentFiber.return;n!==null;){if(n.tag===4){n=n.stateNode.containerInfo;break t}if(n.tag===3||n.tag===5||n.tag===27)break;n=n.return}n=null}n!=null&&(a=n)}n=this._fragmentFiber;var l=s=a.compareDocumentPosition(t);return a===t?l=Node.DOCUMENT_POSITION_CONTAINS:s&Node.DOCUMENT_POSITION_CONTAINED_BY&&(a=b(n)[1],a===null?l=Node.DOCUMENT_POSITION_PRECEDING:(t=x(a).compareDocumentPosition(t),l=t===0||t&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),l|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}n=x(a[0]),l=x(a[a.length-1]);var c=M(this._fragmentFiber)?n.parentElement:s;if(c==null)return Node.DOCUMENT_POSITION_DISCONNECTED;s=c.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_CONTAINED_BY,c=c.compareDocumentPosition(l)&Node.DOCUMENT_POSITION_CONTAINED_BY;var g=n.compareDocumentPosition(t),R=l.compareDocumentPosition(t),P=g&Node.DOCUMENT_POSITION_CONTAINED_BY||R&Node.DOCUMENT_POSITION_CONTAINED_BY;return R=s&&c&&g&Node.DOCUMENT_POSITION_FOLLOWING&&R&Node.DOCUMENT_POSITION_PRECEDING,n=s&&n===t||c&&l===t||P||R?Node.DOCUMENT_POSITION_CONTAINED_BY:!s&&n===t||!c&&l===t?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:g,n&Node.DOCUMENT_POSITION_DISCONNECTED||n&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||dy(n,this._fragmentFiber,a[0],a[a.length-1],t)?n:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function dy(t,n,a,s,l){var c=Ft(l);if(t&Node.DOCUMENT_POSITION_CONTAINED_BY){if(a=!!c)t:{for(;c!==null;){if(c.tag===7&&(c===n||c.alternate===n)){a=!0;break t}c=c.return}a=!1}return a}if(t&Node.DOCUMENT_POSITION_CONTAINS){if(c===null)return c=l.ownerDocument,l===c||l===c.documentElement||l===c.body;t:{for(c=n,n=v(n);c!==null;){if(!(c.tag!==5&&c.tag!==3&&c.tag!==27||c!==n&&c.alternate!==n)){c=!0;break t}c=c.return}c=!1}return c}return t&Node.DOCUMENT_POSITION_PRECEDING?((n=!!c)&&!(n=c===a)&&(n=z(a,c,F),n===null?n=!1:(_(n,!0,I,c,a),c=y,y=null,n=c!==null)),n):t&Node.DOCUMENT_POSITION_FOLLOWING?((n=!!c)&&!(n=c===s)&&(n=z(s,c,F),n===null?n=!1:(_(n,!0,L,c,s),c=y,U=y=null,n=c!==null)),n):!1}function y0(t,n){var a=t.ownerDocument.createRange();a.selectNodeContents(t),t=a.getBoundingClientRect(),window.scrollTo(window.scrollX+t.left,n?window.scrollY+t.top:window.scrollY+t.bottom-window.innerHeight)}di.prototype.scrollIntoView=function(t){if(typeof t=="object")throw Error(r(566));var n=[];_(this._fragmentFiber.child,!1,kh,n,void 0,void 0);var a=t!==!1;if(n.length===0){var s=b(this._fragmentFiber);if(s=a?s[1]||s[0]||v(this._fragmentFiber):s[0]||s[1],s===null)return;if(s.tag===6){t=x(s),y0(t,a);return}if(s=x(s),s.nodeType!==9){if(s.nodeType===11){a="host"in s?s.host:null,a!==null&&a.scrollIntoView(t);return}s.scrollIntoView(t)}}for(s=a?n.length-1:0;s!==(a?-1:n.length);){var l=n[s];l.tag===6?(l=x(l),y0(l,a)):x(l).scrollIntoView(t),s+=a?-1:1}};function py(t,n){return t=x(t),E0(t,n),!1}function E0(t,n){t.reactFragments==null&&(t.reactFragments=new Set),t.reactFragments.add(n)}function T0(t,n){var a=n._eventListeners;if(a!==null)for(var s=0;s<a.length;s++){var l=a[s];t.addEventListener(l.type,l.attachedListener,zr(l.optionsOrUseCapture))}t.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(c){for(var g=0,R=0;R<Bi.length;R++){var P=Bi[R];(P.fragmentInstance!==n||P.observer!==c||P.instance!==t)&&(Bi[g++]=P)}Bi.length=g,c.observe(t)}),E0(t,n))}function my(t,n){var a=n._eventListeners;if(a!==null)for(var s=0;s<a.length;s++){var l=a[s];t.removeEventListener(l.type,l.attachedListener,zr(l.optionsOrUseCapture))}t.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(c){typeof c.rootMargin=="string"?fy(n,c,t):c.unobserve(t)}),t.reactFragments!=null&&t.reactFragments.delete(n))}function qh(t){var n=t.firstChild;for(n&&n.nodeType===10&&(n=n.nextSibling);n;){var a=n;switch(n=n.nextSibling,a.nodeName){case"HTML":case"HEAD":case"BODY":qh(a),Dt(a);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(a.rel.toLowerCase()==="stylesheet")continue}t.removeChild(a)}}function gy(t,n,a,s){for(;t.nodeType===1;){var l=a;if(t.nodeName.toLowerCase()!==n.toLowerCase()){if(!s&&(t.nodeName!=="INPUT"||t.type!=="hidden"))break}else if(s){if(!t[wt])switch(n){case"meta":if(!t.hasAttribute("itemprop"))break;return t;case"link":if(c=t.getAttribute("rel"),c==="stylesheet"&&t.hasAttribute("data-precedence"))break;if(c!==l.rel||t.getAttribute("href")!==(l.href==null||l.href===""?null:l.href)||t.getAttribute("crossorigin")!==(l.crossOrigin==null?null:l.crossOrigin)||t.getAttribute("title")!==(l.title==null?null:l.title))break;return t;case"style":if(t.hasAttribute("data-precedence"))break;return t;case"script":if(c=t.getAttribute("src"),(c!==(l.src==null?null:l.src)||t.getAttribute("type")!==(l.type==null?null:l.type)||t.getAttribute("crossorigin")!==(l.crossOrigin==null?null:l.crossOrigin))&&c&&t.hasAttribute("async")&&!t.hasAttribute("itemprop"))break;return t;default:return t}}else if(n==="input"&&t.type==="hidden"){var c=l.name==null?null:""+l.name;if(l.type==="hidden"&&t.getAttribute("name")===c)return t}else return t;if(t=Ai(t.nextSibling),t===null)break}return null}function _y(t,n,a){if(n==="")return null;for(;t.nodeType!==3;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!a||(t=Ai(t.nextSibling),t===null))return null;return t}function b0(t,n){for(;t.nodeType!==8;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!n||(t=Ai(t.nextSibling),t===null))return null;return t}function Wh(t){return t.data==="$?"||t.data==="$~"}function Yh(t){return t.data==="$!"||t.data==="$?"&&t.ownerDocument.readyState!=="loading"}function vy(t,n){var a=t.ownerDocument;if(t.data==="$~")t._reactRetry=n;else if(t.data!=="$?"||a.readyState!=="loading")n();else{var s=function(){n(),a.removeEventListener("DOMContentLoaded",s)};a.addEventListener("DOMContentLoaded",s),t._reactRetry=s}}function Ai(t){for(;t!=null;t=t.nextSibling){var n=t.nodeType;if(n===1||n===3)break;if(n===8){if(n=t.data,n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"||n==="F!"||n==="F")break;if(n==="/$"||n==="/&")return null}}return t}var jh=null;function A0(t){t=t.nextSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="/$"||a==="/&"){if(n===0)return Ai(t.nextSibling);n--}else a!=="$"&&a!=="$!"&&a!=="$?"&&a!=="$~"&&a!=="&"||n++}t=t.nextSibling}return null}function R0(t){t=t.previousSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="$"||a==="$!"||a==="$?"||a==="$~"||a==="&"){if(n===0)return t;n--}else a!=="/$"&&a!=="/&"||n++}t=t.previousSibling}return null}function xy(t,n){function a(){s=!0}if(t.ownerDocument.activeElement===t)return!0;var s=!1;try{t.ownerDocument.addEventListener("focus",a,!0),(t.focus||HTMLElement.prototype.focus).call(t,n)}finally{t.ownerDocument.removeEventListener("focus",a,!0)}return s}function Sy(t){d0(function(){d0(function(n){return t(n)})})}function C0(t,n,a){switch(n=$o(a),t){case"html":if(t=n.documentElement,!t)throw Error(r(452));return t;case"head":if(t=n.head,!t)throw Error(r(453));return t;case"body":if(t=n.body,!t)throw Error(r(454));return t;default:throw Error(r(451))}}function N0(t,n,a){for(var s in a){var l=a[s];a.hasOwnProperty(s)&&l!=null&&We(t,n,s,null,ZM,l)}a.dangerouslySetInnerHTML!=null&&(t.textContent=""),t.onclick===Xi&&(t.onclick=null),Dt(t)}function Zh(t){for(var n=t.attributes;n.length;)t.removeAttributeNode(n[0]);Dt(t)}var Ri=new Map,w0=new Set;function tl(t){if(typeof t.getRootNode=="function"){var n=t.getRootNode();if(n.nodeType===9||n.nodeType===11)return n}return t.nodeType===9?t:t.ownerDocument}var Ta=Nt.d;Nt.d={f:My,r:yy,D:Ey,C:Ty,L:by,m:Ay,X:Cy,S:Ry,M:Ny};function My(){var t=Ta.f(),n=Ru();return t||n}function yy(t){var n=Zt(t);n!==null&&n.tag===5&&n.type==="form"?Ug(n):Ta.r(t)}var Br=typeof document>"u"?null:document;function D0(t,n,a){var s=Br;if(s&&typeof n=="string"&&n){var l=xi(n);l='link[rel="'+t+'"][href="'+l+'"]',typeof a=="string"&&(l+='[crossorigin="'+a+'"]'),w0.has(l)||(w0.add(l),t={rel:t,crossOrigin:a,href:n},s.querySelector(l)===null&&(n=s.createElement("link"),Bn(n,"link",t),zt(n),s.head.appendChild(n)))}}function Ey(t){Ta.D(t),D0("dns-prefetch",t,null)}function Ty(t,n){Ta.C(t,n),D0("preconnect",t,n)}function by(t,n,a){Ta.L(t,n,a);var s=Br;if(s&&t&&n){var l='link[rel="preload"][as="'+xi(n)+'"]';n==="image"&&a&&a.imageSrcSet?(l+='[imagesrcset="'+xi(a.imageSrcSet)+'"]',typeof a.imageSizes=="string"&&(l+='[imagesizes="'+xi(a.imageSizes)+'"]')):l+='[href="'+xi(t)+'"]';var c=l;switch(n){case"style":c=Fr(t);break;case"script":c=Hr(t)}if(!(Ri.has(c)||(t=T({rel:"preload",href:n==="image"&&a&&a.imageSrcSet?void 0:t,as:n},a),Ri.set(c,t),s.querySelector(l)!==null||n==="style"&&s.querySelector(el(c))||n==="script"&&s.querySelector(nl(c))))){var g=s.createElement("link");Bn(g,"link",t),n==="style"&&(g[Wt]=!0,g.onload=g.onerror=function(){Me(g)}),zt(g),s.head.appendChild(g)}}}function Ay(t,n){Ta.m(t,n);var a=Br;if(a&&t){var s=n&&typeof n.as=="string"?n.as:"script",l='link[rel="modulepreload"][as="'+xi(s)+'"][href="'+xi(t)+'"]',c=l;switch(s){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":c=Hr(t)}if(!Ri.has(c)&&(t=T({rel:"modulepreload",href:t},n),Ri.set(c,t),a.querySelector(l)===null)){switch(s){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(a.querySelector(nl(c)))return}s=a.createElement("link"),Bn(s,"link",t),zt(s),a.head.appendChild(s)}}}function Ry(t,n,a){Ta.S(t,n,a);var s=Br;if(s&&t){var l=pe(s).hoistableStyles,c=Fr(t);n=n||"default";var g=l.get(c);if(!g){var R={loading:0,preload:null};if(g=s.querySelector(el(c)))R.loading=5;else{t=T({rel:"stylesheet",href:t,"data-precedence":n},a),(a=Ri.get(c))&&Kh(t,a);var P=g=s.createElement("link");zt(P),Bn(P,"link",t),P._p=new Promise(function(K,ot){P.onload=K,P.onerror=ot}),P.addEventListener("load",function(){R.loading|=1}),P.addEventListener("error",function(){R.loading|=2}),R.loading|=4,Ou(g,n,s)}g={type:"stylesheet",instance:g,count:1,state:R},l.set(c,g)}}}function Cy(t,n){Ta.X(t,n);var a=Br;if(a&&t){var s=pe(a).hoistableScripts,l=Hr(t),c=s.get(l);c||(c=a.querySelector(nl(l)),c||(t=T({src:t,async:!0},n),(n=Ri.get(l))&&Qh(t,n),c=a.createElement("script"),zt(c),Bn(c,"link",t),a.head.appendChild(c)),c={type:"script",instance:c,count:1,state:null},s.set(l,c))}}function Ny(t,n){Ta.M(t,n);var a=Br;if(a&&t){var s=pe(a).hoistableScripts,l=Hr(t),c=s.get(l);c||(c=a.querySelector(nl(l)),c||(t=T({src:t,async:!0,type:"module"},n),(n=Ri.get(l))&&Qh(t,n),c=a.createElement("script"),zt(c),Bn(c,"link",t),a.head.appendChild(c)),c={type:"script",instance:c,count:1,state:null},s.set(l,c))}}function U0(t,n,a,s){var l=(l=kt.current)?tl(l):null;if(!l)throw Error(r(446));switch(t){case"meta":case"title":return null;case"style":return typeof a.precedence=="string"&&typeof a.href=="string"?(a=Fr(a.href),n=pe(l).hoistableStyles,s=n.get(a),s||(s={type:"style",instance:null,count:0,state:null},n.set(a,s)),s):{type:"void",instance:null,count:0,state:null};case"link":if(a.rel==="stylesheet"&&typeof a.href=="string"&&typeof a.precedence=="string"){t=Fr(a.href);var c=pe(l).hoistableStyles,g=c.get(t);if(g||(l=l.ownerDocument||l,g={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},c.set(t,g),(c=l.querySelector(el(t)))?c._p||(g.instance=c,g.state.loading=5):(c=Ri.get(t),c||(c={rel:"preload",as:"style",href:a.href,crossOrigin:a.crossOrigin,integrity:a.integrity,media:a.media,hrefLang:a.hrefLang,referrerPolicy:a.referrerPolicy},Ri.set(t,c)),wy(l,t,c,g.state))),n&&s===null)throw Error(r(528,""));return g}if(n&&s!==null)throw Error(r(529,""));return null;case"script":return n=a.async,a=a.src,typeof a=="string"&&n&&typeof n!="function"&&typeof n!="symbol"?(a=Hr(a),n=pe(l).hoistableScripts,s=n.get(a),s||(s={type:"script",instance:null,count:0,state:null},n.set(a,s)),s):{type:"void",instance:null,count:0,state:null};default:throw Error(r(444,t))}}function Fr(t){return'href="'+xi(t)+'"'}function el(t){return'link[rel="stylesheet"]['+t+"]"}function L0(t){return T({},t,{"data-precedence":t.precedence,precedence:null})}function wy(t,n,a,s){if(n=t.querySelector('link[rel="preload"][as="style"]['+n+"]")){if(n[Wt]!==!0){s.loading=1;return}}else n=t.createElement("link"),n[Wt]=!0,n.onload=n.onerror=Me.bind(null,n),Bn(n,"link",a),zt(n),t.head.appendChild(n);s.preload=n,n.addEventListener("load",function(){return s.loading|=1}),n.addEventListener("error",function(){return s.loading|=2})}function Hr(t){return'[src="'+xi(t)+'"]'}function nl(t){return"script[async]"+t}function O0(t,n,a){if(n.count++,n.instance===null)switch(n.type){case"style":var s=t.querySelector('style[data-href~="'+xi(a.href)+'"]');if(s)return n.instance=s,zt(s),s;var l=T({},a,{"data-href":a.href,"data-precedence":a.precedence,href:null,precedence:null});return s=(t.ownerDocument||t).createElement("style"),zt(s),Bn(s,"style",l),Ou(s,a.precedence,t),n.instance=s;case"stylesheet":l=Fr(a.href);var c=t.querySelector(el(l));if(c)return n.state.loading|=4,n.instance=c,zt(c),c;s=L0(a),(l=Ri.get(l))&&Kh(s,l),c=(t.ownerDocument||t).createElement("link"),zt(c);var g=c;return g._p=new Promise(function(R,P){g.onload=R,g.onerror=P}),Bn(c,"link",s),n.state.loading|=4,Ou(c,a.precedence,t),n.instance=c;case"script":return c=Hr(a.src),(l=t.querySelector(nl(c)))?(n.instance=l,zt(l),l):(s=a,(l=Ri.get(c))&&(s=T({},a),Qh(s,l)),t=t.ownerDocument||t,l=t.createElement("script"),zt(l),Bn(l,"link",s),t.head.appendChild(l),n.instance=l);case"void":return null;default:throw Error(r(443,n.type))}else n.type==="stylesheet"&&(n.state.loading&4)===0&&(s=n.instance,n.state.loading|=4,Ou(s,a.precedence,t));return n.instance}function Ou(t,n,a){for(var s=a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),l=s.length?s[s.length-1]:null,c=l,g=0;g<s.length;g++){var R=s[g];if(R.dataset.precedence===n)c=R;else if(c!==l)break}c?c.parentNode.insertBefore(t,c.nextSibling):(n=a.nodeType===9?a.head:a,n.insertBefore(t,n.firstChild))}function Kh(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.title==null&&(t.title=n.title)}function Qh(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.integrity==null&&(t.integrity=n.integrity)}var Pu=null;function P0(t,n,a){if(Pu===null){var s=new Map,l=Pu=new Map;l.set(a,s)}else l=Pu,s=l.get(a),s||(s=new Map,l.set(a,s));if(s.has(t))return s;for(s.set(t,null),a=a.getElementsByTagName(t),l=0;l<a.length;l++){var c=a[l];if(!(c[wt]||c[Tn]||t==="link"&&c.getAttribute("rel")==="stylesheet")&&c.namespaceURI!=="http://www.w3.org/2000/svg"){var g=c.getAttribute(n)||"";g=t+g;var R=s.get(g);R?R.push(c):s.set(g,[c])}}return s}function Jh(t,n,a){t=t.ownerDocument||t,t.head.insertBefore(a,n==="title"?t.querySelector("head > title"):null)}function Dy(t,n,a){if(a===1||n.itemProp!=null)return!1;switch(t){case"meta":case"title":return!0;case"style":if(typeof n.precedence!="string"||typeof n.href!="string"||n.href==="")break;return!0;case"link":if(typeof n.rel!="string"||typeof n.href!="string"||n.href===""||n.onLoad||n.onError)break;return n.rel==="stylesheet"?(t=n.disabled,typeof n.precedence=="string"&&t==null):!0;case"script":if(n.async&&typeof n.async!="function"&&typeof n.async!="symbol"&&!n.onLoad&&!n.onError&&n.src&&typeof n.src=="string")return!0}return!1}function I0(t,n){return t==="img"&&n.src!=null&&n.src!==""&&n.onLoad==null&&n.loading!=="lazy"}function z0(t){return!(t.type==="stylesheet"&&(t.state.loading&3)===0)}function B0(t){return(t.width||100)*(t.height||100)*(typeof devicePixelRatio=="number"?devicePixelRatio:1)*.25}function F0(t,n){typeof n.decode=="function"&&(t.imgCount++,n.complete||(t.imgBytes+=B0(n),t.suspenseyImages.push(n)),t=Oy.bind(t),n.decode().then(t,t))}function Uy(t,n,a,s){if(a.type==="stylesheet"&&(typeof s.media!="string"||matchMedia(s.media).matches!==!1)&&(a.state.loading&4)===0){if(a.instance===null){var l=Fr(s.href),c=n.querySelector(el(l));if(c){n=c._p,n!==null&&typeof n=="object"&&typeof n.then=="function"&&(t.count++,t=il.bind(t),n.then(t,t)),a.state.loading|=4,a.instance=c,zt(c);return}c=n.ownerDocument||n,s=L0(s),(l=Ri.get(l))&&Kh(s,l),c=c.createElement("link"),zt(c);var g=c;g._p=new Promise(function(R,P){g.onload=R,g.onerror=P}),Bn(c,"link",s),a.instance=c}t.stylesheets===null&&(t.stylesheets=new Map),t.stylesheets.set(a,n),(n=a.state.preload)&&(a.state.loading&3)===0&&(t.count++,a=il.bind(t),n.addEventListener("load",a),n.addEventListener("error",a))}}var Iu=0;function Ly(t,n){return t.stylesheets&&t.count===0&&Bu(t,t.stylesheets),0<t.count||0<t.imgCount?function(a){var s=setTimeout(function(){if(t.stylesheets&&Bu(t,t.stylesheets),t.unsuspend){var c=t.unsuspend;t.unsuspend=null,c()}},6e4+n);0<t.imgBytes&&Iu===0&&(Iu=62500*QM());var l=setTimeout(function(){if(t.waitingForImages=!1,t.count===0&&(t.stylesheets&&Bu(t,t.stylesheets),t.unsuspend)){var c=t.unsuspend;t.unsuspend=null,c()}},(t.imgBytes>Iu?50:800)+n);return t.unsuspend=a,function(){t.unsuspend=null,clearTimeout(s),clearTimeout(l)}}:null}function H0(t){if(t.count===0&&(t.imgCount===0||!t.waitingForImages)){if(t.stylesheets)Bu(t,t.stylesheets);else if(t.unsuspend){var n=t.unsuspend;t.unsuspend=null,n()}}}function il(){this.count--,H0(this)}function Oy(){this.imgCount--,H0(this)}var zu=null;function Bu(t,n){t.stylesheets=null,t.unsuspend!==null&&(t.count++,zu=new Map,n.forEach(Py,t),zu=null,il.call(t))}function Py(t,n){if(!(n.state.loading&4)){var a=zu.get(t);if(a)var s=a.get(null);else{a=new Map,zu.set(t,a);for(var l=t.querySelectorAll("link[data-precedence],style[data-precedence]"),c=0;c<l.length;c++){var g=l[c];(g.nodeName==="LINK"||g.getAttribute("media")!=="not all")&&(a.set(g.dataset.precedence,g),s=g)}s&&a.set(null,s)}l=n.instance,g=l.getAttribute("data-precedence"),c=a.get(g)||s,c===s&&a.set(null,l),a.set(g,l),this.count++,s=il.bind(this),l.addEventListener("load",s),l.addEventListener("error",s),c?c.parentNode.insertBefore(l,c.nextSibling):(t=t.nodeType===9?t.head:t,t.insertBefore(l,t.firstChild)),n.state.loading|=4}}var Gr={$$typeof:at,Provider:null,Consumer:null,_currentValue:xe,_currentValue2:xe,_threadCount:0};function Iy(t,n,a,s,l,c,g,R,P){this.tag=1,this.containerInfo=t,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=nr(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=nr(0),this.hiddenUpdates=nr(null),this.identifierPrefix=s,this.onUncaughtError=l,this.onCaughtError=c,this.onRecoverableError=g,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=P,this.transitionTypes=null,this.incompleteTransitions=new Map}function G0(t,n,a,s,l,c,g,R,P,K,ot,vt){return t=new Iy(t,n,a,g,P,K,ot,vt,R),n=1,c===!0&&(n|=24),c=Qn(3,null,null,n),t.current=c,c.stateNode=t,n=df(),n.refCount++,t.pooledCache=n,n.refCount++,c.memoizedState={element:s,isDehydrated:a,cache:n},_f(c),t}function V0(t){return t?(t=dr,t):dr}function k0(t,n,a,s,l,c){l=V0(l),s.context===null?s.context=l:s.pendingContext=l,s=Wa(n),s.payload={element:a},c=c===void 0?null:c,c!==null&&(s.callback=c),a=Ya(t,s,n),a!==null&&(ei(a,t,n),Oo(a,t,n))}function X0(t,n){if(t=t.memoizedState,t!==null&&t.dehydrated!==null){var a=t.retryLane;t.retryLane=a!==0&&a<n?a:n}}function $h(t,n){X0(t,n),(t=t.alternate)&&X0(t,n)}function q0(t){if(t.tag===13||t.tag===31){var n=As(t,67108864);n!==null&&ei(n,t,67108864),$h(t,67108864)}}function W0(t){if(t.tag===13||t.tag===31){var n=hi();n=_o(n);var a=As(t,n);a!==null&&ei(a,t,n),$h(t,n)}}var Vr=!0;function zy(t,n,a,s){var l=yt.T;yt.T=null;var c=Nt.p;try{Nt.p=2,td(t,n,a,s)}finally{Nt.p=c,yt.T=l}}function By(t,n,a,s){var l=yt.T;yt.T=null;var c=Nt.p;try{Nt.p=8,td(t,n,a,s)}finally{Nt.p=c,yt.T=l}}function td(t,n,a,s){if(Vr){var l=ed(s);if(l===null)Ph(t,n,s,Fu,a),j0(t,s);else if(Hy(l,t,n,a,s))s.stopPropagation();else if(j0(t,s),n&4&&-1<Fy.indexOf(t)){for(;l!==null;){var c=Zt(l);if(c!==null)switch(c.tag){case 3:if(c=c.stateNode,c.current.memoizedState.isDehydrated){var g=Di(c.pendingLanes);if(g!==0){var R=c;for(R.pendingLanes|=2,R.entangledLanes|=2;g;){var P=1<<31-Yt(g);R.entanglements[1]|=P,g&=~P}ta(c),(Be&6)===0&&(Tu=dt()+500,Ko(0))}}break;case 31:case 13:R=As(c,2),R!==null&&ei(R,c,2),Ru(),$h(c,2)}if(c=ed(s),c===null&&Ph(t,n,s,Fu,a),c===l)break;l=c}l!==null&&s.stopPropagation()}else Ph(t,n,s,null,a)}}function ed(t){return t=Fc(t),nd(t)}var Fu=null;function nd(t){if(Fu=null,t=Ft(t),t!==null){var n=f(t);if(n===null)t=null;else{var a=n.tag;if(a===13){if(t=h(n),t!==null)return t;t=null}else if(a===31){if(t=d(n),t!==null)return t;t=null}else if(a===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;t=null}else n!==t&&(t=null)}}return Fu=t,null}function Y0(t){switch(t){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(gt()){case Lt:return 2;case H:return 8;case mt:case pt:return 32;case Ot:return 268435456;default:return 32}default:return 32}}var id=!1,ss=null,rs=null,os=null,al=new Map,sl=new Map,ls=[],Fy="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function j0(t,n){switch(t){case"focusin":case"focusout":ss=null;break;case"dragenter":case"dragleave":rs=null;break;case"mouseover":case"mouseout":os=null;break;case"pointerover":case"pointerout":al.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":sl.delete(n.pointerId)}}function rl(t,n,a,s,l,c){return t===null||t.nativeEvent!==c?(t={blockedOn:n,domEventName:a,eventSystemFlags:s,nativeEvent:c,targetContainers:[l]},n!==null&&(n=Zt(n),n!==null&&q0(n)),t):(t.eventSystemFlags|=s,n=t.targetContainers,l!==null&&n.indexOf(l)===-1&&n.push(l),t)}function Hy(t,n,a,s,l){switch(n){case"focusin":return ss=rl(ss,t,n,a,s,l),!0;case"dragenter":return rs=rl(rs,t,n,a,s,l),!0;case"mouseover":return os=rl(os,t,n,a,s,l),!0;case"pointerover":var c=l.pointerId;return al.set(c,rl(al.get(c)||null,t,n,a,s,l)),!0;case"gotpointercapture":return c=l.pointerId,sl.set(c,rl(sl.get(c)||null,t,n,a,s,l)),!0}return!1}function Z0(t){var n=Ft(t.target);if(n!==null){var a=f(n);if(a!==null){if(n=a.tag,n===13){if(n=h(a),n!==null){t.blockedOn=n,bl(t.priority,function(){W0(a)});return}}else if(n===31){if(n=d(a),n!==null){t.blockedOn=n,bl(t.priority,function(){W0(a)});return}}else if(n===3&&a.stateNode.current.memoizedState.isDehydrated){t.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}t.blockedOn=null}function Hu(t){if(t.blockedOn!==null)return!1;for(var n=t.targetContainers;0<n.length;){var a=ed(t.nativeEvent);if(a===null){a=t.nativeEvent;var s=new a.constructor(a.type,a);Bc=s,a.target.dispatchEvent(s),Bc=null}else return n=Zt(a),n!==null&&q0(n),t.blockedOn=a,!1;n.shift()}return!0}function K0(t,n,a){Hu(t)&&a.delete(n)}function Gy(){id=!1,ss!==null&&Hu(ss)&&(ss=null),rs!==null&&Hu(rs)&&(rs=null),os!==null&&Hu(os)&&(os=null),al.forEach(K0),sl.forEach(K0)}function Gu(t,n){t.blockedOn===n&&(t.blockedOn=null,id||(id=!0,o.unstable_scheduleCallback(o.unstable_NormalPriority,Gy)))}var Vu=null;function Q0(t){Vu!==t&&(Vu=t,o.unstable_scheduleCallback(o.unstable_NormalPriority,function(){Vu===t&&(Vu=null);for(var n=0;n<t.length;n+=3){var a=t[n],s=t[n+1],l=t[n+2];if(typeof s!="function"){if(nd(s||a)===null)continue;break}var c=Zt(a);c!==null&&(t.splice(n,3),n-=3,Bf(c,{pending:!0,data:l,method:a.method,action:s},s,l))}}))}function kr(t){function n(P){return Gu(P,t)}ss!==null&&Gu(ss,t),rs!==null&&Gu(rs,t),os!==null&&Gu(os,t),al.forEach(n),sl.forEach(n);for(var a=0;a<ls.length;a++){var s=ls[a];s.blockedOn===t&&(s.blockedOn=null)}for(;0<ls.length&&(a=ls[0],a.blockedOn===null);)Z0(a),a.blockedOn===null&&ls.shift();if(a=(t.ownerDocument||t).$$reactFormReplay,a!=null)for(s=0;s<a.length;s+=3){var l=a[s],c=a[s+1],g=l[Ln]||null;if(typeof c=="function")g||Q0(a);else if(g){var R=null;if(c&&c.hasAttribute("formAction")){if(l=c,g=c[Ln]||null)R=g.formAction;else if(nd(l)!==null)continue}else R=g.action;typeof R=="function"?a[s+1]=R:(a.splice(s,3),s-=3),Q0(a)}}}function J0(){function t(c){c.canIntercept&&c.info==="react-transition"&&c.intercept({handler:function(){return new Promise(function(g){return l=g})},focusReset:"manual",scroll:"manual"})}function n(){l!==null&&(l(),l=null),s||setTimeout(a,20)}function a(){if(!s&&!navigation.transition){var c=navigation.currentEntry;c&&c.url!=null&&navigation.navigate(c.url,{state:c.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var s=!1,l=null;return navigation.addEventListener("navigate",t),navigation.addEventListener("navigatesuccess",n),navigation.addEventListener("navigateerror",n),setTimeout(a,100),function(){s=!0,navigation.removeEventListener("navigate",t),navigation.removeEventListener("navigatesuccess",n),navigation.removeEventListener("navigateerror",n),l!==null&&(l(),l=null)}}}function ad(t){this._internalRoot=t}ku.prototype.render=ad.prototype.render=function(t){var n=this._internalRoot;if(n===null)throw Error(r(409));var a=n.current,s=hi();k0(a,s,t,n,null,null)},ku.prototype.unmount=ad.prototype.unmount=function(){var t=this._internalRoot;if(t!==null){this._internalRoot=null;var n=t.containerInfo;k0(t.current,2,null,t,null,null),Ru(),n[C]=null}};function ku(t){this._internalRoot=t}ku.prototype.unstable_scheduleHydration=function(t){if(t){var n=vo();t={blockedOn:null,target:t,priority:n};for(var a=0;a<ls.length&&n!==0&&n<ls[a].priority;a++);ls.splice(a,0,t),a===0&&Z0(t)}};var $0=e.version;if($0!=="19.3.1")throw Error(r(527,$0,"19.3.1"));Nt.findDOMNode=function(t){var n=t._reactInternals;if(n===void 0)throw typeof t.render=="function"?Error(r(188)):(t=Object.keys(t).join(","),Error(r(268,t)));return t=p(n),t=t!==null?S(t):null,t=t===null?null:t.stateNode,t};var Vy={bundleType:0,version:"19.3.1",rendererPackageName:"react-dom",currentDispatcherRef:yt,reconcilerVersion:"19.3.1"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var Xu=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Xu.isDisabled&&Xu.supportsFiber)try{Jt=Xu.inject(Vy),ae=Xu}catch{}}return ll.createRoot=function(t,n){if(!u(t))throw Error(r(299));var a=!1,s="",l=Vg,c=kg,g=Xg;return n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(s=n.identifierPrefix),n.onUncaughtError!==void 0&&(l=n.onUncaughtError),n.onCaughtError!==void 0&&(c=n.onCaughtError),n.onRecoverableError!==void 0&&(g=n.onRecoverableError)),n=G0(t,1,!1,null,null,a,s,null,l,c,g,J0),t[C]=n.current,Oh(t),new ad(n)},ll.hydrateRoot=function(t,n,a){if(!u(t))throw Error(r(299));var s=!1,l="",c=Vg,g=kg,R=Xg,P=null;return a!=null&&(a.unstable_strictMode===!0&&(s=!0),a.identifierPrefix!==void 0&&(l=a.identifierPrefix),a.onUncaughtError!==void 0&&(c=a.onUncaughtError),a.onCaughtError!==void 0&&(g=a.onCaughtError),a.onRecoverableError!==void 0&&(R=a.onRecoverableError),a.formState!==void 0&&(P=a.formState)),n=G0(t,1,!0,n,a??null,s,l,P,c,g,R,J0),n.context=V0(null),a=n.current,s=hi(),s=_o(s),l=Wa(s),l.callback=null,Ya(a,l,s),a=s,n.current.lanes=a,Ia(n,a),ta(n),t[C]=n.current,Oh(t),new ku(n)},ll.version="19.3.1",ll}var uv;function Jy(){if(uv)return od.exports;uv=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(e){console.error(e)}}return o(),od.exports=Qy(),od.exports}var $y=Jy();class io extends Error{constructor(e,i={},r){super(e),this.chiTiet=i,this.status=r,this.name="LoiApi"}chiTiet;status;get khoa(){return this.chiTiet.khoa}get cho_ms(){return this.chiTiet.cho_ms}}async function sn(o,e={}){let i;try{i=await fetch(`/api/${o}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(e??{})})}catch{throw new io("Không kết nối được tới ProductPlanner. App còn chạy không?")}const r=await i.text();let u;try{u=r?JSON.parse(r):{}}catch{throw new io(`Phản hồi không đọc được (HTTP ${i.status})`,{},i.status)}if(u&&typeof u=="object"&&"error"in u&&u.error){const f=u,h={};throw typeof f.khoa=="string"&&(h.khoa=f.khoa),typeof f.cho_ms=="number"&&(h.cho_ms=f.cho_ms),f.chua_port===!0&&(h.chua_port=!0),f.can_xac_nhan===!0&&(h.can_xac_nhan=!0),typeof f.ma_loi=="number"&&(h.ma_loi=f.ma_loi),new io(String(f.error),h,i.status)}if(!i.ok)throw new io(`HTTP ${i.status}`,{},i.status);return u}const fn={trangThai:()=>sn("autozalo_trang_thai"),ketNoi:()=>sn("autozalo_ket_noi"),dangNhap:()=>sn("autozalo_dang_nhap"),batDauNghe:()=>sn("autozalo_bat_dau_nghe"),ngat:()=>sn("autozalo_ngat"),danhMuc:()=>sn("autozalo_danh_muc"),goi:o=>sn("autozalo_goi",o),huy:o=>sn("autozalo_huy",{id_goi:o}),poll:o=>sn("autozalo_poll",{since:o}),suKienList:(o={})=>sn("autozalo_su_kien_list",o),suKienXoa:()=>sn("autozalo_su_kien_xoa"),thongKe:()=>sn("autozalo_thong_ke"),nhatKy:()=>sn("autozalo_nhat_ky"),caiDatGet:()=>sn("autozalo_cai_dat_get"),caiDatSet:(o,e,i)=>sn("autozalo_cai_dat_set",{khoa:o,gia_tri:e,xac_nhan:i}),capNhatKiem:()=>sn("autozalo_cap_nhat_kiem"),capNhatLichSu:()=>sn("autozalo_cap_nhat_lich_su"),phieuPort:()=>sn("autozalo_phieu_port"),dongBoList:()=>sn("autozalo_dong_bo_list"),dongBoTin:(o,e,i)=>sn("autozalo_dong_bo_tin",{partition:o,truoc:e,so:i}),dongBoXoa:()=>sn("autozalo_dong_bo_xoa"),uiSettings:()=>sn("ui_settings"),uiSettingsSet:o=>sn("ui_settings_set",{values:o})},cv={minimumFractionDigits:1,maximumFractionDigits:1},ni=o=>o.toLocaleString("vi-VN"),tE=o=>o>=1048576?`${(o/1048576).toLocaleString("vi-VN",cv)} MB`:`${(o/1024).toLocaleString("vi-VN",cv)} KB`,ao=o=>`${o.slice(8,10)}/${o.slice(5,7)}`,eE=o=>{const e=new Date(o),i=r=>String(r).padStart(2,"0");return`${i(e.getHours())}:${i(e.getMinutes())} ${i(e.getDate())}/${i(e.getMonth()+1)}`},yc=o=>{if(o==null)return"?";const e=new Date(o),i=r=>String(r).padStart(2,"0");return`${i(e.getHours())}:${i(e.getMinutes())} ${i(e.getDate())}/${i(e.getMonth()+1)}/${e.getFullYear()}`},fd=50,nE=200,iE=3;function fv(o){const e=o["ui.azTenNhom"],i={};if(!e||typeof e!="object"||Array.isArray(e))return i;for(const[r,u]of Object.entries(e)){if(!/^\d{1,40}$/.test(r)||!u||typeof u!="object")continue;const{ten:f,luc:h}=u;typeof f=="string"&&f.trim()&&typeof h=="number"&&Number.isInteger(h)&&h>=0&&(i[r]={ten:f,luc:h})}return i}const mx=(o,e)=>e[o]?.ten??o,aE=o=>new Promise(e=>{setTimeout(e,o)});async function sE(o){for(let e=1;;e++)try{return(await fn.goi({ham:"getGroupInfo",tham_so:{groupId:o}})).ket_qua}catch(i){if(e<iE&&i instanceof io&&typeof i.cho_ms=="number"){await aE(i.cho_ms+50);continue}throw i}}async function rE(o,e,i){const r={...e};let u=0,f=0,h=null;const d=Math.ceil(o.length/fd);for(let m=0;m<o.length;m+=fd){const p=o.slice(m,m+fd);try{const S=await sE(p),_=S&&typeof S=="object"?S.gridInfoMap:void 0,v=_&&typeof _=="object"?_:{};for(const M of p){const b=v[M]?.name;typeof b=="string"&&b.trim()&&(r[M]={ten:[...b.trim()].slice(0,nE).join(""),luc:i},u++)}}catch(S){f++,f===1&&(h=S)}}if(d>0&&f===d)throw h;return{map:r,dien:u,tong:o.length}}function oE({nhom:o,map:e,dangNhap:i,onLuu:r}){const[u,f]=At.useState(!1),[h,d]=At.useState(""),[m,p]=At.useState(""),S=async v=>{const M=o.map(b=>b.thread_id).filter(b=>v||!e[b]);if(d(""),p(""),!M.length){d("Mọi nhóm đã có tên");return}f(!0);try{const b=await rE(M,e,Date.now());await r(b.map),d(`Đã điền ${b.dien}/${b.tong} tên`)}catch(b){p(b.message)}finally{f(!1)}},_=!i||u;return E.jsxs(E.Fragment,{children:[E.jsxs("div",{className:"dong",children:[E.jsx("span",{className:"sp",children:"Tên chỉ để hiển thị (Top 3 nhóm, Sự kiện trực tiếp); autozalo.db chỉ lưu groupID."}),E.jsx("button",{type:"button",className:"btn",disabled:_,onClick:()=>{S(!1)},children:"Lấy tên nhóm từ Zalo"}),E.jsx("button",{type:"button",className:"btn",disabled:_,onClick:()=>{S(!0)},children:"Lấy lại tất cả"})]}),!i&&E.jsx("div",{className:"muted",children:"Cần kết nối và đăng nhập Zalo"}),u&&E.jsx("div",{className:"muted",children:"Đang lấy tên nhóm…"}),h&&E.jsx("div",{className:"muted",role:"status",children:h}),m&&E.jsx("div",{className:"loi",role:"alert",children:m}),o.length?E.jsxs("table",{className:"bang-ten-nhom","aria-label":"Tên nhóm",children:[E.jsx("thead",{children:E.jsxs("tr",{children:[E.jsx("th",{children:"Group ID"}),E.jsx("th",{children:"Tên nhóm"}),E.jsx("th",{children:"Tin nhận"}),E.jsx("th",{children:"Lấy lúc"})]})}),E.jsx("tbody",{children:o.map(v=>{const M=e[v.thread_id];return E.jsxs("tr",{children:[E.jsx("td",{className:"mono",children:v.thread_id}),E.jsx("td",{children:M?M.ten:E.jsx("span",{className:"muted",children:"chưa có"})}),E.jsx("td",{children:ni(v.so_tin)}),E.jsx("td",{children:M?yc(M.luc):""})]},v.thread_id)})})]}):E.jsx("div",{className:"muted",children:"Chưa có nhóm nào có tin nhận."})]})}const hd=o=>o.trim().normalize("NFC");function lE({dm:o,cong:e,onDong:i,onDoiKhoa:r,nhom:u,tenNhom:f,dangNhap:h,onTenNhom:d}){const[m,p]=At.useState(null),[S,_]=At.useState(""),[v,M]=At.useState(null),[b,N]=At.useState(""),[x,y]=At.useState(!1),[U,I]=At.useState("");At.useEffect(()=>{fn.caiDatGet().then(p,B=>_(B.message))},[]);const L=B=>o?.ham.filter(q=>q.khoa===B).length??0,F=async(B,q,tt)=>{try{return p(await fn.caiDatSet(B,q,tt)),_(""),!0}catch(ht){return _(ht.message),!1}},z=async()=>{if(!x){y(!0),I("");return}y(!1);try{const B=await fn.dongBoXoa();I(`Đã xoá ${B.da_xoa.lan} lần đồng bộ, ${B.da_xoa.hoi_thoai} hội thoại, ${B.da_xoa.tin} tin`),_("")}catch(B){_(B.message)}},T=async B=>{await F(`mo_khoa.${B}`,!0,hd(b))&&(M(null),N(""),r())},D=async B=>{await F(`mo_khoa.${B}`,!1)&&r()},J=(B,q,tt,ht)=>E.jsxs("label",{className:"dong",children:[E.jsx("span",{className:"sp",children:q}),E.jsx("input",{defaultValue:tt,type:ht?"number":"text",className:ht?"o-so":"mono",onBlur:k=>{const at=k.target.value.trim();at!==String(tt)&&F(B,ht?Number(at):at)}},String(tt))]},B);return E.jsx("div",{className:"lop mo",onClick:B=>{B.target===B.currentTarget&&i()},children:E.jsxs("div",{className:"hop",role:"dialog","aria-modal":"true","aria-label":"Cài đặt AutoZalo",children:[E.jsx("h2",{children:"Cài đặt AutoZalo"}),E.jsx("div",{className:"muted",children:"Khoá theo nhóm (mức B). Mở một nhóm phải gõ đúng tên nhóm; nhóm Phá huỷ còn hỏi lại tên hàm ở mỗi lần gọi."}),S&&E.jsx("div",{className:"loi",role:"alert",children:S}),m?E.jsxs(E.Fragment,{children:[E.jsxs("div",{className:"dong",children:[E.jsx("button",{type:"button",role:"switch","aria-checked":"true","aria-label":"Đọc",className:"sw on",disabled:!0}),E.jsx("span",{className:"k",style:{background:"var(--doc)"},children:"Đọc"}),E.jsxs("span",{className:"sp",children:[L("doc")," hàm"]}),E.jsx("span",{className:"muted",children:"luôn mở"})]}),m.nhom_khoa.map(B=>{const q=m.mo_khoa[B.ma]===!0;return E.jsxs("div",{children:[E.jsxs("div",{className:"dong",children:[E.jsx("button",{type:"button",role:"switch","aria-checked":q,"aria-label":B.nhan,className:`sw${q?" on":""}`,onClick:()=>{q?D(B.ma):(M(v===B.ma?null:B.ma),N(""))}}),E.jsx("span",{className:"k",style:{background:`var(--${B.ma})`},children:B.nhan}),E.jsxs("span",{className:"sp",children:[L(B.ma)," hàm"]}),E.jsx("span",{className:"muted",children:q?"đang mở":"đang khoá"})]}),v===B.ma&&E.jsxs("div",{className:"go-ten",children:[E.jsxs("label",{htmlFor:`go-${B.ma}`,children:['Gõ đúng "',B.nhan,'" để mở nhóm này']}),E.jsx("input",{id:`go-${B.ma}`,autoComplete:"off",value:b,onChange:tt=>N(tt.target.value)}),E.jsx("button",{type:"button",className:"btn chinh",disabled:hd(b)!==hd(B.nhan),onClick:()=>{T(B.ma)},children:"Mở khoá"}),E.jsx("button",{type:"button",className:"btn",onClick:()=>M(null),children:"Thôi"})]})]},B.ma)}),E.jsx("h2",{className:"muc",children:"Giới hạn tần suất"}),J("gioi_han.moi_giay","Chung: số lời gọi mỗi giây",m.gioi_han.moi_giay,!0),J("gioi_han.don_toi_da","Chung: dồn tối đa",m.gioi_han.don_toi_da,!0),J("gioi_han.tra_sdt_moi_gio","Tra số điện thoại (findUser, findUserByUsername, getMultiUsersByPhones): lần mỗi giờ",m.gioi_han.tra_sdt_moi_gio,!0),E.jsx("h2",{className:"muc",children:"Chrome Automating"}),J("chrome.shortcut","Shortcut (trống = mặc định Auto\\automation_erp\\Automating - Chrome.lnk)",m.chrome.shortcut??"",!1),E.jsxs("div",{className:"dong",children:[E.jsx("span",{className:"sp",children:"Cổng CDP"}),E.jsx("input",{className:"o-so",value:e??9222,disabled:!0,readOnly:!0})]}),E.jsx("h2",{className:"muc",children:"Sự kiện"}),E.jsxs("div",{className:"dong",children:[E.jsx("button",{type:"button",role:"switch","aria-checked":m.luu_su_kien,"aria-label":"Lưu sự kiện",className:`sw${m.luu_su_kien?" on":""}`,onClick:()=>{F("luu_su_kien",!m.luu_su_kien)}}),E.jsx("span",{className:"sp",children:"Lưu sự kiện vào autozalo.db (giữ 30 ngày / 50.000 dòng)"})]}),E.jsx("h2",{className:"muc",children:"Đồng bộ từ điện thoại"}),E.jsxs("div",{className:"dong",children:[E.jsx("span",{className:"sp",children:"Dữ liệu syncMessages giữ trong autozalo.db tới khi xoá (không dựng lại được nếu điện thoại không còn tin)"}),E.jsx("button",{type:"button",className:`btn${x?" nguy":""}`,onClick:()=>{z()},children:x?"Bấm lần nữa để xoá":"Xoá dữ liệu đồng bộ"})]}),U&&E.jsx("div",{className:"muted",children:U})]}):E.jsx("div",{className:"muted trong",children:"Đang tải…"}),E.jsx("h2",{className:"muc",children:"Tên nhóm"}),E.jsx(oE,{nhom:u,map:f,dangNhap:h,onLuu:d}),E.jsx("div",{className:"nut-cuoi",children:E.jsx("button",{type:"button",className:"btn",onClick:i,children:"Đóng"})})]})})}const Xd=o=>`${o.slice(8,10)}/${o.slice(5,7)}/${o.slice(0,4)}`,hv=o=>`${Xd(o)} ${o.slice(11,16)}`,qu=o=>o?o.slice(0,7):"—";function uE({onDong:o,onDaKiem:e}){const[i,r]=At.useState(null),[u,f]=At.useState(!1),[h,d]=At.useState(""),[m,p]=At.useState(""),S=()=>fn.capNhatLichSu().then(r,N=>d(N.message));At.useEffect(()=>{S()},[]);const _=async()=>{f(!0),d(""),p("");try{await fn.capNhatKiem()}catch(N){d(N.message)}finally{await S(),f(!1),e()}},v=async()=>{d(""),p("");try{p((await fn.phieuPort()).tep)}catch(N){d(N.message)}},M=i?.lan_kiem??null,b=i?.moi_nhat??null;return E.jsx("div",{className:"lop mo",onClick:N=>{N.target===N.currentTarget&&o()},children:E.jsxs("div",{className:"hop",role:"dialog","aria-modal":"true","aria-label":"Cập nhật zca-js",children:[E.jsx("h2",{children:"Cập nhật zca-js"}),i?E.jsxs("div",{className:"meta",children:[E.jsx("span",{children:"Mốc đã port"}),E.jsx("b",{children:`${qu(i.moc.commit)} · ${i.moc.phien_ban}`}),E.jsx("span",{children:"Mới nhất trên main"}),E.jsx("b",{children:b?`${qu(b.head)} · ${Xd(b.head_luc)} · ${b.head_tieu_de}`:qu(M?.head)}),E.jsx("span",{children:"npm"}),E.jsx("b",{children:b?.npm??M?.npm??"—"}),E.jsx("span",{children:"Kiểm lần cuối"}),E.jsx("b",{children:M?`${hv(M.gio)} · ${M.tu_dong?"tự động":"bấm tay"} · ${M.ok?"xong":`lỗi: ${M.loi??""}`}`:"chưa kiểm"})]}):!h&&E.jsx("p",{className:"muted",children:"Đang tải…"}),i&&!M&&E.jsx("p",{className:"muted",children:"Chưa kiểm lần nào."}),i&&M?.ok&&M.head===i.moc.commit&&!b&&E.jsx("p",{className:"muted",children:"Không đổi — main vẫn ở mốc đã port."}),b&&E.jsxs(E.Fragment,{children:[E.jsx("h2",{className:"muc",children:`Commit mới (${b.tong_commit})`}),E.jsx("table",{children:E.jsx("tbody",{children:b.commit.map(N=>E.jsxs("tr",{children:[E.jsx("td",{children:E.jsx("code",{children:N.sha.slice(0,7)})}),E.jsx("td",{children:Xd(N.luc)}),E.jsx("td",{children:N.tieu_de})]},N.sha))})}),b.commit.length<b.tong_commit&&E.jsx("p",{className:"muted",children:`GitHub chỉ trả ${b.commit.length}/${b.tong_commit} commit`}),E.jsx("h2",{className:"muc",children:"File đổi → phần cần port lại"}),b.file.length?E.jsxs("table",{children:[E.jsx("thead",{children:E.jsxs("tr",{children:[E.jsx("th",{children:"File zca-js"}),E.jsx("th",{children:"Trạng thái"}),E.jsx("th",{children:"Ảnh hưởng"})]})}),E.jsx("tbody",{children:b.file.map(N=>E.jsxs("tr",{className:N.uu_tien?"uu-tien":void 0,children:[E.jsx("td",{children:E.jsx("code",{children:N.duong})}),E.jsx("td",{children:N.trang_thai}),E.jsx("td",{children:N.anh_huong})]},N.duong))})]}):E.jsx("p",{className:"muted",children:"Không có file nguồn nào đổi."}),b.cay_cat_bot&&E.jsx("p",{className:"muted",children:"GitHub cắt bớt cây file: danh sách có thể thiếu"})]}),i&&i.cac_lan.length>0&&E.jsxs("details",{children:[E.jsx("summary",{children:`Các lần kiểm có thay đổi (${i.cac_lan.length})`}),E.jsx("ul",{children:i.cac_lan.map((N,x)=>E.jsx("li",{children:`${N.gio?hv(N.gio):"—"} · ${qu(N.head)} · ${N.so_file} file`},x))})]}),h&&E.jsx("div",{className:"loi",role:"alert",children:h}),m&&E.jsx("p",{className:"muted",role:"status",children:`Đã lập phiếu: ${m}`}),E.jsxs("div",{className:"nut-cuoi",children:[E.jsx("button",{type:"button",className:"btn",disabled:u,onClick:()=>{_()},children:u?"Đang kiểm tra…":"Kiểm tra ngay"}),E.jsx("button",{type:"button",className:"btn chinh",disabled:!b?.file.length,onClick:()=>{v()},children:"Lập phiếu port"}),E.jsx("button",{type:"button",className:"btn",onClick:o,children:"Đóng"})]})]})})}const cE={xong:"xong",loi:"lỗi",huy:"đã huỷ"},fE=o=>`Lần gần nhất: ${yc(o.bat_dau)} · ${cE[o.trang_thai??""]??"?"} · ${o.so_hoi_thoai??0} hội thoại · ${o.so_tin??0} tin`;function hE({onDong:o}){const[e,i]=At.useState(null),[r,u]=At.useState(""),[f,h]=At.useState(null),[d,m]=At.useState([]),[p,S]=At.useState(!1),[_,v]=At.useState(!1);At.useEffect(()=>{fn.dongBoList().then(i,x=>u(x.message))},[]);const M=async(x,y)=>{v(!0);try{const U=await fn.dongBoTin(x,y);m(I=>y===void 0?U.items:[...I,...U.items]),S(U.con),u("")}catch(U){u(U.message)}finally{v(!1)}},b=x=>{h(x),m([]),S(!1),M(x)},N=d.length?d[d.length-1]:null;return E.jsx("div",{className:"lop mo",onClick:x=>{x.target===x.currentTarget&&o()},children:E.jsxs("div",{className:"hop rong",role:"dialog","aria-modal":"true","aria-label":"Dữ liệu đồng bộ",children:[E.jsx("h2",{children:"Dữ liệu đồng bộ từ điện thoại"}),e?.lan[0]&&E.jsx("div",{className:"muted",children:fE(e.lan[0])}),r&&E.jsx("div",{className:"loi",role:"alert",children:r}),e?e.hoi_thoai.length?E.jsxs("div",{className:"dong-bo",children:[E.jsx("ul",{className:"ds-ht",role:"listbox","aria-label":"Hội thoại đã đồng bộ",children:e.hoi_thoai.map(x=>E.jsxs("li",{role:"option","aria-selected":f===x.partition,className:f===x.partition?"on":"",onClick:()=>b(x.partition),children:[E.jsx("span",{className:"mono",children:x.thread_id??x.partition}),E.jsxs("span",{className:"muted",children:[x.thread_type==="group"?"Nhóm":"Cá nhân"," · ",x.so_tin," tin · ",yc(x.last_ts)]})]},x.partition))}),E.jsx("div",{className:"ds-tin","aria-label":"Tin đã đồng bộ",children:f?E.jsxs(E.Fragment,{children:[!d.length&&!_&&E.jsx("p",{className:"muted",children:"Không có tin."}),d.map(x=>E.jsxs("div",{className:"tin-db",children:[E.jsxs("div",{className:"muted",children:[yc(x.ts)," · ",E.jsx("span",{className:"mono",children:x.uid_from??"?"})]}),E.jsx("div",{children:x.content})]},x.khoa)),p&&N&&E.jsx("button",{type:"button",className:"btn",disabled:_,onClick:()=>{M(f,N.ts??void 0)},children:"Tải thêm"})]}):E.jsx("p",{className:"muted",children:"Chọn một hội thoại."})})]}):E.jsx("div",{className:"muted trong",children:"Chưa có dữ liệu đồng bộ. Chạy syncMessages (nhóm Phiên) để lấy tin từ điện thoại."}):E.jsx("div",{className:"muted trong",children:"Đang tải…"}),E.jsx("div",{className:"nut-cuoi",children:E.jsx("button",{type:"button",className:"btn",onClick:o,children:"Đóng"})})]})})}const gx={doc:"Đọc",gui:"Gửi tin/file",rieng:"Ghi riêng tư",cong_khai:"Ghi công khai",pha_huy:"Phá huỷ",phien:"Phiên",nang_cao:"Nâng cao",chrome:"Chrome đảm nhiệm"},dv=["Tin nhắn","Hội thoại","Nhóm & cộng đồng","Bình chọn · Ghi chú · Nhắc hẹn","Bạn bè & liên hệ","Hồ sơ & tài khoản","Kinh doanh","Sticker & GIF","Phiên & nâng cao"];function dE(o){const e=i=>o.filter(r=>r.trang_thai_ham===i).length;return`${o.length} hàm · ${e("chay")} chạy được · ${e("chua_port")} chưa port · ${e("khoa")} khoá · ${e("chrome")} Chrome đảm nhiệm`}function _x(o,e){const i=[];let r=0;for(let u=0;u<o.length;u++){const f=o[u];if(f==="="&&o[u+1]===">"){u++;continue}"<([{".includes(f)?r++:">)]}".includes(f)?r--:f===e&&r===0&&i.push(u)}return i}function vx(o){const e=[-1,..._x(o,","),o.length];return e.slice(1).map((i,r)=>o.slice(e[r]+1,i).trim()).filter(Boolean).map(pE)}function pE(o){const e=/^([A-Za-z_$][\w$]*)(\??)\s*(?::\s*([\s\S]*))?$/.exec(o);if(!e)return{ten:o,tuyChon:!1,kieu:"",macDinh:""};const i=e[3]??"",r=_x(i,"=")[0],[u,f]=r===void 0?[i.trim(),""]:[i.slice(0,r).trim(),i.slice(r+1).trim()];return{ten:e[1],tuyChon:e[2]==="?"||f!=="",kieu:u,macDinh:f}}function qd(o){const e=o.trim();return e==="boolean"?"chon_bool":/\bThreadType\b/.test(e)?"chon_thread":/AttachmentSource|filePath|Buffer/.test(e)?"tep":e==="number"?"so":e===""||/^string(\s*\|\s*string\[\])?$/.test(e)?"chu":"json"}const mE={User:0,Group:1};function gE(o,e,i={}){const r={},u=(f,h)=>{try{return r[f.ten]=JSON.parse(h),null}catch{return`JSON của ${f.ten} hỏng`}};for(const f of o){if(qd(f.kieu)==="tep"){const m=i[f.ten];if(typeof m=="string")return{thamSo:r,loi:m};m&&(r[f.ten]=m);continue}const h=(e[f.ten]??"").trim();if(h==="")continue;let d=null;switch(qd(f.kieu)){case"chon_bool":r[f.ten]=h==="true";break;case"chon_thread":r[f.ten]=mE[h]??Number(h);break;case"so":{const m=Number(h);Number.isFinite(m)?r[f.ten]=m:d=`${f.ten} phải là số`;break}case"chu":f.kieu.includes("[]")&&h.startsWith("[")?d=u(f,h):r[f.ten]=h;break;case"json":d=u(f,h);break}if(d)return{thamSo:r,loi:d}}return{thamSo:r,loi:null}}const pv=10;function _E(o){return new Promise((e,i)=>{const r=new FileReader;r.onload=()=>{const u=String(r.result);e({ten:o.name,mime:o.type||"application/octet-stream",base64:u.slice(u.indexOf(",")+1)})},r.onerror=()=>i(r.error),r.readAsDataURL(o)})}const vE=o=>`${Math.max(1,Math.round(o/1024)).toLocaleString("vi-VN")} KB`;function xE({ds:o,giaTri:e,onDoi:i,tep:r,onTep:u,phienTep:f}){const h=async(d,m)=>{if(!m){u(d,null);return}if(m.size>pv*1024*1024){u(d,`Tệp ${m.name} quá ${pv} MB`);return}try{u(d,await _E(m))}catch{u(d,`Không đọc được tệp ${m.name}`)}};return E.jsx("div",{className:"thamso",children:o.map(d=>{const m=`ts-${d.ten}`,p=e[d.ten]??"",S=M=>i({...e,[d.ten]:M.target.value}),_=d.macDinh?`(mặc định ${d.macDinh})`:"—";let v;switch(qd(d.kieu)){case"chon_bool":v=E.jsxs("select",{id:m,value:p,onChange:S,children:[E.jsx("option",{value:"",children:_}),E.jsx("option",{value:"false",children:"false"}),E.jsx("option",{value:"true",children:"true"})]});break;case"chon_thread":v=E.jsxs("select",{id:m,value:p,onChange:S,children:[E.jsx("option",{value:"",children:_}),E.jsx("option",{value:"User",children:"User"}),E.jsx("option",{value:"Group",children:"Group"})]});break;case"tep":{const M=r[d.ten];v=E.jsxs("div",{className:"o-tep",children:[E.jsx("input",{id:m,type:"file",onChange:b=>{h(d.ten,b.target.files?.[0])}},`${d.ten}-${f}`),typeof M=="string"?E.jsx("span",{className:"loi",role:"alert",children:M}):M&&E.jsxs("small",{className:"muted",children:[M.ten," · ",M.mime," · ",vE(M.base64.length*3/4)]})]});break}case"so":v=E.jsx("input",{id:m,type:"number",value:p,placeholder:d.macDinh,onChange:S});break;case"chu":v=E.jsx("input",{id:m,value:p,placeholder:d.macDinh||(d.kieu.includes("[]")?'chuỗi, hoặc mảng JSON ["…", "…"]':""),onChange:S});break;default:v=E.jsx("textarea",{id:m,rows:3,className:"mono",value:p,placeholder:`JSON — ${d.kieu}${d.macDinh?` = ${d.macDinh}`:""}`,onChange:S})}return E.jsxs(At.Fragment,{children:[E.jsxs("label",{htmlFor:m,children:[d.ten,d.tuyChon&&E.jsx("span",{className:"muted",children:" (tuỳ chọn)"}),E.jsxs("small",{className:"mono",children:[d.kieu,d.macDinh?` = ${d.macDinh}`:""]})]}),v]},d.ten)})})}const SE=[["tat","Tất cả"],["chay","Chạy được"],["chua_port","Chưa port"],["khoa","Đang khoá"]];function xx({ham:o}){return o.trang_thai_ham==="chay"?null:o.trang_thai_ham==="chua_port"?E.jsx("span",{className:"k chua-port",children:"Chưa port"}):E.jsx("span",{className:"k",style:{background:`var(--${o.khoa})`},children:gx[o.khoa]??o.khoa})}function ME({ham:o,chon:e,onChon:i,cuon:r,onCuon:u}){const[f,h]=At.useState(""),[d,m]=At.useState("tat"),[p,S]=At.useState(new Set),_=At.useRef(null),v=At.useRef(r);At.useEffect(()=>{_.current&&(_.current.scrollTop=v.current)},[]);const M=At.useMemo(()=>{const x=f.trim().toLowerCase();return o.filter(y=>(d==="tat"||y.trang_thai_ham===d)&&(!x||[y.ten,y.nhan,y.mo_ta,...y.endpoint].join(" ").toLowerCase().includes(x)))},[o,f,d]),b=[...dv,...new Set(o.map(x=>x.nhom).filter(x=>!dv.includes(x)))],N=x=>S(y=>{const U=new Set(y);return U.has(x)?U.delete(x):U.add(x),U});return E.jsxs(E.Fragment,{children:[E.jsxs("div",{className:"tim",children:[E.jsx("input",{placeholder:"Tìm hàm (tên, mô tả, endpoint)…","aria-label":"Tìm hàm",value:f,onChange:x=>h(x.target.value)}),E.jsx("div",{className:"loc",children:SE.map(([x,y])=>E.jsx("button",{type:"button",className:`btn${d===x?" on":""}`,"aria-pressed":d===x,onClick:()=>m(x),children:y},x))}),E.jsx("div",{className:"tong",children:dE(o)}),E.jsxs("div",{className:"tong",children:["đang hiện ",M.length]})]}),E.jsxs("div",{className:"ds",ref:_,role:"listbox","aria-label":"Hàm zca-js",onScroll:x=>u(x.currentTarget.scrollTop),children:[b.map(x=>{const y=M.filter(I=>I.nhom===x).sort((I,L)=>I.ten.localeCompare(L.ten));if(!y.length)return null;const U=!p.has(x);return E.jsxs("div",{role:"group","aria-label":x,children:[E.jsxs("button",{type:"button",className:"nhom","aria-expanded":U,onClick:()=>N(x),children:[E.jsx("span",{children:x}),E.jsxs("span",{children:[y.length," · ",y.filter(I=>I.trang_thai_ham==="chay").length," chạy được"]})]}),U&&y.map(I=>E.jsxs("div",{role:"option","aria-selected":I.ten===e,tabIndex:0,className:`ham${I.ten===e?" on":""}`,onClick:()=>i(I.ten),onKeyDown:L=>{(L.key==="Enter"||L.key===" ")&&(L.preventDefault(),i(I.ten))},children:[E.jsx("span",{className:"t mono",children:I.ten})," ",E.jsx(xx,{ham:I})]},I.ten))]},x)}),!M.length&&E.jsx("div",{className:"muted trong",children:"Không có hàm khớp."})]})]})}const yE={listen:"AutoZalo đọc khung WebSocket của tab chat.zalo.me qua CDP — xem Sự kiện trực tiếp.",login:"Đăng nhập ngay trong Chrome Automating: bấm Đăng nhập ở thanh trên.",loginQR:"Quét QR ngay trong Chrome Automating: bấm Đăng nhập ở thanh trên."};function EE({ham:o,form:e,onForm:i,tep:r,onTep:u,phienTep:f,dangChay:h,onChay:d,onHuy:m}){const[p,S]=At.useState(""),_=o.tham_so?vx(o.tham_so):[],v=o.can_xac_nhan&&o.trang_thai_ham==="chay",M=o.trang_thai_ham==="chay"&&(!v||p===o.ten)&&!h;return E.jsxs(E.Fragment,{children:[E.jsxs("div",{className:"the",children:[E.jsxs("div",{className:"dau-ham",children:[E.jsx("h1",{className:"mono",children:o.ten}),E.jsx(xx,{ham:o})]}),E.jsx("div",{children:o.nhan}),E.jsx("div",{className:"muted",children:o.mo_ta||"(zca-js không có mô tả)"}),E.jsxs("div",{className:"meta",children:[E.jsx("span",{children:"Nhóm"}),E.jsx("b",{children:o.nhom}),E.jsx("span",{children:"Nguồn zca-js"}),E.jsxs("b",{className:"mono",children:[o.nguon," · blob ",o.blob.slice(0,7)]}),E.jsx("span",{children:"Endpoint"}),E.jsx("b",{className:"mono",children:o.endpoint.length?o.endpoint.map(b=>E.jsx("div",{children:b},b)):"—"}),E.jsx("span",{children:"HTTP"}),E.jsxs("b",{children:[o.phuong_thuc.join("/")||"—",o.ma_hoa_tham_so?" · tham số mã hoá AES":""]})]}),o.trang_thai_ham==="chrome"&&E.jsxs("div",{className:"khoa chrome",children:[E.jsx("b",{children:"Chrome đảm nhiệm."})," ",yE[o.ten]??""]}),o.trang_thai_ham==="khoa"&&E.jsxs("div",{className:"khoa",children:[E.jsxs("b",{children:["Đang khoá — ",gx[o.khoa]??o.khoa,"."]})," ","Mở trong Cài đặt → Khoá theo nhóm (gõ tên nhóm để xác nhận). Không gửi gì tới Zalo."]}),o.trang_thai_ham==="chua_port"&&E.jsxs("div",{className:"khoa chua-port",children:[E.jsx("b",{children:"Chưa port."})," Hàm có trong zca-js nhưng AutoZalo chưa làm; không gửi gì tới Zalo."]})]}),E.jsxs("div",{className:"the",children:[E.jsx("h2",{children:"Tham số"}),_.length?E.jsx(xE,{ds:_,giaTri:e,onDoi:i,tep:r,onTep:u,phienTep:f}):E.jsx("div",{className:"muted",children:"Không có tham số."}),v&&E.jsxs("div",{className:"xac-nhan",children:[E.jsxs("label",{htmlFor:"xac-nhan",children:['Gõ đúng tên hàm "',o.ten,'" để chạy (nhóm Phá huỷ)']}),E.jsx("input",{id:"xac-nhan",className:"mono",autoComplete:"off",value:p,onChange:b=>S(b.target.value)})]}),E.jsxs("div",{className:"nut",children:[E.jsx("button",{type:"button",className:"btn chinh",disabled:!M,onClick:()=>d(v?p:void 0),children:"Chạy"}),h&&E.jsx("button",{type:"button",className:"btn",onClick:m,children:"Huỷ"}),E.jsx("button",{type:"button",className:"btn",disabled:h,onClick:()=>i({}),children:"Xoá form"})]})]})]})}const TE=o=>new Date(o).toLocaleTimeString("vi-VN",{hour12:!1});function bE({phien:o}){const[e,i]=At.useState(null),[r,u]=At.useState("");return At.useEffect(()=>{let f=!1;return fn.nhatKy().then(h=>{f||(i(h.items),u(""))},h=>{f||u(h.message)}),()=>{f=!0}},[o]),r?E.jsx("div",{className:"loi",role:"alert",children:r}):e?e.length?E.jsx("div",{className:"bang",children:E.jsxs("table",{children:[E.jsx("thead",{children:E.jsxs("tr",{children:[E.jsx("th",{children:"Lúc"}),E.jsx("th",{children:"Hàm"}),E.jsx("th",{children:"Kết quả"}),E.jsx("th",{children:"Mã lỗi"}),E.jsx("th",{children:"ms"}),E.jsx("th",{children:"Tham số"})]})}),E.jsx("tbody",{children:e.map(f=>E.jsxs("tr",{children:[E.jsx("td",{className:"mono",children:TE(f.luc)}),E.jsx("td",{className:"mono",children:f.ham}),E.jsx("td",{children:f.ket_qua}),E.jsx("td",{children:f.ma_loi??""}),E.jsx("td",{children:f.thoi_gian_ms??""}),E.jsx("td",{className:"mono",children:f.tham_so_rut_gon})]},f.id))})]})}):E.jsx("div",{className:"muted trong",children:"Chưa gọi hàm nào."}):E.jsx("div",{className:"muted trong",children:"Đang tải…"})}const AE=o=>String(Math.round(o/100)/10).replace(".",",");function RE(o){return o instanceof io&&o.cho_ms!==void 0?`${o.message}. Chờ ${AE(o.cho_ms)} s rồi chạy lại.`:o.message}function CE(o){switch(o.loai){case"dien_thoai":return o.chu;case"hoi_thoai":return`${o.tong} hội thoại`;case"tin":return`${o.tin} tin (${o.hoi_thoai}/${o.tong_hoi_thoai} hội thoại)`}}function NE({chay:o,phienNhatKy:e,tienTrinh:i=null}){const[r,u]=At.useState("kq"),f=(h,d)=>E.jsx("button",{type:"button",role:"tab","aria-selected":r===h,className:r===h?"on":"",onClick:()=>u(h),children:d});return E.jsxs(E.Fragment,{children:[E.jsxs("div",{className:"tab",role:"tablist",children:[f("kq","Kết quả"),f("nk","Nhật ký gọi")]}),r==="nk"?E.jsx(bE,{phien:e}):E.jsx(wE,{chay:o,tienTrinh:i})]})}function wE({chay:o,tienTrinh:e}){switch(o.loai){case"cho":return E.jsx("pre",{className:"muted",children:"Chọn một hàm rồi bấm Chạy."});case"dang_chay":return E.jsxs(E.Fragment,{children:[E.jsxs("pre",{className:"muted",children:["Đang chạy ",o.ham,"…"]}),o.ham==="syncMessages"&&e&&E.jsx("div",{className:"tien-trinh",role:"status",children:CE(e)})]});case"xong":return E.jsxs(E.Fragment,{children:[E.jsxs("div",{className:"dau-kq",children:[E.jsx("b",{className:"mono",children:o.ham})," · ",o.ms," ms"]}),E.jsx("pre",{children:JSON.stringify(o.ketQua,null,2)})]});case"loi":return E.jsxs(E.Fragment,{children:[E.jsx("div",{className:"dau-kq",children:E.jsx("b",{className:"mono",children:o.ham})}),E.jsx("div",{className:"loi",role:"alert",children:RE(o.loi)})]})}}const Ip="187",DE=0,mv=1,UE=2,mc=1,LE=2,pl=3,Zs=0,ai=1,wa=2,so=0,gl=1,gv=2,_v=3,vv=4,OE=5,no=100,PE=101,IE=102,zE=103,BE=104,FE=200,HE=201,GE=202,VE=203,Sx=204,Mx=205,kE=206,XE=207,qE=208,WE=209,YE=210,jE=211,ZE=212,KE=213,QE=214,Wd=0,Yd=1,jd=2,_l=3,Zd=4,Kd=5,Qd=6,Jd=7,yx=0,JE=1,$E=2,Ua=0,Ex=1,Tx=2,bx=3,Ax=4,Rx=5,Cx=6,Nx=7,wx=300,oo=301,vl=302,dd=303,pd=304,$d=1e3,Da=1001,tp=1002,Hn=1003,tT=1004,Wu=1005,ii=1006,md=1007,_s=1008,wi=1009,Dx=1010,Ux=1011,xl=1012,zp=1013,la=1014,sa=1015,ua=1016,Bp=1017,Fp=1018,lo=1020,Lx=35902,Ox=35899,Px=1021,Ix=1022,ra=1023,xs=1026,vs=1027,zx=1028,Hp=1029,Ks=1030,Gp=1031,Vp=1033,gc=33776,_c=33777,vc=33778,xc=33779,ep=35840,np=35841,ip=35842,ap=35843,sp=36196,rp=37492,op=37496,lp=37488,up=37489,Ec=37490,cp=37491,fp=37808,hp=37809,dp=37810,pp=37811,mp=37812,gp=37813,_p=37814,vp=37815,xp=37816,Sp=37817,Mp=37818,yp=37819,Ep=37820,Tp=37821,bp=36492,Ap=36494,Rp=36495,Cp=36283,Np=36284,Tc=36285,wp=36286,eT=3200,xv=0,nT=1,gs="",Ni="srgb",bc="srgb-linear",Ac="linear",Ye="srgb",gd=7680,iT=519,aT=512,sT=513,rT=514,Bx=515,oT=516,lT=517,Fx=518,Hx=519,uT=35044,Sv="300 es",ki=2e3,Rc=2001;function cT(o){for(let e=o.length-1;e>=0;--e)if(o[e]>=65535)return!0;return!1}function Cc(o){return document.createElementNS("http://www.w3.org/1999/xhtml",o)}function fT(){const o=Cc("canvas");return o.style.display="block",o}const Mv={};function yv(...o){const e="THREE."+o.shift();console.log(e,...o)}function Gx(o){const e=o[0];if(typeof e=="string"&&e.startsWith("TSL:")){const i=o[1];i&&i.isStackTrace?o[0]+=" "+i.getLocation():o[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return o}function fe(...o){o=Gx(o);const e="THREE."+o.shift();{const i=o[0];i&&i.isStackTrace?console.warn(i.getError(e)):console.warn(e,...o)}}function Fe(...o){o=Gx(o);const e="THREE."+o.shift();{const i=o[0];i&&i.isStackTrace?console.error(i.getError(e)):console.error(e,...o)}}function Sc(...o){const e=o.join(" ");e in Mv||(Mv[e]=!0,fe(...o))}function hT(o,e,i){return new Promise(function(r,u){function f(){switch(o.clientWaitSync(e,o.SYNC_FLUSH_COMMANDS_BIT,0)){case o.WAIT_FAILED:u();break;case o.TIMEOUT_EXPIRED:setTimeout(f,i);break;default:r()}}setTimeout(f,i)})}const dT={[Wd]:Wd,[jd]:Qd,[Zd]:Zd,[_l]:Kd,[Yd]:Yd,[Qd]:jd,[Jd]:Jd,[Kd]:_l};class Js{addEventListener(e,i){this._listeners===void 0&&(this._listeners={});const r=this._listeners;r[e]===void 0&&(r[e]=[]),r[e].indexOf(i)===-1&&r[e].push(i)}hasEventListener(e,i){const r=this._listeners;return r===void 0?!1:r[e]!==void 0&&r[e].indexOf(i)!==-1}removeEventListener(e,i){const r=this._listeners;if(r===void 0)return;const u=r[e];if(u!==void 0){const f=u.indexOf(i);f!==-1&&u.splice(f,1)}}dispatchEvent(e){const i=this._listeners;if(i===void 0)return;const r=i[e.type];if(r!==void 0){e.target=this;const u=r.slice(0);for(let f=0,h=u.length;f<h;f++)u[f].call(this,e);e.target=null}}}const Vn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],_d=Math.PI/180,Dp=180/Math.PI;function Sl(){const o=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(Vn[o&255]+Vn[o>>8&255]+Vn[o>>16&255]+Vn[o>>24&255]+"-"+Vn[e&255]+Vn[e>>8&255]+"-"+Vn[e>>16&15|64]+Vn[e>>24&255]+"-"+Vn[i&63|128]+Vn[i>>8&255]+"-"+Vn[i>>16&255]+Vn[i>>24&255]+Vn[r&255]+Vn[r>>8&255]+Vn[r>>16&255]+Vn[r>>24&255]).toLowerCase()}function De(o,e,i){return Math.max(e,Math.min(i,o))}function pT(o,e){return(o%e+e)%e}function vd(o,e,i){return(1-i)*o+i*e}function mT(o){return Math.pow(2,Math.floor(Math.log(o)/Math.LN2))}function kp(o){switch(o.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function gT(o,e){if(e.constructor===Float32Array)return o;const i=kp(e);if(i===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(o/i,-1)}function _T(o,e){if(e.constructor===Float32Array)return o;const i=kp(e);if(i===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(o*i)}const jp=class jp{constructor(e=0,i=0){this.x=e,this.y=i}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,i){return this.x=e,this.y=i,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const i=this.x,r=this.y,u=e.elements;return this.x=u[0]*i+u[3]*r+u[6],this.y=u[1]*i+u[4]*r+u[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,i){return this.x=De(this.x,e.x,i.x),this.y=De(this.y,e.y,i.y),this}clampScalar(e,i){return this.x=De(this.x,e,i),this.y=De(this.y,e,i),this}clampLength(e,i){const r=this.length();return this.divideScalar(r||1).multiplyScalar(De(r,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const r=this.dot(e)/i;return Math.acos(De(r,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,r=this.y-e.y;return i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this}lerpVectors(e,i,r){return this.x=e.x+(i.x-e.x)*r,this.y=e.y+(i.y-e.y)*r,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this}rotateAround(e,i){const r=Math.cos(i),u=Math.sin(i),f=this.x-e.x,h=this.y-e.y;return this.x=f*r-h*u+e.x,this.y=f*u+h*r+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};jp.prototype.isVector2=!0;let Pe=jp;class fo{constructor(e=0,i=0,r=0,u=1){this.isQuaternion=!0,this._x=e,this._y=i,this._z=r,this._w=u}static slerpFlat(e,i,r,u,f,h,d){let m=r[u+0],p=r[u+1],S=r[u+2],_=r[u+3],v=f[h+0],M=f[h+1],b=f[h+2],N=f[h+3];if(_!==N||m!==v||p!==M||S!==b){let x=m*v+p*M+S*b+_*N;x<0&&(v=-v,M=-M,b=-b,N=-N,x=-x);let y=1-d;if(x<.9995){const U=Math.acos(x),I=Math.sin(U);y=Math.sin(y*U)/I,d=Math.sin(d*U)/I,m=m*y+v*d,p=p*y+M*d,S=S*y+b*d,_=_*y+N*d}else{m=m*y+v*d,p=p*y+M*d,S=S*y+b*d,_=_*y+N*d;const U=1/Math.sqrt(m*m+p*p+S*S+_*_);m*=U,p*=U,S*=U,_*=U}}e[i]=m,e[i+1]=p,e[i+2]=S,e[i+3]=_}static multiplyQuaternionsFlat(e,i,r,u,f,h){const d=r[u],m=r[u+1],p=r[u+2],S=r[u+3],_=f[h],v=f[h+1],M=f[h+2],b=f[h+3];return e[i]=d*b+S*_+m*M-p*v,e[i+1]=m*b+S*v+p*_-d*M,e[i+2]=p*b+S*M+d*v-m*_,e[i+3]=S*b-d*_-m*v-p*M,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,i,r,u){return this._x=e,this._y=i,this._z=r,this._w=u,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,i=!0){const r=e._x,u=e._y,f=e._z,h=e._order,d=Math.cos,m=Math.sin,p=d(r/2),S=d(u/2),_=d(f/2),v=m(r/2),M=m(u/2),b=m(f/2);switch(h){case"XYZ":this._x=v*S*_+p*M*b,this._y=p*M*_-v*S*b,this._z=p*S*b+v*M*_,this._w=p*S*_-v*M*b;break;case"YXZ":this._x=v*S*_+p*M*b,this._y=p*M*_-v*S*b,this._z=p*S*b-v*M*_,this._w=p*S*_+v*M*b;break;case"ZXY":this._x=v*S*_-p*M*b,this._y=p*M*_+v*S*b,this._z=p*S*b+v*M*_,this._w=p*S*_-v*M*b;break;case"ZYX":this._x=v*S*_-p*M*b,this._y=p*M*_+v*S*b,this._z=p*S*b-v*M*_,this._w=p*S*_+v*M*b;break;case"YZX":this._x=v*S*_+p*M*b,this._y=p*M*_+v*S*b,this._z=p*S*b-v*M*_,this._w=p*S*_-v*M*b;break;case"XZY":this._x=v*S*_-p*M*b,this._y=p*M*_-v*S*b,this._z=p*S*b+v*M*_,this._w=p*S*_+v*M*b;break;default:fe("Quaternion: .setFromEuler() encountered an unknown order: "+h)}return i===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,i){const r=i/2,u=Math.sin(r);return this._x=e.x*u,this._y=e.y*u,this._z=e.z*u,this._w=Math.cos(r),this._onChangeCallback(),this}setFromRotationMatrix(e){const i=e.elements,r=i[0],u=i[4],f=i[8],h=i[1],d=i[5],m=i[9],p=i[2],S=i[6],_=i[10],v=r+d+_;if(v>0){const M=.5/Math.sqrt(v+1);this._w=.25/M,this._x=(S-m)*M,this._y=(f-p)*M,this._z=(h-u)*M}else if(r>d&&r>_){const M=2*Math.sqrt(1+r-d-_);this._w=(S-m)/M,this._x=.25*M,this._y=(u+h)/M,this._z=(f+p)/M}else if(d>_){const M=2*Math.sqrt(1+d-r-_);this._w=(f-p)/M,this._x=(u+h)/M,this._y=.25*M,this._z=(m+S)/M}else{const M=2*Math.sqrt(1+_-r-d);this._w=(h-u)/M,this._x=(f+p)/M,this._y=(m+S)/M,this._z=.25*M}return this._onChangeCallback(),this}setFromUnitVectors(e,i){let r=e.dot(i)+1;return r<1e-8?(r=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=r):(this._x=0,this._y=-e.z,this._z=e.y,this._w=r)):(this._x=e.y*i.z-e.z*i.y,this._y=e.z*i.x-e.x*i.z,this._z=e.x*i.y-e.y*i.x,this._w=r),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(De(this.dot(e),-1,1)))}rotateTowards(e,i){const r=this.angleTo(e);if(r===0)return this;const u=Math.min(1,i/r);return this.slerp(e,u),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,i){const r=e._x,u=e._y,f=e._z,h=e._w,d=i._x,m=i._y,p=i._z,S=i._w;return this._x=r*S+h*d+u*p-f*m,this._y=u*S+h*m+f*d-r*p,this._z=f*S+h*p+r*m-u*d,this._w=h*S-r*d-u*m-f*p,this._onChangeCallback(),this}slerp(e,i){let r=e._x,u=e._y,f=e._z,h=e._w,d=this.dot(e);d<0&&(r=-r,u=-u,f=-f,h=-h,d=-d);let m=1-i;if(d<.9995){const p=Math.acos(d),S=Math.sin(p);m=Math.sin(m*p)/S,i=Math.sin(i*p)/S,this._x=this._x*m+r*i,this._y=this._y*m+u*i,this._z=this._z*m+f*i,this._w=this._w*m+h*i,this._onChangeCallback()}else this._x=this._x*m+r*i,this._y=this._y*m+u*i,this._z=this._z*m+f*i,this._w=this._w*m+h*i,this.normalize();return this}slerpQuaternions(e,i,r){return this.copy(e).slerp(i,r)}random(){const e=2*Math.PI*Math.random(),i=2*Math.PI*Math.random(),r=Math.random(),u=Math.sqrt(1-r),f=Math.sqrt(r);return this.set(u*Math.sin(e),u*Math.cos(e),f*Math.sin(i),f*Math.cos(i))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,i=0){return this._x=e[i],this._y=e[i+1],this._z=e[i+2],this._w=e[i+3],this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._w,e}fromBufferAttribute(e,i){return this._x=e.getX(i),this._y=e.getY(i),this._z=e.getZ(i),this._w=e.getW(i),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Zp=class Zp{constructor(e=0,i=0,r=0){this.x=e,this.y=i,this.z=r}set(e,i,r){return r===void 0&&(r=this.z),this.x=e,this.y=i,this.z=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,i){return this.x=e.x*i.x,this.y=e.y*i.y,this.z=e.z*i.z,this}applyEuler(e){return this.applyQuaternion(Ev.setFromEuler(e))}applyAxisAngle(e,i){return this.applyQuaternion(Ev.setFromAxisAngle(e,i))}applyMatrix3(e){const i=this.x,r=this.y,u=this.z,f=e.elements;return this.x=f[0]*i+f[3]*r+f[6]*u,this.y=f[1]*i+f[4]*r+f[7]*u,this.z=f[2]*i+f[5]*r+f[8]*u,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const i=this.x,r=this.y,u=this.z,f=e.elements,h=1/(f[3]*i+f[7]*r+f[11]*u+f[15]);return this.x=(f[0]*i+f[4]*r+f[8]*u+f[12])*h,this.y=(f[1]*i+f[5]*r+f[9]*u+f[13])*h,this.z=(f[2]*i+f[6]*r+f[10]*u+f[14])*h,this}applyQuaternion(e){const i=this.x,r=this.y,u=this.z,f=e.x,h=e.y,d=e.z,m=e.w,p=2*(h*u-d*r),S=2*(d*i-f*u),_=2*(f*r-h*i);return this.x=i+m*p+h*_-d*S,this.y=r+m*S+d*p-f*_,this.z=u+m*_+f*S-h*p,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const i=this.x,r=this.y,u=this.z,f=e.elements;return this.x=f[0]*i+f[4]*r+f[8]*u,this.y=f[1]*i+f[5]*r+f[9]*u,this.z=f[2]*i+f[6]*r+f[10]*u,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,i){return this.x=De(this.x,e.x,i.x),this.y=De(this.y,e.y,i.y),this.z=De(this.z,e.z,i.z),this}clampScalar(e,i){return this.x=De(this.x,e,i),this.y=De(this.y,e,i),this.z=De(this.z,e,i),this}clampLength(e,i){const r=this.length();return this.divideScalar(r||1).multiplyScalar(De(r,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this}lerpVectors(e,i,r){return this.x=e.x+(i.x-e.x)*r,this.y=e.y+(i.y-e.y)*r,this.z=e.z+(i.z-e.z)*r,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,i){const r=e.x,u=e.y,f=e.z,h=i.x,d=i.y,m=i.z;return this.x=u*m-f*d,this.y=f*h-r*m,this.z=r*d-u*h,this}projectOnVector(e){const i=e.lengthSq();if(i===0)return this.set(0,0,0);const r=e.dot(this)/i;return this.copy(e).multiplyScalar(r)}projectOnPlane(e){return xd.copy(this).projectOnVector(e),this.sub(xd)}reflect(e){return this.sub(xd.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const r=this.dot(e)/i;return Math.acos(De(r,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,r=this.y-e.y,u=this.z-e.z;return i*i+r*r+u*u}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,i,r){const u=Math.sin(i)*e;return this.x=u*Math.sin(r),this.y=Math.cos(i)*e,this.z=u*Math.cos(r),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,i,r){return this.x=e*Math.sin(i),this.y=r,this.z=e*Math.cos(i),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this}setFromMatrixScale(e){const i=this.setFromMatrixColumn(e,0).length(),r=this.setFromMatrixColumn(e,1).length(),u=this.setFromMatrixColumn(e,2).length();return this.x=i,this.y=r,this.z=u,this}setFromMatrixColumn(e,i){return this.fromArray(e.elements,i*4)}setFromMatrix3Column(e,i){return this.fromArray(e.elements,i*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,i=Math.random()*2-1,r=Math.sqrt(1-i*i);return this.x=r*Math.cos(e),this.y=i,this.z=r*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Zp.prototype.isVector3=!0;let ct=Zp;const xd=new ct,Ev=new fo,Kp=class Kp{constructor(e,i,r,u,f,h,d,m,p){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,i,r,u,f,h,d,m,p)}set(e,i,r,u,f,h,d,m,p){const S=this.elements;return S[0]=e,S[1]=u,S[2]=d,S[3]=i,S[4]=f,S[5]=m,S[6]=r,S[7]=h,S[8]=p,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const i=this.elements,r=e.elements;return i[0]=r[0],i[1]=r[1],i[2]=r[2],i[3]=r[3],i[4]=r[4],i[5]=r[5],i[6]=r[6],i[7]=r[7],i[8]=r[8],this}extractBasis(e,i,r){return e.setFromMatrix3Column(this,0),i.setFromMatrix3Column(this,1),r.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const i=e.elements;return this.set(i[0],i[4],i[8],i[1],i[5],i[9],i[2],i[6],i[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const r=e.elements,u=i.elements,f=this.elements,h=r[0],d=r[3],m=r[6],p=r[1],S=r[4],_=r[7],v=r[2],M=r[5],b=r[8],N=u[0],x=u[3],y=u[6],U=u[1],I=u[4],L=u[7],F=u[2],z=u[5],T=u[8];return f[0]=h*N+d*U+m*F,f[3]=h*x+d*I+m*z,f[6]=h*y+d*L+m*T,f[1]=p*N+S*U+_*F,f[4]=p*x+S*I+_*z,f[7]=p*y+S*L+_*T,f[2]=v*N+M*U+b*F,f[5]=v*x+M*I+b*z,f[8]=v*y+M*L+b*T,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[3]*=e,i[6]*=e,i[1]*=e,i[4]*=e,i[7]*=e,i[2]*=e,i[5]*=e,i[8]*=e,this}determinant(){const e=this.elements,i=e[0],r=e[1],u=e[2],f=e[3],h=e[4],d=e[5],m=e[6],p=e[7],S=e[8];return i*h*S-i*d*p-r*f*S+r*d*m+u*f*p-u*h*m}invert(){const e=this.elements,i=e[0],r=e[1],u=e[2],f=e[3],h=e[4],d=e[5],m=e[6],p=e[7],S=e[8],_=S*h-d*p,v=d*m-S*f,M=p*f-h*m,b=i*_+r*v+u*M;if(b===0)return this.set(0,0,0,0,0,0,0,0,0);const N=1/b;return e[0]=_*N,e[1]=(u*p-S*r)*N,e[2]=(d*r-u*h)*N,e[3]=v*N,e[4]=(S*i-u*m)*N,e[5]=(u*f-d*i)*N,e[6]=M*N,e[7]=(r*m-p*i)*N,e[8]=(h*i-r*f)*N,this}transpose(){let e;const i=this.elements;return e=i[1],i[1]=i[3],i[3]=e,e=i[2],i[2]=i[6],i[6]=e,e=i[5],i[5]=i[7],i[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const i=this.elements;return e[0]=i[0],e[1]=i[3],e[2]=i[6],e[3]=i[1],e[4]=i[4],e[5]=i[7],e[6]=i[2],e[7]=i[5],e[8]=i[8],this}setUvTransform(e,i,r,u,f,h,d){const m=Math.cos(f),p=Math.sin(f);return this.set(r*m,r*p,-r*(m*h+p*d)+h+e,-u*p,u*m,-u*(-p*h+m*d)+d+i,0,0,1),this}scale(e,i){return Sc("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Sd.makeScale(e,i)),this}rotate(e){return Sc("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Sd.makeRotation(-e)),this}translate(e,i){return Sc("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Sd.makeTranslation(e,i)),this}makeTranslation(e,i){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,i,0,0,1),this}makeRotation(e){const i=Math.cos(e),r=Math.sin(e);return this.set(i,-r,0,r,i,0,0,0,1),this}makeScale(e,i){return this.set(e,0,0,0,i,0,0,0,1),this}equals(e){const i=this.elements,r=e.elements;for(let u=0;u<9;u++)if(i[u]!==r[u])return!1;return!0}fromArray(e,i=0){for(let r=0;r<9;r++)this.elements[r]=e[r+i];return this}toArray(e=[],i=0){const r=this.elements;return e[i]=r[0],e[i+1]=r[1],e[i+2]=r[2],e[i+3]=r[3],e[i+4]=r[4],e[i+5]=r[5],e[i+6]=r[6],e[i+7]=r[7],e[i+8]=r[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Kp.prototype.isMatrix3=!0;let he=Kp;const Sd=new he,Tv=new he().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),bv=new he().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function vT(){const o={enabled:!0,workingColorSpace:bc,spaces:{},convert:function(u,f,h){return this.enabled===!1||f===h||!f||!h||(this.spaces[f].transfer===Ye&&(u.r=La(u.r),u.g=La(u.g),u.b=La(u.b)),this.spaces[f].primaries!==this.spaces[h].primaries&&(u.applyMatrix3(this.spaces[f].toXYZ),u.applyMatrix3(this.spaces[h].fromXYZ)),this.spaces[h].transfer===Ye&&(u.r=ro(u.r),u.g=ro(u.g),u.b=ro(u.b))),u},workingToColorSpace:function(u,f){return this.convert(u,this.workingColorSpace,f)},colorSpaceToWorking:function(u,f){return this.convert(u,f,this.workingColorSpace)},getPrimaries:function(u){return this.spaces[u].primaries},getTransfer:function(u){return u===gs?Ac:this.spaces[u].transfer},getToneMappingMode:function(u){return this.spaces[u].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(u,f=this.workingColorSpace){return u.fromArray(this.spaces[f].luminanceCoefficients)},define:function(u){Object.assign(this.spaces,u)},_getMatrix:function(u,f,h){return u.copy(this.spaces[h].fromXYZ).multiply(this.spaces[f].toXYZ)},_getDrawingBufferColorSpace:function(u){return this.spaces[u].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(u=this.workingColorSpace){return this.spaces[u].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],i=[.2126,.7152,.0722],r=[.3127,.329];return o.define({[bc]:{primaries:e,whitePoint:r,transfer:Ac,toXYZ:Tv,fromXYZ:bv,luminanceCoefficients:i,workingColorSpaceConfig:{unpackColorSpace:Ni},outputColorSpaceConfig:{drawingBufferColorSpace:Ni}},[Ni]:{primaries:e,whitePoint:r,transfer:Ye,toXYZ:Tv,fromXYZ:bv,luminanceCoefficients:i,outputColorSpaceConfig:{drawingBufferColorSpace:Ni}}}),o}const we=vT();function La(o){return o<.04045?o*.0773993808:Math.pow(o*.9478672986+.0521327014,2.4)}function ro(o){return o<.0031308?o*12.92:1.055*Math.pow(o,.41666)-.055}let Xr;class xT{static getDataURL(e,i="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let r;if(e instanceof HTMLCanvasElement)r=e;else{Xr===void 0&&(Xr=Cc("canvas")),Xr.width=e.width,Xr.height=e.height;const u=Xr.getContext("2d");e instanceof ImageData?u.putImageData(e,0,0):u.drawImage(e,0,0,e.width,e.height),r=Xr}return r.toDataURL(i)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const i=Cc("canvas");i.width=e.width,i.height=e.height;const r=i.getContext("2d");r.drawImage(e,0,0,e.width,e.height);const u=r.getImageData(0,0,e.width,e.height),f=u.data;for(let h=0;h<f.length;h++)f[h]=La(f[h]/255)*255;return r.putImageData(u,0,0),i}else if(e.data){const i=e.data.slice(0);for(let r=0;r<i.length;r++)i instanceof Uint8Array||i instanceof Uint8ClampedArray?i[r]=Math.floor(La(i[r]/255)*255):i[r]=La(i[r]);return{data:i,width:e.width,height:e.height}}else return fe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let ST=0;class Xp{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ST++}),this.uuid=Sl(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const i=this.data;return typeof HTMLVideoElement<"u"&&i instanceof HTMLVideoElement?e.set(i.videoWidth,i.videoHeight,0):typeof VideoFrame<"u"&&i instanceof VideoFrame?e.set(i.displayWidth,i.displayHeight,0):i!==null?e.set(i.width||0,i.height||0,i.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const r={uuid:this.uuid,url:""},u=this.data;if(u!==null){let f;if(Array.isArray(u)){f=[];for(let h=0,d=u.length;h<d;h++)u[h].isDataTexture?f.push(Md(u[h].image)):f.push(Md(u[h]))}else f=Md(u);r.url=f}return i||(e.images[this.uuid]=r),r}}function Md(o){return typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap?xT.getDataURL(o):o.data?{data:Array.from(o.data),width:o.width,height:o.height,type:o.data.constructor.name}:(fe("Texture: Unable to serialize Texture."),{})}let MT=0;const yd=new ct;class Zn extends Js{constructor(e=Zn.DEFAULT_IMAGE,i=Zn.DEFAULT_MAPPING,r=Da,u=Da,f=ii,h=_s,d=ra,m=wi,p=Zn.DEFAULT_ANISOTROPY,S=gs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:MT++}),this.uuid=Sl(),this.name="",this.source=new Xp(e),this.mipmaps=[],this.mapping=i,this.channel=0,this.wrapS=r,this.wrapT=u,this.magFilter=f,this.minFilter=h,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=m,this.offset=new Pe(0,0),this.repeat=new Pe(1,1),this.center=new Pe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new he,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=S,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(yd).x}get height(){return this.source.getSize(yd).y}get depth(){return this.source.getSize(yd).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const i in e){const r=e[i];if(r===void 0){fe(`Texture.setValues(): parameter '${i}' has value of undefined.`);continue}const u=this[i];if(u===void 0){fe(`Texture.setValues(): property '${i}' does not exist.`);continue}u&&r&&u.isVector2&&r.isVector2||u&&r&&u.isVector3&&r.isVector3||u&&r&&u.isMatrix3&&r.isMatrix3?u.copy(r):this[i]=r}}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const r={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(r.userData=this.userData),i||(e.textures[this.uuid]=r),r}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==wx)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case $d:e.x=e.x-Math.floor(e.x);break;case Da:e.x=e.x<0?0:1;break;case tp:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case $d:e.y=e.y-Math.floor(e.y);break;case Da:e.y=e.y<0?0:1;break;case tp:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Zn.DEFAULT_IMAGE=null;Zn.DEFAULT_MAPPING=wx;Zn.DEFAULT_ANISOTROPY=1;const Qp=class Qp{constructor(e=0,i=0,r=0,u=1){this.x=e,this.y=i,this.z=r,this.w=u}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,i,r,u){return this.x=e,this.y=i,this.z=r,this.w=u,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;case 3:this.w=i;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this.w=e.w+i.w,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this.w+=e.w*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this.w=e.w-i.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const i=this.x,r=this.y,u=this.z,f=this.w,h=e.elements;return this.x=h[0]*i+h[4]*r+h[8]*u+h[12]*f,this.y=h[1]*i+h[5]*r+h[9]*u+h[13]*f,this.z=h[2]*i+h[6]*r+h[10]*u+h[14]*f,this.w=h[3]*i+h[7]*r+h[11]*u+h[15]*f,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const i=Math.sqrt(1-e.w*e.w);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let i,r,u,f;const m=e.elements,p=m[0],S=m[4],_=m[8],v=m[1],M=m[5],b=m[9],N=m[2],x=m[6],y=m[10];if(Math.abs(S-v)<.01&&Math.abs(_-N)<.01&&Math.abs(b-x)<.01){if(Math.abs(S+v)<.1&&Math.abs(_+N)<.1&&Math.abs(b+x)<.1&&Math.abs(p+M+y-3)<.1)return this.set(1,0,0,0),this;i=Math.PI;const I=(p+1)/2,L=(M+1)/2,F=(y+1)/2,z=(S+v)/4,T=(_+N)/4,D=(b+x)/4;return I>L&&I>F?I<.01?(r=0,u=.707106781,f=.707106781):(r=Math.sqrt(I),u=z/r,f=T/r):L>F?L<.01?(r=.707106781,u=0,f=.707106781):(u=Math.sqrt(L),r=z/u,f=D/u):F<.01?(r=.707106781,u=.707106781,f=0):(f=Math.sqrt(F),r=T/f,u=D/f),this.set(r,u,f,i),this}let U=Math.sqrt((x-b)*(x-b)+(_-N)*(_-N)+(v-S)*(v-S));return Math.abs(U)<.001&&(U=1),this.x=(x-b)/U,this.y=(_-N)/U,this.z=(v-S)/U,this.w=Math.acos((p+M+y-1)/2),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this.w=i[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,i){return this.x=De(this.x,e.x,i.x),this.y=De(this.y,e.y,i.y),this.z=De(this.z,e.z,i.z),this.w=De(this.w,e.w,i.w),this}clampScalar(e,i){return this.x=De(this.x,e,i),this.y=De(this.y,e,i),this.z=De(this.z,e,i),this.w=De(this.w,e,i),this}clampLength(e,i){const r=this.length();return this.divideScalar(r||1).multiplyScalar(De(r,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this.w+=(e.w-this.w)*i,this}lerpVectors(e,i,r){return this.x=e.x+(i.x-e.x)*r,this.y=e.y+(i.y-e.y)*r,this.z=e.z+(i.z-e.z)*r,this.w=e.w+(i.w-e.w)*r,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this.w=e[i+3],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e[i+3]=this.w,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this.w=e.getW(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Qp.prototype.isVector4=!0;let hn=Qp;class yT extends Js{constructor(e=1,i=1,r={}){super(),r=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ii,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},r),this.isRenderTarget=!0,this.width=e,this.height=i,this.depth=r.depth,this.scissor=new hn(0,0,e,i),this.scissorTest=!1,this.viewport=new hn(0,0,e,i),this.textures=[];const u=r.count;for(let f=0;f<u;f++)this.textures[f]=new Zn({width:e,height:i,depth:r.depth}),this.textures[f].isRenderTargetTexture=!0,this.textures[f].renderTarget=this;this._setTextureOptions(r),this.depthBuffer=r.depthBuffer,this.stencilBuffer=r.stencilBuffer,this.resolveColorBuffer=r.resolveColorBuffer,this.resolveDepthBuffer=r.resolveDepthBuffer,this.resolveStencilBuffer=r.resolveStencilBuffer,this.storeMultisampledColorBuffer=r.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=r.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=r.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=r.depthTexture,this.samples=r.samples,this.multiview=r.multiview,this.useArrayDepthTexture=r.useArrayDepthTexture}_setTextureOptions(e={}){const i={minFilter:ii,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(i.mapping=e.mapping),e.wrapS!==void 0&&(i.wrapS=e.wrapS),e.wrapT!==void 0&&(i.wrapT=e.wrapT),e.wrapR!==void 0&&(i.wrapR=e.wrapR),e.magFilter!==void 0&&(i.magFilter=e.magFilter),e.minFilter!==void 0&&(i.minFilter=e.minFilter),e.format!==void 0&&(i.format=e.format),e.type!==void 0&&(i.type=e.type),e.anisotropy!==void 0&&(i.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(i.colorSpace=e.colorSpace),e.flipY!==void 0&&(i.flipY=e.flipY),e.generateMipmaps!==void 0&&(i.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(i.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(i.internalFormat=e.internalFormat);for(let r=0;r<this.textures.length;r++)this.textures[r].setValues(i)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,i,r=1){if(this.width!==e||this.height!==i||this.depth!==r){this.width=e,this.height=i,this.depth=r;for(let u=0,f=this.textures.length;u<f;u++)this.textures[u].image.width=e,this.textures[u].image.height=i,this.textures[u].image.depth=r,this.textures[u].isData3DTexture!==!0&&(this.textures[u].isArrayTexture=this.textures[u].image.depth>1);this.dispose()}this.viewport.set(0,0,e,i),this.scissor.set(0,0,e,i)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let i=0,r=e.textures.length;i<r;i++){this.textures[i]=e.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;const u=Object.assign({},e.textures[i].image);this.textures[i].source=new Xp(u)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const i=e.depthTexture.clone();i.renderTarget=null,this.depthTexture=i}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class oa extends yT{constructor(e=1,i=1,r={}){super(e,i,r),this.isWebGLRenderTarget=!0}}class Vx extends Zn{constructor(e=null,i=1,r=1,u=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:i,height:r,depth:u},this.magFilter=Hn,this.minFilter=Hn,this.wrapR=Da,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class ET extends Zn{constructor(e=null,i=1,r=1,u=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:i,height:r,depth:u},this.magFilter=Hn,this.minFilter=Hn,this.wrapR=Da,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Dc=class Dc{constructor(e,i,r,u,f,h,d,m,p,S,_,v,M,b,N,x){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,i,r,u,f,h,d,m,p,S,_,v,M,b,N,x)}set(e,i,r,u,f,h,d,m,p,S,_,v,M,b,N,x){const y=this.elements;return y[0]=e,y[4]=i,y[8]=r,y[12]=u,y[1]=f,y[5]=h,y[9]=d,y[13]=m,y[2]=p,y[6]=S,y[10]=_,y[14]=v,y[3]=M,y[7]=b,y[11]=N,y[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Dc().fromArray(this.elements)}copy(e){const i=this.elements,r=e.elements;return i[0]=r[0],i[1]=r[1],i[2]=r[2],i[3]=r[3],i[4]=r[4],i[5]=r[5],i[6]=r[6],i[7]=r[7],i[8]=r[8],i[9]=r[9],i[10]=r[10],i[11]=r[11],i[12]=r[12],i[13]=r[13],i[14]=r[14],i[15]=r[15],this}copyPosition(e){const i=this.elements,r=e.elements;return i[12]=r[12],i[13]=r[13],i[14]=r[14],this}setFromMatrix3(e){const i=e.elements;return this.set(i[0],i[3],i[6],0,i[1],i[4],i[7],0,i[2],i[5],i[8],0,0,0,0,1),this}extractBasis(e,i,r){return this.determinantAffine()===0?(e.set(1,0,0),i.set(0,1,0),r.set(0,0,1),this):(e.setFromMatrixColumn(this,0),i.setFromMatrixColumn(this,1),r.setFromMatrixColumn(this,2),this)}makeBasis(e,i,r){return this.set(e.x,i.x,r.x,0,e.y,i.y,r.y,0,e.z,i.z,r.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const i=this.elements,r=e.elements,u=1/qr.setFromMatrixColumn(e,0).length(),f=1/qr.setFromMatrixColumn(e,1).length(),h=1/qr.setFromMatrixColumn(e,2).length();return i[0]=r[0]*u,i[1]=r[1]*u,i[2]=r[2]*u,i[3]=0,i[4]=r[4]*f,i[5]=r[5]*f,i[6]=r[6]*f,i[7]=0,i[8]=r[8]*h,i[9]=r[9]*h,i[10]=r[10]*h,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromEuler(e){const i=this.elements,r=e.x,u=e.y,f=e.z,h=Math.cos(r),d=Math.sin(r),m=Math.cos(u),p=Math.sin(u),S=Math.cos(f),_=Math.sin(f);if(e.order==="XYZ"){const v=h*S,M=h*_,b=d*S,N=d*_;i[0]=m*S,i[4]=-m*_,i[8]=p,i[1]=M+b*p,i[5]=v-N*p,i[9]=-d*m,i[2]=N-v*p,i[6]=b+M*p,i[10]=h*m}else if(e.order==="YXZ"){const v=m*S,M=m*_,b=p*S,N=p*_;i[0]=v+N*d,i[4]=b*d-M,i[8]=h*p,i[1]=h*_,i[5]=h*S,i[9]=-d,i[2]=M*d-b,i[6]=N+v*d,i[10]=h*m}else if(e.order==="ZXY"){const v=m*S,M=m*_,b=p*S,N=p*_;i[0]=v-N*d,i[4]=-h*_,i[8]=b+M*d,i[1]=M+b*d,i[5]=h*S,i[9]=N-v*d,i[2]=-h*p,i[6]=d,i[10]=h*m}else if(e.order==="ZYX"){const v=h*S,M=h*_,b=d*S,N=d*_;i[0]=m*S,i[4]=b*p-M,i[8]=v*p+N,i[1]=m*_,i[5]=N*p+v,i[9]=M*p-b,i[2]=-p,i[6]=d*m,i[10]=h*m}else if(e.order==="YZX"){const v=h*m,M=h*p,b=d*m,N=d*p;i[0]=m*S,i[4]=N-v*_,i[8]=b*_+M,i[1]=_,i[5]=h*S,i[9]=-d*S,i[2]=-p*S,i[6]=M*_+b,i[10]=v-N*_}else if(e.order==="XZY"){const v=h*m,M=h*p,b=d*m,N=d*p;i[0]=m*S,i[4]=-_,i[8]=p*S,i[1]=v*_+N,i[5]=h*S,i[9]=M*_-b,i[2]=b*_-M,i[6]=d*S,i[10]=N*_+v}return i[3]=0,i[7]=0,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromQuaternion(e){return this.compose(TT,e,bT)}lookAt(e,i,r){const u=this.elements;return pi.subVectors(e,i),pi.lengthSq()===0&&(pi.z=1),pi.normalize(),cs.crossVectors(r,pi),cs.lengthSq()===0&&(Math.abs(r.z)===1?pi.x+=1e-4:pi.z+=1e-4,pi.normalize(),cs.crossVectors(r,pi)),cs.normalize(),Yu.crossVectors(pi,cs),u[0]=cs.x,u[4]=Yu.x,u[8]=pi.x,u[1]=cs.y,u[5]=Yu.y,u[9]=pi.y,u[2]=cs.z,u[6]=Yu.z,u[10]=pi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const r=e.elements,u=i.elements,f=this.elements,h=r[0],d=r[4],m=r[8],p=r[12],S=r[1],_=r[5],v=r[9],M=r[13],b=r[2],N=r[6],x=r[10],y=r[14],U=r[3],I=r[7],L=r[11],F=r[15],z=u[0],T=u[4],D=u[8],J=u[12],B=u[1],q=u[5],tt=u[9],ht=u[13],k=u[2],at=u[6],Y=u[10],X=u[14],ut=u[3],it=u[7],ft=u[11],Mt=u[15];return f[0]=h*z+d*B+m*k+p*ut,f[4]=h*T+d*q+m*at+p*it,f[8]=h*D+d*tt+m*Y+p*ft,f[12]=h*J+d*ht+m*X+p*Mt,f[1]=S*z+_*B+v*k+M*ut,f[5]=S*T+_*q+v*at+M*it,f[9]=S*D+_*tt+v*Y+M*ft,f[13]=S*J+_*ht+v*X+M*Mt,f[2]=b*z+N*B+x*k+y*ut,f[6]=b*T+N*q+x*at+y*it,f[10]=b*D+N*tt+x*Y+y*ft,f[14]=b*J+N*ht+x*X+y*Mt,f[3]=U*z+I*B+L*k+F*ut,f[7]=U*T+I*q+L*at+F*it,f[11]=U*D+I*tt+L*Y+F*ft,f[15]=U*J+I*ht+L*X+F*Mt,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[4]*=e,i[8]*=e,i[12]*=e,i[1]*=e,i[5]*=e,i[9]*=e,i[13]*=e,i[2]*=e,i[6]*=e,i[10]*=e,i[14]*=e,i[3]*=e,i[7]*=e,i[11]*=e,i[15]*=e,this}determinant(){const e=this.elements,i=e[0],r=e[4],u=e[8],f=e[12],h=e[1],d=e[5],m=e[9],p=e[13],S=e[2],_=e[6],v=e[10],M=e[14],b=e[3],N=e[7],x=e[11],y=e[15],U=m*M-p*v,I=d*M-p*_,L=d*v-m*_,F=h*M-p*S,z=h*v-m*S,T=h*_-d*S;return i*(N*U-x*I+y*L)-r*(b*U-x*F+y*z)+u*(b*I-N*F+y*T)-f*(b*L-N*z+x*T)}determinantAffine(){const e=this.elements,i=e[0],r=e[4],u=e[8],f=e[1],h=e[5],d=e[9],m=e[2],p=e[6],S=e[10];return i*(h*S-d*p)-r*(f*S-d*m)+u*(f*p-h*m)}transpose(){const e=this.elements;let i;return i=e[1],e[1]=e[4],e[4]=i,i=e[2],e[2]=e[8],e[8]=i,i=e[6],e[6]=e[9],e[9]=i,i=e[3],e[3]=e[12],e[12]=i,i=e[7],e[7]=e[13],e[13]=i,i=e[11],e[11]=e[14],e[14]=i,this}setPosition(e,i,r){const u=this.elements;return e.isVector3?(u[12]=e.x,u[13]=e.y,u[14]=e.z):(u[12]=e,u[13]=i,u[14]=r),this}invert(){const e=this.elements,i=e[0],r=e[1],u=e[2],f=e[3],h=e[4],d=e[5],m=e[6],p=e[7],S=e[8],_=e[9],v=e[10],M=e[11],b=e[12],N=e[13],x=e[14],y=e[15],U=i*d-r*h,I=i*m-u*h,L=i*p-f*h,F=r*m-u*d,z=r*p-f*d,T=u*p-f*m,D=S*N-_*b,J=S*x-v*b,B=S*y-M*b,q=_*x-v*N,tt=_*y-M*N,ht=v*y-M*x,k=U*ht-I*tt+L*q+F*B-z*J+T*D;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const at=1/k;return e[0]=(d*ht-m*tt+p*q)*at,e[1]=(u*tt-r*ht-f*q)*at,e[2]=(N*T-x*z+y*F)*at,e[3]=(v*z-_*T-M*F)*at,e[4]=(m*B-h*ht-p*J)*at,e[5]=(i*ht-u*B+f*J)*at,e[6]=(x*L-b*T-y*I)*at,e[7]=(S*T-v*L+M*I)*at,e[8]=(h*tt-d*B+p*D)*at,e[9]=(r*B-i*tt-f*D)*at,e[10]=(b*z-N*L+y*U)*at,e[11]=(_*L-S*z-M*U)*at,e[12]=(d*J-h*q-m*D)*at,e[13]=(i*q-r*J+u*D)*at,e[14]=(N*I-b*F-x*U)*at,e[15]=(S*F-_*I+v*U)*at,this}scale(e){const i=this.elements,r=e.x,u=e.y,f=e.z;return i[0]*=r,i[4]*=u,i[8]*=f,i[1]*=r,i[5]*=u,i[9]*=f,i[2]*=r,i[6]*=u,i[10]*=f,i[3]*=r,i[7]*=u,i[11]*=f,this}getMaxScaleOnAxis(){const e=this.elements,i=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],r=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],u=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(i,r,u))}makeTranslation(e,i,r){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,i,0,0,1,r,0,0,0,1),this}makeRotationX(e){const i=Math.cos(e),r=Math.sin(e);return this.set(1,0,0,0,0,i,-r,0,0,r,i,0,0,0,0,1),this}makeRotationY(e){const i=Math.cos(e),r=Math.sin(e);return this.set(i,0,r,0,0,1,0,0,-r,0,i,0,0,0,0,1),this}makeRotationZ(e){const i=Math.cos(e),r=Math.sin(e);return this.set(i,-r,0,0,r,i,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,i){const r=Math.cos(i),u=Math.sin(i),f=1-r,h=e.x,d=e.y,m=e.z,p=f*h,S=f*d;return this.set(p*h+r,p*d-u*m,p*m+u*d,0,p*d+u*m,S*d+r,S*m-u*h,0,p*m-u*d,S*m+u*h,f*m*m+r,0,0,0,0,1),this}makeScale(e,i,r){return this.set(e,0,0,0,0,i,0,0,0,0,r,0,0,0,0,1),this}makeShear(e,i,r,u,f,h){return this.set(1,r,f,0,e,1,h,0,i,u,1,0,0,0,0,1),this}compose(e,i,r){const u=this.elements,f=i._x,h=i._y,d=i._z,m=i._w,p=f+f,S=h+h,_=d+d,v=f*p,M=f*S,b=f*_,N=h*S,x=h*_,y=d*_,U=m*p,I=m*S,L=m*_,F=r.x,z=r.y,T=r.z;return u[0]=(1-(N+y))*F,u[1]=(M+L)*F,u[2]=(b-I)*F,u[3]=0,u[4]=(M-L)*z,u[5]=(1-(v+y))*z,u[6]=(x+U)*z,u[7]=0,u[8]=(b+I)*T,u[9]=(x-U)*T,u[10]=(1-(v+N))*T,u[11]=0,u[12]=e.x,u[13]=e.y,u[14]=e.z,u[15]=1,this}decompose(e,i,r){const u=this.elements;e.x=u[12],e.y=u[13],e.z=u[14];const f=this.determinantAffine();if(f===0)return r.set(1,1,1),i.identity(),this;let h=qr.set(u[0],u[1],u[2]).length();const d=qr.set(u[4],u[5],u[6]).length(),m=qr.set(u[8],u[9],u[10]).length();f<0&&(h=-h),Fi.copy(this);const p=1/h,S=1/d,_=1/m;return Fi.elements[0]*=p,Fi.elements[1]*=p,Fi.elements[2]*=p,Fi.elements[4]*=S,Fi.elements[5]*=S,Fi.elements[6]*=S,Fi.elements[8]*=_,Fi.elements[9]*=_,Fi.elements[10]*=_,i.setFromRotationMatrix(Fi),r.x=h,r.y=d,r.z=m,this}makePerspective(e,i,r,u,f,h,d=ki,m=!1){const p=this.elements,S=2*f/(i-e),_=2*f/(r-u),v=(i+e)/(i-e),M=(r+u)/(r-u);let b,N;if(m)b=f/(h-f),N=h*f/(h-f);else if(d===ki)b=-(h+f)/(h-f),N=-2*h*f/(h-f);else if(d===Rc)b=-h/(h-f),N=-h*f/(h-f);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+d);return p[0]=S,p[4]=0,p[8]=v,p[12]=0,p[1]=0,p[5]=_,p[9]=M,p[13]=0,p[2]=0,p[6]=0,p[10]=b,p[14]=N,p[3]=0,p[7]=0,p[11]=-1,p[15]=0,this}makeOrthographic(e,i,r,u,f,h,d=ki,m=!1){const p=this.elements,S=2/(i-e),_=2/(r-u),v=-(i+e)/(i-e),M=-(r+u)/(r-u);let b,N;if(m)b=1/(h-f),N=h/(h-f);else if(d===ki)b=-2/(h-f),N=-(h+f)/(h-f);else if(d===Rc)b=-1/(h-f),N=-f/(h-f);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+d);return p[0]=S,p[4]=0,p[8]=0,p[12]=v,p[1]=0,p[5]=_,p[9]=0,p[13]=M,p[2]=0,p[6]=0,p[10]=b,p[14]=N,p[3]=0,p[7]=0,p[11]=0,p[15]=1,this}equals(e){const i=this.elements,r=e.elements;for(let u=0;u<16;u++)if(i[u]!==r[u])return!1;return!0}fromArray(e,i=0){for(let r=0;r<16;r++)this.elements[r]=e[r+i];return this}toArray(e=[],i=0){const r=this.elements;return e[i]=r[0],e[i+1]=r[1],e[i+2]=r[2],e[i+3]=r[3],e[i+4]=r[4],e[i+5]=r[5],e[i+6]=r[6],e[i+7]=r[7],e[i+8]=r[8],e[i+9]=r[9],e[i+10]=r[10],e[i+11]=r[11],e[i+12]=r[12],e[i+13]=r[13],e[i+14]=r[14],e[i+15]=r[15],e}};Dc.prototype.isMatrix4=!0;let vn=Dc;const qr=new ct,Fi=new vn,TT=new ct(0,0,0),bT=new ct(1,1,1),cs=new ct,Yu=new ct,pi=new ct,Av=new vn,Rv=new fo;class Qs{constructor(e=0,i=0,r=0,u=Qs.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=i,this._z=r,this._order=u}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,i,r,u=this._order){return this._x=e,this._y=i,this._z=r,this._order=u,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,i=this._order,r=!0){const u=e.elements,f=u[0],h=u[4],d=u[8],m=u[1],p=u[5],S=u[9],_=u[2],v=u[6],M=u[10];switch(i){case"XYZ":this._y=Math.asin(De(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(-S,M),this._z=Math.atan2(-h,f)):(this._x=Math.atan2(v,p),this._z=0);break;case"YXZ":this._x=Math.asin(-De(S,-1,1)),Math.abs(S)<.9999999?(this._y=Math.atan2(d,M),this._z=Math.atan2(m,p)):(this._y=Math.atan2(-_,f),this._z=0);break;case"ZXY":this._x=Math.asin(De(v,-1,1)),Math.abs(v)<.9999999?(this._y=Math.atan2(-_,M),this._z=Math.atan2(-h,p)):(this._y=0,this._z=Math.atan2(m,f));break;case"ZYX":this._y=Math.asin(-De(_,-1,1)),Math.abs(_)<.9999999?(this._x=Math.atan2(v,M),this._z=Math.atan2(m,f)):(this._x=0,this._z=Math.atan2(-h,p));break;case"YZX":this._z=Math.asin(De(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(-S,p),this._y=Math.atan2(-_,f)):(this._x=0,this._y=Math.atan2(d,M));break;case"XZY":this._z=Math.asin(-De(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(v,p),this._y=Math.atan2(d,f)):(this._x=Math.atan2(-S,M),this._y=0);break;default:fe("Euler: .setFromRotationMatrix() encountered an unknown order: "+i)}return this._order=i,r===!0&&this._onChangeCallback(),this}setFromQuaternion(e,i,r){return Av.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Av,i,r)}setFromVector3(e,i=this._order){return this.set(e.x,e.y,e.z,i)}reorder(e){return Rv.setFromEuler(this),this.setFromQuaternion(Rv,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Qs.DEFAULT_ORDER="XYZ";class kx{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let AT=0;const Cv=new ct,Wr=new fo,ba=new vn,ju=new ct,ul=new ct,RT=new ct,CT=new fo,Nv=new ct(1,0,0),wv=new ct(0,1,0),Dv=new ct(0,0,1),Uv={type:"added"},NT={type:"removed"},Yr={type:"childadded",child:null},Ed={type:"childremoved",child:null};class gi extends Js{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:AT++}),this.uuid=Sl(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=gi.DEFAULT_UP.clone();const e=new ct,i=new Qs,r=new fo,u=new ct(1,1,1);function f(){r.setFromEuler(i,!1)}function h(){i.setFromQuaternion(r,void 0,!1)}i._onChange(f),r._onChange(h),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:i},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:u},modelViewMatrix:{value:new vn},normalMatrix:{value:new he}}),this.matrix=new vn,this.matrixWorld=new vn,this.matrixAutoUpdate=gi.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=gi.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new kx,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,i){this.quaternion.setFromAxisAngle(e,i)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,i){return Wr.setFromAxisAngle(e,i),this.quaternion.multiply(Wr),this}rotateOnWorldAxis(e,i){return Wr.setFromAxisAngle(e,i),this.quaternion.premultiply(Wr),this}rotateX(e){return this.rotateOnAxis(Nv,e)}rotateY(e){return this.rotateOnAxis(wv,e)}rotateZ(e){return this.rotateOnAxis(Dv,e)}translateOnAxis(e,i){return Cv.copy(e).applyQuaternion(this.quaternion),this.position.add(Cv.multiplyScalar(i)),this}translateX(e){return this.translateOnAxis(Nv,e)}translateY(e){return this.translateOnAxis(wv,e)}translateZ(e){return this.translateOnAxis(Dv,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ba.copy(this.matrixWorld).invert())}lookAt(e,i,r){e.isVector3?ju.copy(e):ju.set(e,i,r);const u=this.parent;this.updateWorldMatrix(!0,!1),ul.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ba.lookAt(ul,ju,this.up):ba.lookAt(ju,ul,this.up),this.quaternion.setFromRotationMatrix(ba),u&&(ba.extractRotation(u.matrixWorld),Wr.setFromRotationMatrix(ba),this.quaternion.premultiply(Wr.invert()))}add(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.add(arguments[i]);return this}return e===this?(Fe("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Uv),Yr.child=e,this.dispatchEvent(Yr),Yr.child=null):Fe("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let r=0;r<arguments.length;r++)this.remove(arguments[r]);return this}const i=this.children.indexOf(e);return i!==-1&&(e.parent=null,this.children.splice(i,1),e.dispatchEvent(NT),Ed.child=e,this.dispatchEvent(Ed),Ed.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ba.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ba.multiply(e.parent.matrixWorld)),e.applyMatrix4(ba),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Uv),Yr.child=e,this.dispatchEvent(Yr),Yr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,i){if(this[e]===i)return this;for(let r=0,u=this.children.length;r<u;r++){const h=this.children[r].getObjectByProperty(e,i);if(h!==void 0)return h}}getObjectsByProperty(e,i,r=[]){this[e]===i&&r.push(this);const u=this.children;for(let f=0,h=u.length;f<h;f++)u[f].getObjectsByProperty(e,i,r);return r}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ul,e,RT),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ul,CT,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const i=this.matrixWorld.elements;return e.set(i[8],i[9],i[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const i=this.children;for(let r=0,u=i.length;r<u;r++)i[r].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const i=this.children;for(let r=0,u=i.length;r<u;r++)i[r].traverseVisible(e)}traverseAncestors(e){const i=this.parent;i!==null&&(e(i),i.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const i=e.x,r=e.y,u=e.z,f=this.matrix.elements;f[12]+=i-f[0]*i-f[4]*r-f[8]*u,f[13]+=r-f[1]*i-f[5]*r-f[9]*u,f[14]+=u-f[2]*i-f[6]*r-f[10]*u}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const i=this.children;for(let r=0,u=i.length;r<u;r++)i[r].updateMatrixWorld(e)}updateWorldMatrix(e,i,r=!1){const u=this.parent;if(e===!0&&u!==null&&u.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||r)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,r=!0),i===!0){const f=this.children;for(let h=0,d=f.length;h<d;h++)f[h].updateWorldMatrix(!1,!0,r)}}toJSON(e){const i=e===void 0||typeof e=="string",r={};i&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},r.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const u={};u.uuid=this.uuid,u.type=this.type,u.name=this.name,u.castShadow=this.castShadow,u.receiveShadow=this.receiveShadow,u.visible=this.visible,u.frustumCulled=this.frustumCulled,u.renderOrder=this.renderOrder,u.static=this.static,u.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(u.userData=this.userData),u.layers=this.layers.mask,u.matrix=this.matrix.toArray(),u.up=this.up.toArray(),this.pivot!==null&&(u.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(u.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(u.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(u.type="InstancedMesh",u.count=this.count,u.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(u.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(u.type="BatchedMesh",u.perObjectFrustumCulled=this.perObjectFrustumCulled,u.sortObjects=this.sortObjects,u.drawRanges=this._drawRanges,u.reservedRanges=this._reservedRanges,u.geometryInfo=this._geometryInfo.map(d=>({...d,boundingBox:d.boundingBox?d.boundingBox.toJSON():void 0,boundingSphere:d.boundingSphere?d.boundingSphere.toJSON():void 0})),u.instanceInfo=this._instanceInfo.map(d=>({...d})),u.availableInstanceIds=this._availableInstanceIds.slice(),u.availableGeometryIds=this._availableGeometryIds.slice(),u.nextIndexStart=this._nextIndexStart,u.nextVertexStart=this._nextVertexStart,u.geometryCount=this._geometryCount,u.maxInstanceCount=this._maxInstanceCount,u.maxVertexCount=this._maxVertexCount,u.maxIndexCount=this._maxIndexCount,u.geometryInitialized=this._geometryInitialized,u.matricesTexture=this._matricesTexture.toJSON(e),u.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(u.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(u.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(u.boundingBox=this.boundingBox.toJSON()));function f(d,m){return d[m.uuid]===void 0&&(d[m.uuid]=m.toJSON(e)),m.uuid}if(this.isScene)this.background&&(this.background.isColor?u.background=this.background.toJSON():this.background.isTexture&&(u.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(u.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){u.geometry=f(e.geometries,this.geometry);const d=this.geometry.parameters;if(d!==void 0&&d.shapes!==void 0){const m=d.shapes;if(Array.isArray(m))for(let p=0,S=m.length;p<S;p++){const _=m[p];f(e.shapes,_)}else f(e.shapes,m)}}if(this.isSkinnedMesh&&(u.bindMode=this.bindMode,u.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(f(e.skeletons,this.skeleton),u.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const d=[];for(let m=0,p=this.material.length;m<p;m++)d.push(f(e.materials,this.material[m]));u.material=d}else u.material=f(e.materials,this.material);if(this.children.length>0){u.children=[];for(let d=0;d<this.children.length;d++)u.children.push(this.children[d].toJSON(e).object)}if(this.animations.length>0){u.animations=[];for(let d=0;d<this.animations.length;d++){const m=this.animations[d];u.animations.push(f(e.animations,m))}}if(i){const d=h(e.geometries),m=h(e.materials),p=h(e.textures),S=h(e.images),_=h(e.shapes),v=h(e.skeletons),M=h(e.animations),b=h(e.nodes);d.length>0&&(r.geometries=d),m.length>0&&(r.materials=m),p.length>0&&(r.textures=p),S.length>0&&(r.images=S),_.length>0&&(r.shapes=_),v.length>0&&(r.skeletons=v),M.length>0&&(r.animations=M),b.length>0&&(r.nodes=b)}return r.object=u,r;function h(d){const m=[];for(const p in d){const S=d[p];delete S.metadata,m.push(S)}return m}}clone(e){return new this.constructor().copy(this,e)}copy(e,i=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),i===!0)for(let r=0;r<e.children.length;r++){const u=e.children[r];this.add(u.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}gi.DEFAULT_UP=new ct(0,1,0);gi.DEFAULT_MATRIX_AUTO_UPDATE=!0;gi.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Zu extends gi{constructor(){super(),this.isGroup=!0,this.type="Group"}}const wT={type:"move"};class Td{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Zu,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Zu,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new ct,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new ct),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Zu,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new ct,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new ct,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const i=this._hand;if(i)for(const r of e.hand.values())this._getHandJoint(i,r)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,i,r){let u=null,f=null,h=null;const d=this._targetRay,m=this._grip,p=this._hand;if(e&&i.session.visibilityState!=="visible-blurred"){if(p&&e.hand){h=!0;for(const N of e.hand.values()){const x=i.getJointPose(N,r),y=this._getHandJoint(p,N);x!==null&&(y.matrix.fromArray(x.transform.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale),y.matrixWorldNeedsUpdate=!0,y.jointRadius=x.radius),y.visible=x!==null}const S=p.joints["index-finger-tip"],_=p.joints["thumb-tip"],v=S.position.distanceTo(_.position),M=.02,b=.005;p.inputState.pinching&&v>M+b?(p.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!p.inputState.pinching&&v<=M-b&&(p.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else m!==null&&e.gripSpace&&(f=i.getPose(e.gripSpace,r),f!==null&&(m.matrix.fromArray(f.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,f.linearVelocity?(m.hasLinearVelocity=!0,m.linearVelocity.copy(f.linearVelocity)):m.hasLinearVelocity=!1,f.angularVelocity?(m.hasAngularVelocity=!0,m.angularVelocity.copy(f.angularVelocity)):m.hasAngularVelocity=!1,m.eventsEnabled&&m.dispatchEvent({type:"gripUpdated",data:e,target:this})));d!==null&&(u=i.getPose(e.targetRaySpace,r),u===null&&f!==null&&(u=f),u!==null&&(d.matrix.fromArray(u.transform.matrix),d.matrix.decompose(d.position,d.quaternion,d.scale),d.matrixWorldNeedsUpdate=!0,u.linearVelocity?(d.hasLinearVelocity=!0,d.linearVelocity.copy(u.linearVelocity)):d.hasLinearVelocity=!1,u.angularVelocity?(d.hasAngularVelocity=!0,d.angularVelocity.copy(u.angularVelocity)):d.hasAngularVelocity=!1,this.dispatchEvent(wT)))}return d!==null&&(d.visible=u!==null),m!==null&&(m.visible=f!==null),p!==null&&(p.visible=h!==null),this}_getHandJoint(e,i){if(e.joints[i.jointName]===void 0){const r=new Zu;r.matrixAutoUpdate=!1,r.visible=!1,e.joints[i.jointName]=r,e.add(r)}return e.joints[i.jointName]}}const Xx={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},fs={h:0,s:0,l:0},Ku={h:0,s:0,l:0};function bd(o,e,i){return i<0&&(i+=1),i>1&&(i-=1),i<1/6?o+(e-o)*6*i:i<1/2?e:i<2/3?o+(e-o)*6*(2/3-i):o}class Ve{constructor(e,i,r){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,i,r)}set(e,i,r){if(i===void 0&&r===void 0){const u=e;u&&u.isColor?this.copy(u):typeof u=="number"?this.setHex(u):typeof u=="string"&&this.setStyle(u)}else this.setRGB(e,i,r);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,i=Ni){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,we.colorSpaceToWorking(this,i),this}setRGB(e,i,r,u=we.workingColorSpace){return this.r=e,this.g=i,this.b=r,we.colorSpaceToWorking(this,u),this}setHSL(e,i,r,u=we.workingColorSpace){if(e=pT(e,1),i=De(i,0,1),r=De(r,0,1),i===0)this.r=this.g=this.b=r;else{const f=r<=.5?r*(1+i):r+i-r*i,h=2*r-f;this.r=bd(h,f,e+1/3),this.g=bd(h,f,e),this.b=bd(h,f,e-1/3)}return we.colorSpaceToWorking(this,u),this}setStyle(e,i=Ni){function r(f){f!==void 0&&parseFloat(f)<1&&fe("Color: Alpha component of "+e+" will be ignored.")}let u;if(u=/^(\w+)\(([^\)]*)\)/.exec(e)){let f;const h=u[1],d=u[2];switch(h){case"rgb":case"rgba":if(f=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return r(f[4]),this.setRGB(Math.min(255,parseInt(f[1],10))/255,Math.min(255,parseInt(f[2],10))/255,Math.min(255,parseInt(f[3],10))/255,i);if(f=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return r(f[4]),this.setRGB(Math.min(100,parseFloat(f[1]))/100,Math.min(100,parseFloat(f[2]))/100,Math.min(100,parseFloat(f[3]))/100,i);break;case"hsl":case"hsla":if(f=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return r(f[4]),this.setHSL(parseFloat(f[1])/360,parseFloat(f[2])/100,parseFloat(f[3])/100,i);break;default:fe("Color: Unknown color model "+e)}}else if(u=/^\#([A-Fa-f\d]+)$/.exec(e)){const f=u[1],h=f.length;if(h===3)return this.setRGB(parseInt(f.charAt(0),16)/15,parseInt(f.charAt(1),16)/15,parseInt(f.charAt(2),16)/15,i);if(h===6)return this.setHex(parseInt(f,16),i);fe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,i);return this}setColorName(e,i=Ni){const r=Xx[e.toLowerCase()];return r!==void 0?this.setHex(r,i):fe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=La(e.r),this.g=La(e.g),this.b=La(e.b),this}copyLinearToSRGB(e){return this.r=ro(e.r),this.g=ro(e.g),this.b=ro(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ni){return we.workingToColorSpace(kn.copy(this),e),Math.round(De(kn.r*255,0,255))*65536+Math.round(De(kn.g*255,0,255))*256+Math.round(De(kn.b*255,0,255))}getHexString(e=Ni){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,i=we.workingColorSpace){we.workingToColorSpace(kn.copy(this),i);const r=kn.r,u=kn.g,f=kn.b,h=Math.max(r,u,f),d=Math.min(r,u,f);let m,p;const S=(d+h)/2;if(d===h)m=0,p=0;else{const _=h-d;switch(p=S<=.5?_/(h+d):_/(2-h-d),h){case r:m=(u-f)/_+(u<f?6:0);break;case u:m=(f-r)/_+2;break;case f:m=(r-u)/_+4;break}m/=6}return e.h=m,e.s=p,e.l=S,e}getRGB(e,i=we.workingColorSpace){return we.workingToColorSpace(kn.copy(this),i),e.r=kn.r,e.g=kn.g,e.b=kn.b,e}getStyle(e=Ni){we.workingToColorSpace(kn.copy(this),e);const i=kn.r,r=kn.g,u=kn.b;return e!==Ni?`color(${e} ${i.toFixed(3)} ${r.toFixed(3)} ${u.toFixed(3)})`:`rgb(${Math.round(i*255)},${Math.round(r*255)},${Math.round(u*255)})`}offsetHSL(e,i,r){return this.getHSL(fs),this.setHSL(fs.h+e,fs.s+i,fs.l+r)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,i){return this.r=e.r+i.r,this.g=e.g+i.g,this.b=e.b+i.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,i){return this.r+=(e.r-this.r)*i,this.g+=(e.g-this.g)*i,this.b+=(e.b-this.b)*i,this}lerpColors(e,i,r){return this.r=e.r+(i.r-e.r)*r,this.g=e.g+(i.g-e.g)*r,this.b=e.b+(i.b-e.b)*r,this}lerpHSL(e,i){this.getHSL(fs),e.getHSL(Ku);const r=vd(fs.h,Ku.h,i),u=vd(fs.s,Ku.s,i),f=vd(fs.l,Ku.l,i);return this.setHSL(r,u,f),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const i=this.r,r=this.g,u=this.b,f=e.elements;return this.r=f[0]*i+f[3]*r+f[6]*u,this.g=f[1]*i+f[4]*r+f[7]*u,this.b=f[2]*i+f[5]*r+f[8]*u,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,i=0){return this.r=e[i],this.g=e[i+1],this.b=e[i+2],this}toArray(e=[],i=0){return e[i]=this.r,e[i+1]=this.g,e[i+2]=this.b,e}fromBufferAttribute(e,i){return this.r=e.getX(i),this.g=e.getY(i),this.b=e.getZ(i),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const kn=new Ve;Ve.NAMES=Xx;class DT extends gi{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Qs,this.environmentIntensity=1,this.environmentRotation=new Qs,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,i){return super.copy(e,i),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const i=super.toJSON(e);return this.fog!==null&&(i.object.fog=this.fog.toJSON()),i.object.backgroundBlurriness=this.backgroundBlurriness,i.object.backgroundIntensity=this.backgroundIntensity,i.object.backgroundRotation=this.backgroundRotation.toArray(),i.object.environmentIntensity=this.environmentIntensity,i.object.environmentRotation=this.environmentRotation.toArray(),i}}const Hi=new ct,Aa=new ct,Ad=new ct,Ra=new ct,jr=new ct,Zr=new ct,Lv=new ct,Rd=new ct,Cd=new ct,Nd=new ct,wd=new hn,Dd=new hn,Ud=new hn;class Vi{constructor(e=new ct,i=new ct,r=new ct){this.a=e,this.b=i,this.c=r}static getNormal(e,i,r,u){u.subVectors(r,i),Hi.subVectors(e,i),u.cross(Hi);const f=u.lengthSq();return f>0?u.multiplyScalar(1/Math.sqrt(f)):u.set(0,0,0)}static getBarycoord(e,i,r,u,f){Hi.subVectors(u,i),Aa.subVectors(r,i),Ad.subVectors(e,i);const h=Hi.dot(Hi),d=Hi.dot(Aa),m=Hi.dot(Ad),p=Aa.dot(Aa),S=Aa.dot(Ad),_=h*p-d*d;if(_===0)return f.set(0,0,0),null;const v=1/_,M=(p*m-d*S)*v,b=(h*S-d*m)*v;return f.set(1-M-b,b,M)}static containsPoint(e,i,r,u){return this.getBarycoord(e,i,r,u,Ra)===null?!1:Ra.x>=0&&Ra.y>=0&&Ra.x+Ra.y<=1}static getInterpolation(e,i,r,u,f,h,d,m){return this.getBarycoord(e,i,r,u,Ra)===null?(m.x=0,m.y=0,"z"in m&&(m.z=0),"w"in m&&(m.w=0),null):(m.setScalar(0),m.addScaledVector(f,Ra.x),m.addScaledVector(h,Ra.y),m.addScaledVector(d,Ra.z),m)}static getInterpolatedAttribute(e,i,r,u,f,h){return wd.setScalar(0),Dd.setScalar(0),Ud.setScalar(0),wd.fromBufferAttribute(e,i),Dd.fromBufferAttribute(e,r),Ud.fromBufferAttribute(e,u),h.setScalar(0),h.addScaledVector(wd,f.x),h.addScaledVector(Dd,f.y),h.addScaledVector(Ud,f.z),h}static isFrontFacing(e,i,r,u){return Hi.subVectors(r,i),Aa.subVectors(e,i),Hi.cross(Aa).dot(u)<0}set(e,i,r){return this.a.copy(e),this.b.copy(i),this.c.copy(r),this}setFromPointsAndIndices(e,i,r,u){return this.a.copy(e[i]),this.b.copy(e[r]),this.c.copy(e[u]),this}setFromAttributeAndIndices(e,i,r,u){return this.a.fromBufferAttribute(e,i),this.b.fromBufferAttribute(e,r),this.c.fromBufferAttribute(e,u),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Hi.subVectors(this.c,this.b),Aa.subVectors(this.a,this.b),Hi.cross(Aa).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Vi.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,i){return Vi.getBarycoord(e,this.a,this.b,this.c,i)}getInterpolation(e,i,r,u,f){return Vi.getInterpolation(e,this.a,this.b,this.c,i,r,u,f)}containsPoint(e){return Vi.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Vi.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,i){const r=this.a,u=this.b,f=this.c;let h,d;jr.subVectors(u,r),Zr.subVectors(f,r),Rd.subVectors(e,r);const m=jr.dot(Rd),p=Zr.dot(Rd);if(m<=0&&p<=0)return i.copy(r);Cd.subVectors(e,u);const S=jr.dot(Cd),_=Zr.dot(Cd);if(S>=0&&_<=S)return i.copy(u);const v=m*_-S*p;if(v<=0&&m>=0&&S<=0&&m-S>0)return h=m/(m-S),i.copy(r).addScaledVector(jr,h);Nd.subVectors(e,f);const M=jr.dot(Nd),b=Zr.dot(Nd);if(b>=0&&M<=b)return i.copy(f);const N=M*p-m*b;if(N<=0&&p>=0&&b<=0)return d=p/(p-b),i.copy(r).addScaledVector(Zr,d);const x=S*b-M*_;if(x<=0&&_-S>=0&&M-b>=0)return Lv.subVectors(f,u),d=(_-S)/(_-S+(M-b)),i.copy(u).addScaledVector(Lv,d);const y=1/(x+N+v);return h=N*y,d=v*y,i.copy(r).addScaledVector(jr,h).addScaledVector(Zr,d)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Ml{constructor(e=new ct(1/0,1/0,1/0),i=new ct(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=i}set(e,i){return this.min.copy(e),this.max.copy(i),this}setFromArray(e){this.makeEmpty();for(let i=0,r=e.length;i<r;i+=3)this.expandByPoint(Gi.fromArray(e,i));return this}setFromBufferAttribute(e){this.makeEmpty();for(let i=0,r=e.count;i<r;i++)this.expandByPoint(Gi.fromBufferAttribute(e,i));return this}setFromPoints(e){this.makeEmpty();for(let i=0,r=e.length;i<r;i++)this.expandByPoint(e[i]);return this}setFromCenterAndSize(e,i){const r=Gi.copy(i).multiplyScalar(.5);return this.min.copy(e).sub(r),this.max.copy(e).add(r),this}setFromObject(e,i=!1){return this.makeEmpty(),this.expandByObject(e,i)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,i=!1){e.updateWorldMatrix(!1,!1);const r=e.geometry;if(r!==void 0){const f=r.getAttribute("position");if(i===!0&&f!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let h=0,d=f.count;h<d;h++)e.isMesh===!0?e.getVertexPosition(h,Gi):Gi.fromBufferAttribute(f,h),Gi.applyMatrix4(e.matrixWorld),this.expandByPoint(Gi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Qu.copy(e.boundingBox)):(r.boundingBox===null&&r.computeBoundingBox(),Qu.copy(r.boundingBox)),Qu.applyMatrix4(e.matrixWorld),this.union(Qu)}const u=e.children;for(let f=0,h=u.length;f<h;f++)this.expandByObject(u[f],i);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,i){return i.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Gi),Gi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let i,r;return e.normal.x>0?(i=e.normal.x*this.min.x,r=e.normal.x*this.max.x):(i=e.normal.x*this.max.x,r=e.normal.x*this.min.x),e.normal.y>0?(i+=e.normal.y*this.min.y,r+=e.normal.y*this.max.y):(i+=e.normal.y*this.max.y,r+=e.normal.y*this.min.y),e.normal.z>0?(i+=e.normal.z*this.min.z,r+=e.normal.z*this.max.z):(i+=e.normal.z*this.max.z,r+=e.normal.z*this.min.z),i<=-e.constant&&r>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(cl),Ju.subVectors(this.max,cl),Kr.subVectors(e.a,cl),Qr.subVectors(e.b,cl),Jr.subVectors(e.c,cl),hs.subVectors(Qr,Kr),ds.subVectors(Jr,Qr),Xs.subVectors(Kr,Jr);let i=[0,-hs.z,hs.y,0,-ds.z,ds.y,0,-Xs.z,Xs.y,hs.z,0,-hs.x,ds.z,0,-ds.x,Xs.z,0,-Xs.x,-hs.y,hs.x,0,-ds.y,ds.x,0,-Xs.y,Xs.x,0];return!Ld(i,Kr,Qr,Jr,Ju)||(i=[1,0,0,0,1,0,0,0,1],!Ld(i,Kr,Qr,Jr,Ju))?!1:($u.crossVectors(hs,ds),i=[$u.x,$u.y,$u.z],Ld(i,Kr,Qr,Jr,Ju))}clampPoint(e,i){return i.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Gi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Gi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ca[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ca[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ca[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ca[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ca[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ca[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ca[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ca[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ca),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Ca=[new ct,new ct,new ct,new ct,new ct,new ct,new ct,new ct],Gi=new ct,Qu=new Ml,Kr=new ct,Qr=new ct,Jr=new ct,hs=new ct,ds=new ct,Xs=new ct,cl=new ct,Ju=new ct,$u=new ct,qs=new ct;function Ld(o,e,i,r,u){for(let f=0,h=o.length-3;f<=h;f+=3){qs.fromArray(o,f);const d=u.x*Math.abs(qs.x)+u.y*Math.abs(qs.y)+u.z*Math.abs(qs.z),m=e.dot(qs),p=i.dot(qs),S=r.dot(qs);if(Math.max(-Math.max(m,p,S),Math.min(m,p,S))>d)return!1}return!0}const En=new ct,tc=new Pe;let UT=0;class js extends Js{constructor(e,i,r=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:UT++}),this.name="",this.array=e,this.itemSize=i,this.count=e!==void 0?e.length/i:0,this.normalized=r,this.usage=uT,this.updateRanges=[],this.gpuType=sa,this.version=0,this._normalizationScale=e!==void 0?kp(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,i,r){e*=this.itemSize,r*=i.itemSize;for(let u=0,f=this.itemSize;u<f;u++)this.array[e+u]=i.array[r+u];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let i=0,r=this.count;i<r;i++)tc.fromBufferAttribute(this,i),tc.applyMatrix3(e),this.setXY(i,tc.x,tc.y);else if(this.itemSize===3)for(let i=0,r=this.count;i<r;i++)En.fromBufferAttribute(this,i),En.applyMatrix3(e),this.setXYZ(i,En.x,En.y,En.z);return this}applyMatrix4(e){for(let i=0,r=this.count;i<r;i++)En.fromBufferAttribute(this,i),En.applyMatrix4(e),this.setXYZ(i,En.x,En.y,En.z);return this}applyNormalMatrix(e){for(let i=0,r=this.count;i<r;i++)En.fromBufferAttribute(this,i),En.applyNormalMatrix(e),this.setXYZ(i,En.x,En.y,En.z);return this}transformDirection(e){for(let i=0,r=this.count;i<r;i++)En.fromBufferAttribute(this,i),En.transformDirection(e),this.setXYZ(i,En.x,En.y,En.z);return this}set(e,i=0){return this.array.set(e,i),this}getComponent(e,i){let r=this.array[e*this.itemSize+i];return this.normalized&&(r=this._denormalize(r)),r}setComponent(e,i,r){return this.normalized&&(r=this._normalize(r)),this.array[e*this.itemSize+i]=r,this}getX(e){let i=this.array[e*this.itemSize];return this.normalized&&(i=this._denormalize(i)),i}setX(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize]=i,this}getY(e){let i=this.array[e*this.itemSize+1];return this.normalized&&(i=this._denormalize(i)),i}setY(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+1]=i,this}getZ(e){let i=this.array[e*this.itemSize+2];return this.normalized&&(i=this._denormalize(i)),i}setZ(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+2]=i,this}getW(e){let i=this.array[e*this.itemSize+3];return this.normalized&&(i=this._denormalize(i)),i}setW(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+3]=i,this}setXY(e,i,r){return e*=this.itemSize,this.normalized&&(i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=i,this.array[e+1]=r,this}setXYZ(e,i,r,u){return e*=this.itemSize,this.normalized&&(i=this._normalize(i),r=this._normalize(r),u=this._normalize(u)),this.array[e+0]=i,this.array[e+1]=r,this.array[e+2]=u,this}setXYZW(e,i,r,u,f){return e*=this.itemSize,this.normalized&&(i=this._normalize(i),r=this._normalize(r),u=this._normalize(u),f=this._normalize(f)),this.array[e+0]=i,this.array[e+1]=r,this.array[e+2]=u,this.array[e+3]=f,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const i=this._normalizationScale;return i!==void 0?Math.max(e/i,-1):gT(e,this.array)}_normalize(e){const i=this._normalizationScale;return i!==void 0?Math.round(e*i):_T(e,this.array)}}class qx extends js{constructor(e,i,r){super(new Uint16Array(e),i,r)}}class Wx extends js{constructor(e,i,r){super(new Uint32Array(e),i,r)}}class Oa extends js{constructor(e,i,r){super(new Float32Array(e),i,r)}}const LT=new Ml,fl=new ct,Od=new ct;class qp{constructor(e=new ct,i=-1){this.isSphere=!0,this.center=e,this.radius=i}set(e,i){return this.center.copy(e),this.radius=i,this}setFromPoints(e,i){const r=this.center;i!==void 0?r.copy(i):LT.setFromPoints(e).getCenter(r);let u=0;for(let f=0,h=e.length;f<h;f++)u=Math.max(u,r.distanceToSquared(e[f]));return this.radius=Math.sqrt(u),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const i=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=i*i}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,i){const r=this.center.distanceToSquared(e);return i.copy(e),r>this.radius*this.radius&&(i.sub(this.center).normalize(),i.multiplyScalar(this.radius).add(this.center)),i}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;fl.subVectors(e,this.center);const i=fl.lengthSq();if(i>this.radius*this.radius){const r=Math.sqrt(i),u=(r-this.radius)*.5;this.center.addScaledVector(fl,u/r),this.radius+=u}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Od.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(fl.copy(e.center).add(Od)),this.expandByPoint(fl.copy(e.center).sub(Od))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let OT=0;const Ci=new vn,Pd=new gi,$r=new ct,mi=new Ml,hl=new Ml,Un=new ct;class $s extends Js{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:OT++}),this.uuid=Sl(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(cT(e)?Wx:qx)(e,1):this.index=e,this}setIndirect(e,i=0){return this.indirect=e,this.indirectOffset=i,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,i){return this.attributes[e]=i,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,i,r=0){this.groups.push({start:e,count:i,materialIndex:r})}clearGroups(){this.groups=[]}setDrawRange(e,i){this.drawRange.start=e,this.drawRange.count=i}applyMatrix4(e){const i=this.attributes.position;i!==void 0&&(i.applyMatrix4(e),i.needsUpdate=!0);const r=this.attributes.normal;if(r!==void 0){const f=new he().getNormalMatrix(e);r.applyNormalMatrix(f),r.needsUpdate=!0}const u=this.attributes.tangent;return u!==void 0&&(u.transformDirection(e),u.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Ci.makeRotationFromQuaternion(e),this.applyMatrix4(Ci),this}rotateX(e){return Ci.makeRotationX(e),this.applyMatrix4(Ci),this}rotateY(e){return Ci.makeRotationY(e),this.applyMatrix4(Ci),this}rotateZ(e){return Ci.makeRotationZ(e),this.applyMatrix4(Ci),this}translate(e,i,r){return Ci.makeTranslation(e,i,r),this.applyMatrix4(Ci),this}scale(e,i,r){return Ci.makeScale(e,i,r),this.applyMatrix4(Ci),this}lookAt(e){return Pd.lookAt(e),Pd.updateMatrix(),this.applyMatrix4(Pd.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter($r).negate(),this.translate($r.x,$r.y,$r.z),this}setFromPoints(e){const i=this.getAttribute("position");if(i===void 0){const r=[];for(let u=0,f=e.length;u<f;u++){const h=e[u];r.push(h.x,h.y,h.z||0)}this.setAttribute("position",new Oa(r,3))}else{const r=Math.min(e.length,i.count);for(let u=0;u<r;u++){const f=e[u];i.setXYZ(u,f.x,f.y,f.z||0)}e.length>i.count&&fe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),i.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ml);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Fe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new ct(-1/0,-1/0,-1/0),new ct(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),i)for(let r=0,u=i.length;r<u;r++){const f=i[r];mi.setFromBufferAttribute(f),this.morphTargetsRelative?(Un.addVectors(this.boundingBox.min,mi.min),this.boundingBox.expandByPoint(Un),Un.addVectors(this.boundingBox.max,mi.max),this.boundingBox.expandByPoint(Un)):(this.boundingBox.expandByPoint(mi.min),this.boundingBox.expandByPoint(mi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Fe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new qp);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Fe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new ct,1/0);return}if(e){const r=this.boundingSphere.center;if(mi.setFromBufferAttribute(e),i)for(let f=0,h=i.length;f<h;f++){const d=i[f];hl.setFromBufferAttribute(d),this.morphTargetsRelative?(Un.addVectors(mi.min,hl.min),mi.expandByPoint(Un),Un.addVectors(mi.max,hl.max),mi.expandByPoint(Un)):(mi.expandByPoint(hl.min),mi.expandByPoint(hl.max))}mi.getCenter(r);let u=0;for(let f=0,h=e.count;f<h;f++)Un.fromBufferAttribute(e,f),u=Math.max(u,r.distanceToSquared(Un));if(i)for(let f=0,h=i.length;f<h;f++){const d=i[f],m=this.morphTargetsRelative;for(let p=0,S=d.count;p<S;p++)Un.fromBufferAttribute(d,p),m&&($r.fromBufferAttribute(e,p),Un.add($r)),u=Math.max(u,r.distanceToSquared(Un))}this.boundingSphere.radius=Math.sqrt(u),isNaN(this.boundingSphere.radius)&&Fe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,i=this.attributes;if(e===null||i.position===void 0||i.normal===void 0||i.uv===void 0){Fe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const r=i.position,u=i.normal,f=i.uv;let h=this.getAttribute("tangent");(h===void 0||h.count!==r.count)&&(h=new js(new Float32Array(4*r.count),4),this.setAttribute("tangent",h));const d=[],m=[],p=new Uint8Array(r.count);for(let J=0;J<r.count;J++)d[J]=new ct,m[J]=new ct;const S=new ct,_=new ct,v=new ct,M=new Pe,b=new Pe,N=new Pe,x=new ct,y=new ct;function U(J,B,q){p[J]=p[B]=p[q]=1,S.fromBufferAttribute(r,J),_.fromBufferAttribute(r,B),v.fromBufferAttribute(r,q),M.fromBufferAttribute(f,J),b.fromBufferAttribute(f,B),N.fromBufferAttribute(f,q),_.sub(S),v.sub(S),b.sub(M),N.sub(M);const tt=1/(b.x*N.y-N.x*b.y);isFinite(tt)&&(x.copy(_).multiplyScalar(N.y).addScaledVector(v,-b.y).multiplyScalar(tt),y.copy(v).multiplyScalar(b.x).addScaledVector(_,-N.x).multiplyScalar(tt),d[J].add(x),d[B].add(x),d[q].add(x),m[J].add(y),m[B].add(y),m[q].add(y))}let I=this.groups;I.length===0&&(I=[{start:0,count:e.count}]);for(let J=0,B=I.length;J<B;++J){const q=I[J],tt=q.start,ht=q.count;for(let k=tt,at=tt+ht;k<at;k+=3)U(e.getX(k+0),e.getX(k+1),e.getX(k+2))}const L=new ct,F=new ct,z=new ct,T=new ct;function D(J){z.fromBufferAttribute(u,J),T.copy(z);const B=d[J];L.copy(B),L.sub(z.multiplyScalar(z.dot(B))).normalize(),F.crossVectors(T,B);const tt=F.dot(m[J])<0?-1:1;h.setXYZW(J,L.x,L.y,L.z,tt)}for(let J=0,B=r.count;J<B;++J)p[J]&&D(J);this._transformed=!0}computeVertexNormals(){const e=this.index,i=this.getAttribute("position");if(i!==void 0){let r=this.getAttribute("normal");if(r===void 0||r.count!==i.count)r=new js(new Float32Array(i.count*3),3),this.setAttribute("normal",r);else for(let v=0,M=r.count;v<M;v++)r.setXYZ(v,0,0,0);const u=new ct,f=new ct,h=new ct,d=new ct,m=new ct,p=new ct,S=new ct,_=new ct;if(e)for(let v=0,M=e.count;v<M;v+=3){const b=e.getX(v+0),N=e.getX(v+1),x=e.getX(v+2);u.fromBufferAttribute(i,b),f.fromBufferAttribute(i,N),h.fromBufferAttribute(i,x),S.subVectors(h,f),_.subVectors(u,f),S.cross(_),d.fromBufferAttribute(r,b),m.fromBufferAttribute(r,N),p.fromBufferAttribute(r,x),d.add(S),m.add(S),p.add(S),r.setXYZ(b,d.x,d.y,d.z),r.setXYZ(N,m.x,m.y,m.z),r.setXYZ(x,p.x,p.y,p.z)}else for(let v=0,M=i.count;v<M;v+=3)u.fromBufferAttribute(i,v+0),f.fromBufferAttribute(i,v+1),h.fromBufferAttribute(i,v+2),S.subVectors(h,f),_.subVectors(u,f),S.cross(_),r.setXYZ(v+0,S.x,S.y,S.z),r.setXYZ(v+1,S.x,S.y,S.z),r.setXYZ(v+2,S.x,S.y,S.z);this.normalizeNormals(),r.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let i=0,r=e.count;i<r;i++)Un.fromBufferAttribute(e,i),Un.normalize(),e.setXYZ(i,Un.x,Un.y,Un.z)}toNonIndexed(){function e(d,m){const p=d.array,S=d.itemSize,_=d.normalized,v=new p.constructor(m.length*S);let M=0,b=0;for(let N=0,x=m.length;N<x;N++){d.isInterleavedBufferAttribute?M=m[N]*d.data.stride+d.offset:M=m[N]*S;for(let y=0;y<S;y++)v[b++]=p[M++]}return new js(v,S,_)}if(this.index===null)return fe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const i=new $s,r=this.index.array,u=this.attributes;for(const d in u){const m=u[d],p=e(m,r);i.setAttribute(d,p)}const f=this.morphAttributes;for(const d in f){const m=[],p=f[d];for(let S=0,_=p.length;S<_;S++){const v=p[S],M=e(v,r);m.push(M)}i.morphAttributes[d]=m}i.morphTargetsRelative=this.morphTargetsRelative;const h=this.groups;for(let d=0,m=h.length;d<m;d++){const p=h[d];i.addGroup(p.start,p.count,p.materialIndex)}return i}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const m=this.parameters;for(const p in m)m[p]!==void 0&&(e[p]=m[p]);return e}e.data={attributes:{}};const i=this.index;i!==null&&(e.data.index={type:i.array.constructor.name,array:Array.prototype.slice.call(i.array)});const r=this.attributes;for(const m in r){const p=r[m];e.data.attributes[m]=p.toJSON(e.data)}const u={};let f=!1;for(const m in this.morphAttributes){const p=this.morphAttributes[m],S=[];for(let _=0,v=p.length;_<v;_++){const M=p[_];S.push(M.toJSON(e.data))}S.length>0&&(u[m]=S,f=!0)}f&&(e.data.morphAttributes=u,e.data.morphTargetsRelative=this.morphTargetsRelative);const h=this.groups;h.length>0&&(e.data.groups=JSON.parse(JSON.stringify(h)));const d=this.boundingSphere;return d!==null&&(e.data.boundingSphere=d.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const i={};this.name=e.name;const r=e.index;r!==null&&this.setIndex(r.clone());const u=e.attributes;for(const p in u){const S=u[p];this.setAttribute(p,S.clone(i))}const f=e.morphAttributes;for(const p in f){const S=[],_=f[p];for(let v=0,M=_.length;v<M;v++)S.push(_[v].clone(i));this.morphAttributes[p]=S}this.morphTargetsRelative=e.morphTargetsRelative;const h=e.groups;for(let p=0,S=h.length;p<S;p++){const _=h[p];this.addGroup(_.start,_.count,_.materialIndex)}const d=e.boundingBox;d!==null&&(this.boundingBox=d.clone());const m=e.boundingSphere;return m!==null&&(this.boundingSphere=m.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Id=new ct,PT=new ct,IT=new he;class ms{constructor(e=new ct(1,0,0),i=0){this.isPlane=!0,this.normal=e,this.constant=i}set(e,i){return this.normal.copy(e),this.constant=i,this}setComponents(e,i,r,u){return this.normal.set(e,i,r),this.constant=u,this}setFromNormalAndCoplanarPoint(e,i){return this.normal.copy(e),this.constant=-i.dot(this.normal),this}setFromCoplanarPoints(e,i,r){const u=Id.subVectors(r,i).cross(PT.subVectors(e,i)).normalize();return this.setFromNormalAndCoplanarPoint(u,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,i){return i.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,i,r=!0){const u=e.delta(Id),f=this.normal.dot(u);if(f===0)return this.distanceToPoint(e.start)===0?i.copy(e.start):null;const h=-(e.start.dot(this.normal)+this.constant)/f;return r===!0&&(h<0||h>1)?null:i.copy(e.start).addScaledVector(u,h)}intersectsLine(e){const i=this.distanceToPoint(e.start),r=this.distanceToPoint(e.end);return i<0&&r>0||r<0&&i>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,i){const r=i||IT.getNormalMatrix(e),u=this.coplanarPoint(Id).applyMatrix4(e),f=this.normal.applyMatrix3(r).normalize();return this.constant=-u.dot(f),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let zT=0;class Uc extends Js{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:zT++}),this.uuid=Sl(),this.name="",this.type="Material",this.blending=gl,this.side=Zs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Sx,this.blendDst=Mx,this.blendEquation=no,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ve(0,0,0),this.blendAlpha=0,this.depthFunc=_l,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=iT,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=gd,this.stencilZFail=gd,this.stencilZPass=gd,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const i in e){const r=e[i];if(r===void 0){fe(`Material: parameter '${i}' has value of undefined.`);continue}const u=this[i];if(u===void 0){fe(`Material: '${i}' is not a property of THREE.${this.type}.`);continue}u&&u.isColor?u.set(r):u&&u.isVector2&&r&&r.isVector2||u&&u.isEuler&&r&&r.isEuler||u&&u.isVector3&&r&&r.isVector3?u.copy(r):this[i]=r}}toJSON(e){const i=e===void 0||typeof e=="string";i&&(e={textures:{},images:{}});const r={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};r.uuid=this.uuid,r.type=this.type,r.blending=this.blending,r.side=this.side,r.shadowSide=this.shadowSide,r.vertexColors=this.vertexColors,r.opacity=this.opacity,r.transparent=this.transparent,r.blendSrc=this.blendSrc,r.blendDst=this.blendDst,r.blendEquation=this.blendEquation,r.blendSrcAlpha=this.blendSrcAlpha,r.blendDstAlpha=this.blendDstAlpha,r.blendEquationAlpha=this.blendEquationAlpha,r.blendColor=this.blendColor.getHex(),r.blendAlpha=this.blendAlpha,r.depthFunc=this.depthFunc,r.depthTest=this.depthTest,r.depthWrite=this.depthWrite,r.colorWrite=this.colorWrite,r.clipIntersection=this.clipIntersection,r.clipShadows=this.clipShadows,r.stencilWriteMask=this.stencilWriteMask,r.stencilFunc=this.stencilFunc,r.stencilRef=this.stencilRef,r.stencilFuncMask=this.stencilFuncMask,r.stencilFail=this.stencilFail,r.stencilZFail=this.stencilZFail,r.stencilZPass=this.stencilZPass,r.stencilWrite=this.stencilWrite,r.polygonOffset=this.polygonOffset,r.polygonOffsetFactor=this.polygonOffsetFactor,r.polygonOffsetUnits=this.polygonOffsetUnits,r.dithering=this.dithering,r.alphaTest=this.alphaTest,r.alphaHash=this.alphaHash,r.alphaToCoverage=this.alphaToCoverage,r.premultipliedAlpha=this.premultipliedAlpha,r.forceSinglePass=this.forceSinglePass,r.allowOverride=this.allowOverride,r.visible=this.visible,r.toneMapped=this.toneMapped,r.name=this.name,this.color&&this.color.isColor&&(r.color=this.color.getHex()),this.roughness!==void 0&&(r.roughness=this.roughness),this.metalness!==void 0&&(r.metalness=this.metalness),this.sheen!==void 0&&(r.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(r.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(r.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(r.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(r.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(r.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(r.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(r.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(r.shininess=this.shininess),this.clearcoat!==void 0&&(r.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(r.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(r.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(r.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(r.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(r.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(r.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,r.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(r.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(r.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(r.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(r.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(r.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(r.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(r.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(r.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(r.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(r.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(r.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(r.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(r.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(r.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(r.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(r.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(r.lightMap=this.lightMap.toJSON(e).uuid,r.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(r.aoMap=this.aoMap.toJSON(e).uuid,r.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(r.bumpMap=this.bumpMap.toJSON(e).uuid,r.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(r.normalMap=this.normalMap.toJSON(e).uuid,r.normalMapType=this.normalMapType,r.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(r.displacementMap=this.displacementMap.toJSON(e).uuid,r.displacementScale=this.displacementScale,r.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(r.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(r.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(r.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(r.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(r.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(r.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(r.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(r.combine=this.combine)),this.envMapRotation!==void 0&&(r.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(r.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(r.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(r.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(r.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(r.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(r.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(r.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(r.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(r.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(r.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(r.size=this.size),this.sizeAttenuation!==void 0&&(r.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(r.clippingPlanes=this.clippingPlanes.map(f=>f.toJSON())),this.rotation!==void 0&&(r.rotation=this.rotation),this.depthPacking!==void 0&&(r.depthPacking=this.depthPacking),this.linewidth!==void 0&&(r.linewidth=this.linewidth),this.linecap!==void 0&&(r.linecap=this.linecap),this.linejoin!==void 0&&(r.linejoin=this.linejoin),this.dashSize!==void 0&&(r.dashSize=this.dashSize),this.gapSize!==void 0&&(r.gapSize=this.gapSize),this.scale!==void 0&&(r.scale=this.scale),this.wireframe!==void 0&&(r.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(r.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(r.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(r.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(r.flatShading=this.flatShading),this.fog!==void 0&&(r.fog=this.fog),Object.keys(this.userData).length>0&&(r.userData=this.userData);function u(f){const h=[];for(const d in f){const m=f[d];delete m.metadata,h.push(m)}return h}if(i){const f=u(e.textures),h=u(e.images);f.length>0&&(r.textures=f),h.length>0&&(r.images=h)}return r}fromJSON(e,i){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ve().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(r=>new ms().fromJSON(r))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=i[e.map]||null),e.matcap!==void 0&&(this.matcap=i[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=i[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=i[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=i[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let r=e.normalScale;Array.isArray(r)===!1&&(r=[r,r]),this.normalScale=new Pe().fromArray(r)}return e.displacementMap!==void 0&&(this.displacementMap=i[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=i[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=i[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=i[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=i[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=i[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=i[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=i[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=i[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=i[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=i[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=i[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=i[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=i[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Pe().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=i[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=i[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=i[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=i[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=i[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=i[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=i[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=i[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const i=e.clippingPlanes;let r=null;if(i!==null){const u=i.length;r=new Array(u);for(let f=0;f!==u;++f)r[f]=i[f].clone()}return this.clippingPlanes=r,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Na=new ct,zd=new ct,ec=new ct,nc=new ct;class BT{constructor(e=new ct,i=new ct(0,0,-1)){this.origin=e,this.direction=i}set(e,i){return this.origin.copy(e),this.direction.copy(i),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,i){return i.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Na)),this}closestPointToPoint(e,i){i.subVectors(e,this.origin);const r=i.dot(this.direction);return r<0?i.copy(this.origin):i.copy(this.origin).addScaledVector(this.direction,r)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const i=Na.subVectors(e,this.origin).dot(this.direction);return i<0?this.origin.distanceToSquared(e):(Na.copy(this.origin).addScaledVector(this.direction,i),Na.distanceToSquared(e))}distanceSqToSegment(e,i,r,u){zd.copy(e).add(i).multiplyScalar(.5),ec.copy(i).sub(e).normalize(),nc.copy(this.origin).sub(zd);const f=e.distanceTo(i)*.5,h=-this.direction.dot(ec),d=nc.dot(this.direction),m=-nc.dot(ec),p=nc.lengthSq(),S=Math.abs(1-h*h);let _,v,M,b;if(S>0)if(_=h*m-d,v=h*d-m,b=f*S,_>=0)if(v>=-b)if(v<=b){const N=1/S;_*=N,v*=N,M=_*(_+h*v+2*d)+v*(h*_+v+2*m)+p}else v=f,_=Math.max(0,-(h*v+d)),M=-_*_+v*(v+2*m)+p;else v=-f,_=Math.max(0,-(h*v+d)),M=-_*_+v*(v+2*m)+p;else v<=-b?(_=Math.max(0,-(-h*f+d)),v=_>0?-f:Math.min(Math.max(-f,-m),f),M=-_*_+v*(v+2*m)+p):v<=b?(_=0,v=Math.min(Math.max(-f,-m),f),M=v*(v+2*m)+p):(_=Math.max(0,-(h*f+d)),v=_>0?f:Math.min(Math.max(-f,-m),f),M=-_*_+v*(v+2*m)+p);else v=h>0?-f:f,_=Math.max(0,-(h*v+d)),M=-_*_+v*(v+2*m)+p;return r&&r.copy(this.origin).addScaledVector(this.direction,_),u&&u.copy(zd).addScaledVector(ec,v),M}intersectSphere(e,i){if(e.radius<0)return null;Na.subVectors(e.center,this.origin);const r=Na.dot(this.direction),u=Na.dot(Na)-r*r,f=e.radius*e.radius;if(u>f)return null;const h=Math.sqrt(f-u),d=r-h,m=r+h;return m<0?null:d<0?this.at(m,i):this.at(d,i)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const i=e.normal.dot(this.direction);if(i===0)return e.distanceToPoint(this.origin)===0?0:null;const r=-(this.origin.dot(e.normal)+e.constant)/i;return r>=0?r:null}intersectPlane(e,i){const r=this.distanceToPlane(e);return r===null?null:this.at(r,i)}intersectsPlane(e){const i=e.distanceToPoint(this.origin);return i===0||e.normal.dot(this.direction)*i<0}intersectBox(e,i){let r,u,f,h,d,m;const p=1/this.direction.x,S=1/this.direction.y,_=1/this.direction.z,v=this.origin;return p>=0?(r=(e.min.x-v.x)*p,u=(e.max.x-v.x)*p):(r=(e.max.x-v.x)*p,u=(e.min.x-v.x)*p),S>=0?(f=(e.min.y-v.y)*S,h=(e.max.y-v.y)*S):(f=(e.max.y-v.y)*S,h=(e.min.y-v.y)*S),r>h||f>u||((f>r||isNaN(r))&&(r=f),(h<u||isNaN(u))&&(u=h),_>=0?(d=(e.min.z-v.z)*_,m=(e.max.z-v.z)*_):(d=(e.max.z-v.z)*_,m=(e.min.z-v.z)*_),r>m||d>u)||((d>r||r!==r)&&(r=d),(m<u||u!==u)&&(u=m),u<0)?null:this.at(r>=0?r:u,i)}intersectsBox(e){return this.intersectBox(e,Na)!==null}intersectTriangle(e,i,r,u,f){const h=this.origin,d=this.direction,m=d.x,p=d.y,S=d.z,_=e.x-h.x,v=e.y-h.y,M=e.z-h.z,b=i.x-h.x,N=i.y-h.y,x=i.z-h.z,y=r.x-h.x,U=r.y-h.y,I=r.z-h.z,L=Math.abs(m),F=Math.abs(p),z=Math.abs(S);let T,D,J,B,q,tt,ht,k,at,Y,X,ut;if(L>=F&&L>=z?(J=m,tt=_,at=b,ut=y,m>=0?(T=p,D=S,B=v,q=M,ht=N,k=x,Y=U,X=I):(T=S,D=p,B=M,q=v,ht=x,k=N,Y=I,X=U)):F>=z?(J=p,tt=v,at=N,ut=U,p>=0?(T=S,D=m,B=M,q=_,ht=x,k=b,Y=I,X=y):(T=m,D=S,B=_,q=M,ht=b,k=x,Y=y,X=I)):(J=S,tt=M,at=x,ut=I,S>=0?(T=m,D=p,B=_,q=v,ht=b,k=N,Y=y,X=U):(T=p,D=m,B=v,q=_,ht=N,k=b,Y=U,X=y)),J===0)return null;const it=T/J,ft=D/J,Mt=1/J,qt=B-it*tt,ee=q-ft*tt,w=ht-it*at,Q=k-ft*at,xt=Y-it*ut,Et=X-ft*ut,Tt=xt*Q-Et*w,Gt=qt*Et-ee*xt,$t=w*ee-Q*qt;if(u){if(Tt<0||Gt<0||$t<0)return null}else if((Tt<0||Gt<0||$t<0)&&(Tt>0||Gt>0||$t>0))return null;const yt=Tt+Gt+$t;if(yt===0)return null;const Nt=Mt*(Tt*tt+Gt*at+$t*ut);return(yt>0?Nt<0:Nt>0)?null:this.at(Nt/yt,f)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class FT extends Uc{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ve(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qs,this.combine=yx,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Ov=new vn,Ws=new BT,ic=new qp,Pv=new ct,ac=new ct,sc=new ct,rc=new ct,Bd=new ct,oc=new ct,Iv=new ct,lc=new ct;class Ss extends gi{constructor(e=new $s,i=new FT){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=i,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,i){return super.copy(e,i),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const i=this.geometry.morphAttributes,r=Object.keys(i);if(r.length>0){const u=i[r[0]];if(u!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let f=0,h=u.length;f<h;f++){const d=u[f].name||String(f);this.morphTargetInfluences.push(0),this.morphTargetDictionary[d]=f}}}}getVertexPosition(e,i){const r=this.geometry,u=r.attributes.position,f=r.morphAttributes.position,h=r.morphTargetsRelative;i.fromBufferAttribute(u,e);const d=this.morphTargetInfluences;if(f&&d){oc.set(0,0,0);for(let m=0,p=f.length;m<p;m++){const S=d[m],_=f[m];S!==0&&(Bd.fromBufferAttribute(_,e),h?oc.addScaledVector(Bd,S):oc.addScaledVector(Bd.sub(i),S))}i.add(oc)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,i){const r=this.geometry,u=this.material,f=this.matrixWorld;u!==void 0&&(r.boundingSphere===null&&r.computeBoundingSphere(),ic.copy(r.boundingSphere),ic.applyMatrix4(f),Ws.copy(e.ray).recast(e.near),!(ic.containsPoint(Ws.origin)===!1&&(Ws.intersectSphere(ic,Pv)===null||Ws.origin.distanceToSquared(Pv)>(e.far-e.near)**2))&&(Ov.copy(f).invert(),Ws.copy(e.ray).applyMatrix4(Ov),!(r.boundingBox!==null&&Ws.intersectsBox(r.boundingBox)===!1)&&this._computeIntersections(e,i,Ws)))}_computeIntersections(e,i,r){let u;const f=this.geometry,h=this.material,d=f.index,m=f.attributes.position,p=f.attributes.uv,S=f.attributes.uv1,_=f.attributes.normal,v=f.groups,M=f.drawRange;if(d!==null)if(Array.isArray(h))for(let b=0,N=v.length;b<N;b++){const x=v[b],y=h[x.materialIndex],U=Math.max(x.start,M.start),I=Math.min(d.count,Math.min(x.start+x.count,M.start+M.count));for(let L=U,F=I;L<F;L+=3){const z=d.getX(L),T=d.getX(L+1),D=d.getX(L+2);u=uc(this,y,e,r,p,S,_,z,T,D),u&&(u.faceIndex=Math.floor(L/3),u.face.materialIndex=x.materialIndex,i.push(u))}}else{const b=Math.max(0,M.start),N=Math.min(d.count,M.start+M.count);for(let x=b,y=N;x<y;x+=3){const U=d.getX(x),I=d.getX(x+1),L=d.getX(x+2);u=uc(this,h,e,r,p,S,_,U,I,L),u&&(u.faceIndex=Math.floor(x/3),i.push(u))}}else if(m!==void 0)if(Array.isArray(h))for(let b=0,N=v.length;b<N;b++){const x=v[b],y=h[x.materialIndex],U=Math.max(x.start,M.start),I=Math.min(m.count,Math.min(x.start+x.count,M.start+M.count));for(let L=U,F=I;L<F;L+=3){const z=L,T=L+1,D=L+2;u=uc(this,y,e,r,p,S,_,z,T,D),u&&(u.faceIndex=Math.floor(L/3),u.face.materialIndex=x.materialIndex,i.push(u))}}else{const b=Math.max(0,M.start),N=Math.min(m.count,M.start+M.count);for(let x=b,y=N;x<y;x+=3){const U=x,I=x+1,L=x+2;u=uc(this,h,e,r,p,S,_,U,I,L),u&&(u.faceIndex=Math.floor(x/3),i.push(u))}}}}function HT(o,e,i,r,u,f,h,d){let m;if(e.side===ai?m=r.intersectTriangle(h,f,u,!0,d):m=r.intersectTriangle(u,f,h,e.side===Zs,d),m===null)return null;lc.copy(d),lc.applyMatrix4(o.matrixWorld);const p=i.ray.origin.distanceTo(lc);return p<i.near||p>i.far?null:{distance:p,point:lc.clone(),object:o}}function uc(o,e,i,r,u,f,h,d,m,p){o.getVertexPosition(d,ac),o.getVertexPosition(m,sc),o.getVertexPosition(p,rc);const S=HT(o,e,i,r,ac,sc,rc,Iv);if(S){const _=new ct;Vi.getBarycoord(Iv,ac,sc,rc,_),u&&(S.uv=Vi.getInterpolatedAttribute(u,d,m,p,_,new Pe)),f&&(S.uv1=Vi.getInterpolatedAttribute(f,d,m,p,_,new Pe)),h&&(S.normal=Vi.getInterpolatedAttribute(h,d,m,p,_,new ct),S.normal.dot(r.direction)>0&&S.normal.multiplyScalar(-1));const v={a:d,b:m,c:p,normal:new ct,materialIndex:0};Vi.getNormal(ac,sc,rc,v.normal),S.face=v,S.barycoord=_}return S}class GT extends Zn{constructor(e=null,i=1,r=1,u,f,h,d,m,p=Hn,S=Hn,_,v){super(null,h,d,m,p,S,u,f,_,v),this.isDataTexture=!0,this.image={data:e,width:i,height:r},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Ys=new qp,VT=new Pe(.5,.5),cc=new ct;class Nc{constructor(e=new ms,i=new ms,r=new ms,u=new ms,f=new ms,h=new ms){this.planes=[e,i,r,u,f,h]}set(e,i,r,u,f,h){const d=this.planes;return d[0].copy(e),d[1].copy(i),d[2].copy(r),d[3].copy(u),d[4].copy(f),d[5].copy(h),this}copy(e){const i=this.planes;for(let r=0;r<6;r++)i[r].copy(e.planes[r]);return this}setFromProjectionMatrix(e,i=ki,r=!1){const u=this.planes,f=e.elements,h=f[0],d=f[1],m=f[2],p=f[3],S=f[4],_=f[5],v=f[6],M=f[7],b=f[8],N=f[9],x=f[10],y=f[11],U=f[12],I=f[13],L=f[14],F=f[15];if(u[0].setComponents(p-h,M-S,y-b,F-U).normalize(),u[1].setComponents(p+h,M+S,y+b,F+U).normalize(),u[2].setComponents(p+d,M+_,y+N,F+I).normalize(),u[3].setComponents(p-d,M-_,y-N,F-I).normalize(),r)u[4].setComponents(m,v,x,L).normalize(),u[5].setComponents(p-m,M-v,y-x,F-L).normalize();else if(u[4].setComponents(p-m,M-v,y-x,F-L).normalize(),i===ki)u[5].setComponents(p+m,M+v,y+x,F+L).normalize();else if(i===Rc)u[5].setComponents(m,v,x,L).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+i);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ys.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const i=e.geometry;i.boundingSphere===null&&i.computeBoundingSphere(),Ys.copy(i.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ys)}intersectsSprite(e){Ys.center.set(0,0,0);const i=VT.distanceTo(e.center);return Ys.radius=.7071067811865476+i,Ys.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ys)}intersectsSphere(e){const i=this.planes,r=e.center,u=-e.radius;for(let f=0;f<6;f++)if(i[f].distanceToPoint(r)<u)return!1;return!0}intersectsBox(e){const i=this.planes;for(let r=0;r<6;r++){const u=i[r];if(cc.x=u.normal.x>0?e.max.x:e.min.x,cc.y=u.normal.y>0?e.max.y:e.min.y,cc.z=u.normal.z>0?e.max.z:e.min.z,u.distanceToPoint(cc)<0)return!1}return!0}containsPoint(e){const i=this.planes;for(let r=0;r<6;r++)if(i[r].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const zv=new vn;class Wp{constructor(){this.coordinateSystem=ki,this._frustums=[],this._count=0}setFromArrayCamera(e){const i=e.cameras,r=this._frustums;for(let u=0;u<i.length;u++){const f=i[u];zv.multiplyMatrices(f.projectionMatrix,f.matrixWorldInverse),r[u]===void 0&&(r[u]=new Nc),r[u].setFromProjectionMatrix(zv,f.coordinateSystem,f.reversedDepth)}return this._count=i.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const i=this._frustums;for(let r=0;r<this._count;r++)if(i[r].intersectsObject(e))return!0;return!1}intersectsSprite(e){const i=this._frustums;for(let r=0;r<this._count;r++)if(i[r].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const i=this._frustums;for(let r=0;r<this._count;r++)if(i[r].intersectsSphere(e))return!0;return!1}intersectsBox(e){const i=this._frustums;for(let r=0;r<this._count;r++)if(i[r].intersectsBox(e))return!0;return!1}containsPoint(e){const i=this._frustums;for(let r=0;r<this._count;r++)if(i[r].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const i=this._frustums,r=e._frustums;for(let u=0;u<e._count;u++)i[u]===void 0&&(i[u]=new Nc),i[u].copy(r[u]);return this._count=e._count,this}clone(){return new Wp().copy(this)}}class Yx extends Zn{constructor(e=[],i=oo,r,u,f,h,d,m,p,S){super(e,i,r,u,f,h,d,m,p,S),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class uo extends Zn{constructor(e,i,r=la,u,f,h,d=Hn,m=Hn,p,S=xs,_=1){if(S!==xs&&S!==vs)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const v={width:e,height:i,depth:_};super(v,u,f,h,d,m,S,r,p),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Xp(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const i=super.toJSON(e);return i.compareFunction=this.compareFunction,i}}class jx extends uo{constructor(e,i=la,r=oo,u,f,h=Hn,d=Hn,m,p=xs){const S={width:e,height:e,depth:1},_=[S,S,S,S,S,S];super(e,e,i,r,u,f,h,d,m,p),this.image=_,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Zx extends Zn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class yl extends $s{constructor(e=1,i=1,r=1,u=1,f=1,h=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:i,depth:r,widthSegments:u,heightSegments:f,depthSegments:h};const d=this;u=Math.floor(u),f=Math.floor(f),h=Math.floor(h);const m=[],p=[],S=[],_=[];let v=0,M=0;b("z","y","x",-1,-1,r,i,e,h,f,0),b("z","y","x",1,-1,r,i,-e,h,f,1),b("x","z","y",1,1,e,r,i,u,h,2),b("x","z","y",1,-1,e,r,-i,u,h,3),b("x","y","z",1,-1,e,i,r,u,f,4),b("x","y","z",-1,-1,e,i,-r,u,f,5),this.setIndex(m),this.setAttribute("position",new Oa(p,3)),this.setAttribute("normal",new Oa(S,3)),this.setAttribute("uv",new Oa(_,2));function b(N,x,y,U,I,L,F,z,T,D,J){const B=L/T,q=F/D,tt=L/2,ht=F/2,k=z/2,at=T+1,Y=D+1;let X=0,ut=0;const it=new ct;for(let ft=0;ft<Y;ft++){const Mt=ft*q-ht;for(let qt=0;qt<at;qt++){const ee=qt*B-tt;it[N]=ee*U,it[x]=Mt*I,it[y]=k,p.push(it.x,it.y,it.z),it[N]=0,it[x]=0,it[y]=z>0?1:-1,S.push(it.x,it.y,it.z),_.push(qt/T),_.push(1-ft/D),X+=1}}for(let ft=0;ft<D;ft++)for(let Mt=0;Mt<T;Mt++){const qt=v+Mt+at*ft,ee=v+Mt+at*(ft+1),w=v+(Mt+1)+at*(ft+1),Q=v+(Mt+1)+at*ft;m.push(qt,ee,Q),m.push(ee,w,Q),ut+=6}d.addGroup(M,ut,J),M+=ut,v+=X}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new yl(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class El extends $s{constructor(e=1,i=1,r=1,u=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:i,widthSegments:r,heightSegments:u};const f=e/2,h=i/2,d=Math.floor(r),m=Math.floor(u),p=d+1,S=m+1,_=e/d,v=i/m,M=[],b=[],N=[],x=[];for(let y=0;y<S;y++){const U=y*v-h;for(let I=0;I<p;I++){const L=I*_-f;b.push(L,-U,0),N.push(0,0,1),x.push(I/d),x.push(1-y/m)}}for(let y=0;y<m;y++)for(let U=0;U<d;U++){const I=U+p*y,L=U+p*(y+1),F=U+1+p*(y+1),z=U+1+p*y;M.push(I,L,z),M.push(L,F,z)}this.setIndex(M),this.setAttribute("position",new Oa(b,3)),this.setAttribute("normal",new Oa(N,3)),this.setAttribute("uv",new Oa(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new El(e.width,e.height,e.widthSegments,e.heightSegments)}}function co(o){const e={};for(const i in o){e[i]={};for(const r in o[i]){const u=o[i][r];if(Bv(u))u.isRenderTargetTexture?(fe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[i][r]=null):e[i][r]=u.clone();else if(Array.isArray(u))if(Bv(u[0])){const f=[];for(let h=0,d=u.length;h<d;h++)f[h]=u[h].clone();e[i][r]=f}else e[i][r]=u.slice();else e[i][r]=u}}return e}function jn(o){const e={};for(let i=0;i<o.length;i++){const r=co(o[i]);for(const u in r)e[u]=r[u]}return e}function Bv(o){return o&&(o.isColor||o.isMatrix3||o.isMatrix4||o.isVector2||o.isVector3||o.isVector4||o.isTexture||o.isQuaternion)}function kT(o){const e=[];for(let i=0;i<o.length;i++)e.push(o[i].clone());return e}function Kx(o){const e=o.getRenderTarget();return e===null?o.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:we.workingColorSpace}const XT={clone:co,merge:jn};var qT=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,WT=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ms extends Uc{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=qT,this.fragmentShader=WT,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=co(e.uniforms),this.uniformsGroups=kT(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const i=super.toJSON(e);i.glslVersion=this.glslVersion,i.uniforms={};for(const u in this.uniforms){const h=this.uniforms[u].value;h&&h.isTexture?i.uniforms[u]={type:"t",value:h.toJSON(e).uuid}:h&&h.isColor?i.uniforms[u]={type:"c",value:h.getHex()}:h&&h.isVector2?i.uniforms[u]={type:"v2",value:h.toArray()}:h&&h.isVector3?i.uniforms[u]={type:"v3",value:h.toArray()}:h&&h.isVector4?i.uniforms[u]={type:"v4",value:h.toArray()}:h&&h.isMatrix3?i.uniforms[u]={type:"m3",value:h.toArray()}:h&&h.isMatrix4?i.uniforms[u]={type:"m4",value:h.toArray()}:i.uniforms[u]={value:h}}Object.keys(this.defines).length>0&&(i.defines=this.defines),i.vertexShader=this.vertexShader,i.fragmentShader=this.fragmentShader,i.lights=this.lights,i.clipping=this.clipping;const r={};for(const u in this.extensions)this.extensions[u]===!0&&(r[u]=!0);return Object.keys(r).length>0&&(i.extensions=r),i}fromJSON(e,i){if(super.fromJSON(e,i),e.uniforms!==void 0)for(const r in e.uniforms){const u=e.uniforms[r];switch(this.uniforms[r]={},u.type){case"t":this.uniforms[r].value=i[u.value]||null;break;case"c":this.uniforms[r].value=new Ve().setHex(u.value);break;case"v2":this.uniforms[r].value=new Pe().fromArray(u.value);break;case"v3":this.uniforms[r].value=new ct().fromArray(u.value);break;case"v4":this.uniforms[r].value=new hn().fromArray(u.value);break;case"m3":this.uniforms[r].value=new he().fromArray(u.value);break;case"m4":this.uniforms[r].value=new vn().fromArray(u.value);break;default:this.uniforms[r].value=u.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const r in e.extensions)this.extensions[r]=e.extensions[r];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class YT extends Ms{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class jT extends Uc{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=eT,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class ZT extends Uc{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const fc=new ct,hc=new fo,ea=new ct;class Qx extends gi{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new vn,this.projectionMatrix=new vn,this.projectionMatrixInverse=new vn,this.coordinateSystem=ki,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,i){return super.copy(e,i),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(fc,hc,ea),ea.x===1&&ea.y===1&&ea.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(fc,hc,ea.set(1,1,1)).invert()}updateWorldMatrix(e,i,r=!1){super.updateWorldMatrix(e,i,r),this.matrixWorld.decompose(fc,hc,ea),ea.x===1&&ea.y===1&&ea.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(fc,hc,ea.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const ps=new ct,Fv=new Pe,Hv=new Pe;class ia extends Qx{constructor(e=50,i=1,r=.1,u=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=r,this.far=u,this.focus=10,this.aspect=i,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const i=.5*this.getFilmHeight()/e;this.fov=Dp*2*Math.atan(i),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(_d*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Dp*2*Math.atan(Math.tan(_d*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,i,r){ps.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ps.x,ps.y).multiplyScalar(-e/ps.z),ps.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),r.set(ps.x,ps.y).multiplyScalar(-e/ps.z)}getViewSize(e,i){return this.getViewBounds(e,Fv,Hv),i.subVectors(Hv,Fv)}setViewOffset(e,i,r,u,f,h){this.aspect=e/i,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=r,this.view.offsetY=u,this.view.width=f,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let i=e*Math.tan(_d*.5*this.fov)/this.zoom,r=2*i,u=this.aspect*r,f=-.5*u;const h=this.view;if(this.view!==null&&this.view.enabled){const m=h.fullWidth,p=h.fullHeight;f+=h.offsetX*u/m,i-=h.offsetY*r/p,u*=h.width/m,r*=h.height/p}const d=this.filmOffset;d!==0&&(f+=e*d/this.getFilmWidth()),this.projectionMatrix.makePerspective(f,f+u,i,i-r,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.fov=this.fov,i.object.zoom=this.zoom,i.object.near=this.near,i.object.far=this.far,i.object.focus=this.focus,i.object.aspect=this.aspect,this.view!==null&&(i.object.view=Object.assign({},this.view)),i.object.filmGauge=this.filmGauge,i.object.filmOffset=this.filmOffset,i}}class Jx extends Qx{constructor(e=-1,i=1,r=1,u=-1,f=.1,h=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=i,this.top=r,this.bottom=u,this.near=f,this.far=h,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,i,r,u,f,h){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=r,this.view.offsetY=u,this.view.width=f,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),i=(this.top-this.bottom)/(2*this.zoom),r=(this.right+this.left)/2,u=(this.top+this.bottom)/2;let f=r-e,h=r+e,d=u+i,m=u-i;if(this.view!==null&&this.view.enabled){const p=(this.right-this.left)/this.view.fullWidth/this.zoom,S=(this.top-this.bottom)/this.view.fullHeight/this.zoom;f+=p*this.view.offsetX,h=f+p*this.view.width,d-=S*this.view.offsetY,m=d-S*this.view.height}this.projectionMatrix.makeOrthographic(f,h,d,m,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.zoom=this.zoom,i.object.left=this.left,i.object.right=this.right,i.object.top=this.top,i.object.bottom=this.bottom,i.object.near=this.near,i.object.far=this.far,this.view!==null&&(i.object.view=Object.assign({},this.view)),i}}const to=-90,eo=1;class Up extends gi{constructor(e,i,r){super(),this.type="CubeCamera",this.renderTarget=r,this.coordinateSystem=null,this.activeMipmapLevel=0;const u=new ia(to,eo,e,i);u.layers=this.layers,this.add(u);const f=new ia(to,eo,e,i);f.layers=this.layers,this.add(f);const h=new ia(to,eo,e,i);h.layers=this.layers,this.add(h);const d=new ia(to,eo,e,i);d.layers=this.layers,this.add(d);const m=new ia(to,eo,e,i);m.layers=this.layers,this.add(m);const p=new ia(to,eo,e,i);p.layers=this.layers,this.add(p)}updateCoordinateSystem(){const e=this.coordinateSystem,i=this.children.concat(),[r,u,f,h,d,m]=i;for(const p of i)this.remove(p);if(e===ki)r.up.set(0,1,0),r.lookAt(1,0,0),u.up.set(0,1,0),u.lookAt(-1,0,0),f.up.set(0,0,-1),f.lookAt(0,1,0),h.up.set(0,0,1),h.lookAt(0,-1,0),d.up.set(0,1,0),d.lookAt(0,0,1),m.up.set(0,1,0),m.lookAt(0,0,-1);else if(e===Rc)r.up.set(0,-1,0),r.lookAt(-1,0,0),u.up.set(0,-1,0),u.lookAt(1,0,0),f.up.set(0,0,1),f.lookAt(0,1,0),h.up.set(0,0,-1),h.lookAt(0,-1,0),d.up.set(0,-1,0),d.lookAt(0,0,1),m.up.set(0,-1,0),m.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const p of i)this.add(p),p.updateMatrixWorld()}update(e,i){this.parent===null&&this.updateMatrixWorld();const{renderTarget:r,activeMipmapLevel:u}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[f,h,d,m,p,S]=this.children,_=e.getRenderTarget(),v=e.getActiveCubeFace(),M=e.getActiveMipmapLevel(),b=e.xr.enabled;e.xr.enabled=!1;const N=r.texture.mipmapsAutoUpdate;r.texture.mipmapsAutoUpdate=!1;let x=!1;e.isWebGLRenderer===!0?x=e.state.buffers.depth.getReversed():x=e.reversedDepthBuffer,e.setRenderTarget(r,0,u),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,f),e.setRenderTarget(r,1,u),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,h),e.setRenderTarget(r,2,u),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,d),e.setRenderTarget(r,3,u),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,m),e.setRenderTarget(r,4,u),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,p),r.texture.mipmapsAutoUpdate=N,e.setRenderTarget(r,5,u),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,S),e.setRenderTarget(_,v,M),e.xr.enabled=b,r.texture.needsPMREMUpdate=!0}}class KT extends ia{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function Gv(o,e,i,r){const u=QT(r);switch(i){case Px:return o*e;case zx:return o*e/u.components*u.byteLength;case Hp:return o*e/u.components*u.byteLength;case Ks:return o*e*2/u.components*u.byteLength;case Gp:return o*e*2/u.components*u.byteLength;case Ix:return o*e*3/u.components*u.byteLength;case ra:return o*e*4/u.components*u.byteLength;case Vp:return o*e*4/u.components*u.byteLength;case gc:case _c:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*8;case vc:case xc:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case np:case ap:return Math.max(o,16)*Math.max(e,8)/4;case ep:case ip:return Math.max(o,8)*Math.max(e,8)/2;case sp:case rp:case lp:case up:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*8;case op:case Ec:case cp:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case fp:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case hp:return Math.floor((o+4)/5)*Math.floor((e+3)/4)*16;case dp:return Math.floor((o+4)/5)*Math.floor((e+4)/5)*16;case pp:return Math.floor((o+5)/6)*Math.floor((e+4)/5)*16;case mp:return Math.floor((o+5)/6)*Math.floor((e+5)/6)*16;case gp:return Math.floor((o+7)/8)*Math.floor((e+4)/5)*16;case _p:return Math.floor((o+7)/8)*Math.floor((e+5)/6)*16;case vp:return Math.floor((o+7)/8)*Math.floor((e+7)/8)*16;case xp:return Math.floor((o+9)/10)*Math.floor((e+4)/5)*16;case Sp:return Math.floor((o+9)/10)*Math.floor((e+5)/6)*16;case Mp:return Math.floor((o+9)/10)*Math.floor((e+7)/8)*16;case yp:return Math.floor((o+9)/10)*Math.floor((e+9)/10)*16;case Ep:return Math.floor((o+11)/12)*Math.floor((e+9)/10)*16;case Tp:return Math.floor((o+11)/12)*Math.floor((e+11)/12)*16;case bp:case Ap:case Rp:return Math.ceil(o/4)*Math.ceil(e/4)*16;case Cp:case Np:return Math.ceil(o/4)*Math.ceil(e/4)*8;case Tc:case wp:return Math.ceil(o/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${i} format.`)}function QT(o){switch(o){case wi:case Dx:return{byteLength:1,components:1};case xl:case Ux:case ua:return{byteLength:2,components:1};case Bp:case Fp:return{byteLength:2,components:4};case la:case zp:case sa:return{byteLength:4,components:1};case Lx:case Ox:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${o}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ip}}));typeof window<"u"&&(window.__THREE__?fe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ip);function $x(){let o=null,e=!1,i=null,r=null;function u(f,h){r=o.requestAnimationFrame(u),i(f,h)}return{start:function(){e!==!0&&i!==null&&o!==null&&(r=o.requestAnimationFrame(u),e=!0)},stop:function(){o!==null&&o.cancelAnimationFrame(r),e=!1},setAnimationLoop:function(f){i=f},setContext:function(f){o=f}}}function JT(o){const e=new WeakMap;function i(d,m){const p=d.array,S=d.usage,_=p.byteLength,v=o.createBuffer();o.bindBuffer(m,v),o.bufferData(m,p,S),d.onUploadCallback();let M;if(p instanceof Float32Array)M=o.FLOAT;else if(typeof Float16Array<"u"&&p instanceof Float16Array)M=o.HALF_FLOAT;else if(p instanceof Uint16Array)d.isFloat16BufferAttribute?M=o.HALF_FLOAT:M=o.UNSIGNED_SHORT;else if(p instanceof Int16Array)M=o.SHORT;else if(p instanceof Uint32Array)M=o.UNSIGNED_INT;else if(p instanceof Int32Array)M=o.INT;else if(p instanceof Int8Array)M=o.BYTE;else if(p instanceof Uint8Array)M=o.UNSIGNED_BYTE;else if(p instanceof Uint8ClampedArray)M=o.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+p);return{buffer:v,type:M,bytesPerElement:p.BYTES_PER_ELEMENT,version:d.version,size:_}}function r(d,m,p){const S=m.array,_=m.updateRanges;if(o.bindBuffer(p,d),_.length===0)o.bufferSubData(p,0,S);else{_.sort((M,b)=>M.start-b.start);let v=0;for(let M=1;M<_.length;M++){const b=_[v],N=_[M];N.start<=b.start+b.count+1?b.count=Math.max(b.count,N.start+N.count-b.start):(++v,_[v]=N)}_.length=v+1;for(let M=0,b=_.length;M<b;M++){const N=_[M];o.bufferSubData(p,N.start*S.BYTES_PER_ELEMENT,S,N.start,N.count)}m.clearUpdateRanges()}m.onUploadCallback()}function u(d){return d.isInterleavedBufferAttribute&&(d=d.data),e.get(d)}function f(d){d.isInterleavedBufferAttribute&&(d=d.data);const m=e.get(d);m&&(o.deleteBuffer(m.buffer),e.delete(d))}function h(d,m){if(d.isInterleavedBufferAttribute&&(d=d.data),d.isGLBufferAttribute){const S=e.get(d);(!S||S.version<d.version)&&e.set(d,{buffer:d.buffer,type:d.type,bytesPerElement:d.elementSize,version:d.version});return}const p=e.get(d);if(p===void 0)e.set(d,i(d,m));else if(p.version<d.version){if(p.size!==d.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(p.buffer,d,m),p.version=d.version}}return{get:u,remove:f,update:h}}var $T=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,tb=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,eb=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,nb=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ib=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ab=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,sb=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,rb=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ob=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,lb=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ub=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,cb=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,fb=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,hb=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,db=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,pb=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,mb=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,gb=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,_b=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,vb=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,xb=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Sb=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Mb=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,yb=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Eb=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Tb=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,bb=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ab=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Rb=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Cb="gl_FragColor = linearToOutputTexel( gl_FragColor );",Nb=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,wb=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Db=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Ub=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Lb=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ob=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Pb=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ib=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,zb=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Bb=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Fb=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Hb=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Gb=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Vb=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,kb=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Xb=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,qb=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Wb=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Yb=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,jb=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Zb=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Kb=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Qb=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Jb=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,$b=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,tA=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,eA=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,nA=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,iA=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,aA=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,sA=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,rA=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,oA=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,lA=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,uA=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,cA=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,fA=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,hA=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,dA=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,pA=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,mA=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gA=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,_A=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,vA=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,xA=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,SA=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,MA=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,yA=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,EA=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,TA=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,bA=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,AA=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,RA=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,CA=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,NA=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,wA=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,DA=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,UA=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,LA=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,OA=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,PA=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,IA=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,zA=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,BA=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,FA=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,HA=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,GA=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,VA=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,kA=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,XA=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,qA=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,WA=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,YA=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,jA=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ZA=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,KA=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,QA=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const JA=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,$A=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,t1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,e1=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,n1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,i1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,a1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,s1=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,r1=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,o1=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,l1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,u1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,c1=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,f1=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,h1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,d1=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,p1=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,m1=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,g1=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,_1=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,v1=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,x1=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,S1=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,M1=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,y1=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,E1=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,T1=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,b1=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,A1=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,R1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,C1=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,N1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,w1=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,D1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Se={alphahash_fragment:$T,alphahash_pars_fragment:tb,alphamap_fragment:eb,alphamap_pars_fragment:nb,alphatest_fragment:ib,alphatest_pars_fragment:ab,aomap_fragment:sb,aomap_pars_fragment:rb,batching_pars_vertex:ob,batching_vertex:lb,begin_vertex:ub,beginnormal_vertex:cb,bsdfs:fb,iridescence_fragment:hb,bumpmap_pars_fragment:db,clipping_planes_fragment:pb,clipping_planes_pars_fragment:mb,clipping_planes_pars_vertex:gb,clipping_planes_vertex:_b,color_fragment:vb,color_pars_fragment:xb,color_pars_vertex:Sb,color_vertex:Mb,common:yb,defaultnormal_vertex:Eb,displacementmap_pars_vertex:Tb,displacementmap_vertex:bb,emissivemap_fragment:Ab,emissivemap_pars_fragment:Rb,colorspace_fragment:Cb,colorspace_pars_fragment:Nb,envmap_fragment:wb,envmap_common_pars_fragment:Db,envmap_pars_fragment:Ub,envmap_pars_vertex:Lb,envmap_physical_pars_fragment:Xb,envmap_vertex:Ob,fog_vertex:Pb,fog_pars_vertex:Ib,fog_fragment:zb,fog_pars_fragment:Bb,gradientmap_pars_fragment:Fb,lightmap_pars_fragment:Hb,lights_lambert_fragment:Gb,lights_lambert_pars_fragment:Vb,lights_pars_begin:kb,lights_toon_fragment:qb,lights_toon_pars_fragment:Wb,lights_phong_fragment:Yb,lights_phong_pars_fragment:jb,lights_physical_fragment:Zb,lights_physical_pars_fragment:Kb,lights_fragment_begin:Qb,lights_fragment_maps:Jb,lights_fragment_end:$b,lightprobes_pars_fragment:tA,logdepthbuf_fragment:eA,logdepthbuf_pars_fragment:nA,logdepthbuf_pars_vertex:iA,logdepthbuf_vertex:aA,map_fragment:sA,map_pars_fragment:rA,map_particle_fragment:oA,map_particle_pars_fragment:lA,metalnessmap_fragment:uA,metalnessmap_pars_fragment:cA,morphinstance_vertex:fA,morphcolor_vertex:hA,morphnormal_vertex:dA,morphtarget_pars_vertex:pA,morphtarget_vertex:mA,normal_fragment_begin:gA,normal_fragment_maps:_A,normal_pars_fragment:vA,normal_pars_vertex:xA,normal_vertex:SA,normalmap_pars_fragment:MA,clearcoat_normal_fragment_begin:yA,clearcoat_normal_fragment_maps:EA,clearcoat_pars_fragment:TA,iridescence_pars_fragment:bA,opaque_fragment:AA,packing:RA,premultiplied_alpha_fragment:CA,project_vertex:NA,dithering_fragment:wA,dithering_pars_fragment:DA,roughnessmap_fragment:UA,roughnessmap_pars_fragment:LA,shadowmap_pars_fragment:OA,shadowmap_pars_vertex:PA,shadowmap_vertex:IA,shadowmask_pars_fragment:zA,skinbase_vertex:BA,skinning_pars_vertex:FA,skinning_vertex:HA,skinnormal_vertex:GA,specularmap_fragment:VA,specularmap_pars_fragment:kA,tonemapping_fragment:XA,tonemapping_pars_fragment:qA,transmission_fragment:WA,transmission_pars_fragment:YA,uv_pars_fragment:jA,uv_pars_vertex:ZA,uv_vertex:KA,worldpos_vertex:QA,background_vert:JA,background_frag:$A,backgroundCube_vert:t1,backgroundCube_frag:e1,cube_vert:n1,cube_frag:i1,depth_vert:a1,depth_frag:s1,distance_vert:r1,distance_frag:o1,equirect_vert:l1,equirect_frag:u1,linedashed_vert:c1,linedashed_frag:f1,meshbasic_vert:h1,meshbasic_frag:d1,meshlambert_vert:p1,meshlambert_frag:m1,meshmatcap_vert:g1,meshmatcap_frag:_1,meshnormal_vert:v1,meshnormal_frag:x1,meshphong_vert:S1,meshphong_frag:M1,meshphysical_vert:y1,meshphysical_frag:E1,meshtoon_vert:T1,meshtoon_frag:b1,points_vert:A1,points_frag:R1,shadow_vert:C1,shadow_frag:N1,sprite_vert:w1,sprite_frag:D1},Xt={common:{diffuse:{value:new Ve(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new he}},envmap:{envMap:{value:null},envMapRotation:{value:new he},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new he}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new he}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new he},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new he},normalScale:{value:new Pe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new he},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new he}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new he}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new he}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ve(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ve(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0},uvTransform:{value:new he}},sprite:{diffuse:{value:new Ve(16777215)},opacity:{value:1},center:{value:new Pe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}}},aa={basic:{uniforms:jn([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.fog]),vertexShader:Se.meshbasic_vert,fragmentShader:Se.meshbasic_frag},lambert:{uniforms:jn([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,Xt.lights,{emissive:{value:new Ve(0)},envMapIntensity:{value:1}}]),vertexShader:Se.meshlambert_vert,fragmentShader:Se.meshlambert_frag},phong:{uniforms:jn([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,Xt.lights,{emissive:{value:new Ve(0)},specular:{value:new Ve(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Se.meshphong_vert,fragmentShader:Se.meshphong_frag},standard:{uniforms:jn([Xt.common,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.roughnessmap,Xt.metalnessmap,Xt.fog,Xt.lights,{emissive:{value:new Ve(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Se.meshphysical_vert,fragmentShader:Se.meshphysical_frag},toon:{uniforms:jn([Xt.common,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.gradientmap,Xt.fog,Xt.lights,{emissive:{value:new Ve(0)}}]),vertexShader:Se.meshtoon_vert,fragmentShader:Se.meshtoon_frag},matcap:{uniforms:jn([Xt.common,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,{matcap:{value:null}}]),vertexShader:Se.meshmatcap_vert,fragmentShader:Se.meshmatcap_frag},points:{uniforms:jn([Xt.points,Xt.fog]),vertexShader:Se.points_vert,fragmentShader:Se.points_frag},dashed:{uniforms:jn([Xt.common,Xt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Se.linedashed_vert,fragmentShader:Se.linedashed_frag},depth:{uniforms:jn([Xt.common,Xt.displacementmap]),vertexShader:Se.depth_vert,fragmentShader:Se.depth_frag},normal:{uniforms:jn([Xt.common,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,{opacity:{value:1}}]),vertexShader:Se.meshnormal_vert,fragmentShader:Se.meshnormal_frag},sprite:{uniforms:jn([Xt.sprite,Xt.fog]),vertexShader:Se.sprite_vert,fragmentShader:Se.sprite_frag},background:{uniforms:{uvTransform:{value:new he},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Se.background_vert,fragmentShader:Se.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new he}},vertexShader:Se.backgroundCube_vert,fragmentShader:Se.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Se.cube_vert,fragmentShader:Se.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Se.equirect_vert,fragmentShader:Se.equirect_frag},distance:{uniforms:jn([Xt.common,Xt.displacementmap,{referencePosition:{value:new ct},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Se.distance_vert,fragmentShader:Se.distance_frag},shadow:{uniforms:jn([Xt.lights,Xt.fog,{color:{value:new Ve(0)},opacity:{value:1}}]),vertexShader:Se.shadow_vert,fragmentShader:Se.shadow_frag}};aa.physical={uniforms:jn([aa.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new he},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new he},clearcoatNormalScale:{value:new Pe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new he},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new he},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new he},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new he},sheen:{value:0},sheenColor:{value:new Ve(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new he},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new he},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new he},transmissionSamplerSize:{value:new Pe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new he},attenuationDistance:{value:0},attenuationColor:{value:new Ve(0)},specularColor:{value:new Ve(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new he},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new he},anisotropyVector:{value:new Pe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new he}}]),vertexShader:Se.meshphysical_vert,fragmentShader:Se.meshphysical_frag};const dc={r:0,b:0,g:0},U1=new vn,tS=new he;tS.set(-1,0,0,0,1,0,0,0,1);function L1(o,e,i,r,u,f){const h=new Ve(0);let d=u===!0?0:1,m,p,S=null,_=0,v=null;function M(U){let I=U.isScene===!0?U.background:null;if(I&&I.isTexture){const L=U.backgroundBlurriness>0;I=e.get(I,L)}return I}function b(U){let I=!1;const L=M(U);L===null?x(h,d):L&&L.isColor&&(x(L,1),I=!0);const F=o.xr.getEnvironmentBlendMode();F==="additive"?i.buffers.color.setClear(0,0,0,1,f):F==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,f),(o.autoClear||I)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),o.clear(o.autoClearColor,o.autoClearDepth,o.autoClearStencil))}function N(U,I){const L=M(I);L&&L.isCubeTexture?(p===void 0&&(p=new Ss(new yl(1,1,1),new Ms({name:"BackgroundCubeMaterial",uniforms:co(aa.backgroundCube.uniforms),vertexShader:aa.backgroundCube.vertexShader,fragmentShader:aa.backgroundCube.fragmentShader,side:ai,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),p.geometry.deleteAttribute("normal"),p.geometry.deleteAttribute("uv"),p.onBeforeRender=function(F,z,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(p.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(p)),p.material.uniforms.envMap.value=L,p.material.uniforms.backgroundBlurriness.value=I.backgroundBlurriness,p.material.uniforms.backgroundIntensity.value=I.backgroundIntensity,p.material.uniforms.backgroundRotation.value.setFromMatrix4(U1.makeRotationFromEuler(I.backgroundRotation)).transpose(),L.isRenderTargetTexture===!1&&p.material.uniforms.backgroundRotation.value.premultiply(tS),p.material.toneMapped=we.getTransfer(L.colorSpace)!==Ye,(S!==L||_!==L.version||v!==o.toneMapping)&&(p.material.needsUpdate=!0,S=L,_=L.version,v=o.toneMapping),p.layers.enableAll(),U.unshift(p,p.geometry,p.material,0,0,null)):L&&L.isTexture&&(m===void 0&&(m=new Ss(new El(2,2),new Ms({name:"BackgroundMaterial",uniforms:co(aa.background.uniforms),vertexShader:aa.background.vertexShader,fragmentShader:aa.background.fragmentShader,side:Zs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),m.geometry.deleteAttribute("normal"),Object.defineProperty(m.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(m)),m.material.uniforms.t2D.value=L,m.material.uniforms.backgroundIntensity.value=I.backgroundIntensity,m.material.toneMapped=we.getTransfer(L.colorSpace)!==Ye,L.matrixAutoUpdate===!0&&L.updateMatrix(),m.material.uniforms.uvTransform.value.copy(L.matrix),(S!==L||_!==L.version||v!==o.toneMapping)&&(m.material.needsUpdate=!0,S=L,_=L.version,v=o.toneMapping),m.layers.enableAll(),U.unshift(m,m.geometry,m.material,0,0,null))}function x(U,I){U.getRGB(dc,Kx(o)),i.buffers.color.setClear(dc.r,dc.g,dc.b,I,f)}function y(){p!==void 0&&(p.geometry.dispose(),p.material.dispose(),p=void 0),m!==void 0&&(m.geometry.dispose(),m.material.dispose(),m=void 0)}return{getClearColor:function(){return h},setClearColor:function(U,I=1){h.set(U),d=I,x(h,d)},getClearAlpha:function(){return d},setClearAlpha:function(U){d=U,x(h,d)},render:b,addToRenderList:N,dispose:y}}function O1(o,e){const i=o.getParameter(o.MAX_VERTEX_ATTRIBS),r={},u=v(null);let f=u,h=!1;function d(q,tt,ht,k,at){let Y=!1;const X=_(q,k,ht,tt);f!==X&&(f=X,p(f.object)),Y=M(q,k,ht,at),Y&&b(q,k,ht,at),at!==null&&e.update(at,o.ELEMENT_ARRAY_BUFFER),(Y||h)&&(h=!1,L(q,tt,ht,k),at!==null&&o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,e.get(at).buffer))}function m(){return o.createVertexArray()}function p(q){return o.bindVertexArray(q)}function S(q){return o.deleteVertexArray(q)}function _(q,tt,ht,k){const at=k.wireframe===!0;let Y=r[tt.id];Y===void 0&&(Y={},r[tt.id]=Y);const X=q.isInstancedMesh===!0?q.id:0;let ut=Y[X];ut===void 0&&(ut={},Y[X]=ut);let it=ut[ht.id];it===void 0&&(it={},ut[ht.id]=it);let ft=it[at];return ft===void 0&&(ft=v(m()),it[at]=ft),ft}function v(q){const tt=[],ht=[],k=[];for(let at=0;at<i;at++)tt[at]=0,ht[at]=0,k[at]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:tt,enabledAttributes:ht,attributeDivisors:k,object:q,attributes:{},index:null}}function M(q,tt,ht,k){const at=f.attributes,Y=tt.attributes;let X=0;const ut=ht.getAttributes();for(const it in ut)if(ut[it].location>=0){const Mt=at[it];let qt=Y[it];if(qt===void 0&&(it==="instanceMatrix"&&q.instanceMatrix&&(qt=q.instanceMatrix),it==="instanceColor"&&q.instanceColor&&(qt=q.instanceColor)),Mt===void 0||Mt.attribute!==qt||qt&&Mt.data!==qt.data)return!0;X++}return f.attributesNum!==X||f.index!==k}function b(q,tt,ht,k){const at={},Y=tt.attributes;let X=0;const ut=ht.getAttributes();for(const it in ut)if(ut[it].location>=0){let Mt=Y[it];Mt===void 0&&(it==="instanceMatrix"&&q.instanceMatrix&&(Mt=q.instanceMatrix),it==="instanceColor"&&q.instanceColor&&(Mt=q.instanceColor));const qt={};qt.attribute=Mt,Mt&&Mt.data&&(qt.data=Mt.data),at[it]=qt,X++}f.attributes=at,f.attributesNum=X,f.index=k}function N(){const q=f.newAttributes;for(let tt=0,ht=q.length;tt<ht;tt++)q[tt]=0}function x(q){y(q,0)}function y(q,tt){const ht=f.newAttributes,k=f.enabledAttributes,at=f.attributeDivisors;ht[q]=1,k[q]===0&&(o.enableVertexAttribArray(q),k[q]=1),at[q]!==tt&&(o.vertexAttribDivisor(q,tt),at[q]=tt)}function U(){const q=f.newAttributes,tt=f.enabledAttributes;for(let ht=0,k=tt.length;ht<k;ht++)tt[ht]!==q[ht]&&(o.disableVertexAttribArray(ht),tt[ht]=0)}function I(q,tt,ht,k,at,Y,X){X===!0?o.vertexAttribIPointer(q,tt,ht,at,Y):o.vertexAttribPointer(q,tt,ht,k,at,Y)}function L(q,tt,ht,k){N();const at=k.attributes,Y=ht.getAttributes(),X=tt.defaultAttributeValues;for(const ut in Y){const it=Y[ut];if(it.location>=0){let ft=at[ut];if(ft===void 0&&(ut==="instanceMatrix"&&q.instanceMatrix&&(ft=q.instanceMatrix),ut==="instanceColor"&&q.instanceColor&&(ft=q.instanceColor)),ft!==void 0){const Mt=ft.normalized,qt=ft.itemSize,ee=e.get(ft);if(ee===void 0)continue;const w=ee.buffer,Q=ee.type,xt=ee.bytesPerElement,Et=Q===o.INT||Q===o.UNSIGNED_INT||ft.gpuType===zp;if(ft.isInterleavedBufferAttribute){const Tt=ft.data,Gt=Tt.isInterleavedBuffer===!0?Tt.stride:Tt.itemSize,$t=ft.offset;if(Tt.isInstancedInterleavedBuffer||Tt.isInstancedBufferAttribute){for(let yt=0;yt<it.locationSize;yt++)y(it.location+yt,Tt.meshPerAttribute);q.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=Tt.meshPerAttribute*Tt.count)}else for(let yt=0;yt<it.locationSize;yt++)x(it.location+yt);o.bindBuffer(o.ARRAY_BUFFER,w);for(let yt=0;yt<it.locationSize;yt++)I(it.location+yt,qt/it.locationSize,Q,Mt,Gt*xt,($t+qt/it.locationSize*yt)*xt,Et)}else{if(ft.isInstancedBufferAttribute){for(let Tt=0;Tt<it.locationSize;Tt++)y(it.location+Tt,ft.meshPerAttribute);q.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=ft.meshPerAttribute*ft.count)}else for(let Tt=0;Tt<it.locationSize;Tt++)x(it.location+Tt);o.bindBuffer(o.ARRAY_BUFFER,w);for(let Tt=0;Tt<it.locationSize;Tt++)I(it.location+Tt,qt/it.locationSize,Q,Mt,qt*xt,qt/it.locationSize*Tt*xt,Et)}}else if(X!==void 0){const Mt=X[ut];if(Mt!==void 0)switch(Mt.length){case 2:o.vertexAttrib2fv(it.location,Mt);break;case 3:o.vertexAttrib3fv(it.location,Mt);break;case 4:o.vertexAttrib4fv(it.location,Mt);break;default:o.vertexAttrib1fv(it.location,Mt)}}}}U()}function F(){J();for(const q in r){const tt=r[q];for(const ht in tt){const k=tt[ht];for(const at in k){const Y=k[at];for(const X in Y)S(Y[X].object),delete Y[X];delete k[at]}}delete r[q]}}function z(q){if(r[q.id]===void 0)return;const tt=r[q.id];for(const ht in tt){const k=tt[ht];for(const at in k){const Y=k[at];for(const X in Y)S(Y[X].object),delete Y[X];delete k[at]}}delete r[q.id]}function T(q){for(const tt in r){const ht=r[tt];for(const k in ht){const at=ht[k];if(at[q.id]===void 0)continue;const Y=at[q.id];for(const X in Y)S(Y[X].object),delete Y[X];delete at[q.id]}}}function D(q){for(const tt in r){const ht=r[tt],k=q.isInstancedMesh===!0?q.id:0,at=ht[k];if(at!==void 0){for(const Y in at){const X=at[Y];for(const ut in X)S(X[ut].object),delete X[ut];delete at[Y]}delete ht[k],Object.keys(ht).length===0&&delete r[tt]}}}function J(){B(),h=!0,f!==u&&(f=u,p(f.object))}function B(){u.geometry=null,u.program=null,u.wireframe=!1}return{setup:d,reset:J,resetDefaultState:B,dispose:F,releaseStatesOfGeometry:z,releaseStatesOfObject:D,releaseStatesOfProgram:T,initAttributes:N,enableAttribute:x,disableUnusedAttributes:U}}function P1(o,e,i){let r;function u(m){r=m}function f(m,p){o.drawArrays(r,m,p),i.update(p,r,1)}function h(m,p,S){S!==0&&(o.drawArraysInstanced(r,m,p,S),i.update(p,r,S))}function d(m,p,S){if(S===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(r,m,0,p,0,S);let v=0;for(let M=0;M<S;M++)v+=p[M];i.update(v,r,1)}this.setMode=u,this.render=f,this.renderInstances=h,this.renderMultiDraw=d}function I1(o,e,i,r){let u;function f(){if(u!==void 0)return u;if(e.has("EXT_texture_filter_anisotropic")===!0){const T=e.get("EXT_texture_filter_anisotropic");u=o.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else u=0;return u}function h(T){return!(T!==ra&&r.convert(T)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_FORMAT))}function d(T){const D=T===ua&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(T!==wi&&T!==sa&&!D&&r.convert(T)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_TYPE))}function m(T){if(T==="highp"){if(o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.HIGH_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.MEDIUM_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let p=i.precision!==void 0?i.precision:"highp";const S=m(p);S!==p&&(fe("WebGLRenderer:",p,"not supported, using",S,"instead."),p=S);const _=i.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),v=i.logarithmicDepthBuffer===!0&&_===!1;i.reversedDepthBuffer===!0&&_===!1&&fe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),i.logarithmicDepthBuffer===!0&&_===!0&&fe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const M=o.getParameter(o.MAX_TEXTURE_IMAGE_UNITS),b=o.getParameter(o.MAX_VERTEX_TEXTURE_IMAGE_UNITS),N=o.getParameter(o.MAX_TEXTURE_SIZE),x=o.getParameter(o.MAX_CUBE_MAP_TEXTURE_SIZE),y=o.getParameter(o.MAX_VERTEX_ATTRIBS),U=o.getParameter(o.MAX_VERTEX_UNIFORM_VECTORS),I=o.getParameter(o.MAX_VARYING_VECTORS),L=o.getParameter(o.MAX_FRAGMENT_UNIFORM_VECTORS),F=o.getParameter(o.MAX_SAMPLES),z=o.getParameter(o.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:f,getMaxPrecision:m,textureFormatReadable:h,textureTypeReadable:d,precision:p,logarithmicDepthBuffer:v,reversedDepthBuffer:_,maxTextures:M,maxVertexTextures:b,maxTextureSize:N,maxCubemapSize:x,maxAttributes:y,maxVertexUniforms:U,maxVaryings:I,maxFragmentUniforms:L,maxSamples:F,samples:z}}function z1(o){const e=this;let i=null,r=0,u=!1,f=!1;const h=new ms,d=new he,m={value:null,needsUpdate:!1};this.uniform=m,this.numPlanes=0,this.numIntersection=0,this.init=function(_,v){const M=_.length!==0||v||r!==0||u;return u=v,r=_.length,M},this.beginShadows=function(){f=!0,S(null)},this.endShadows=function(){f=!1},this.setGlobalState=function(_,v){i=S(_,v,0)},this.setState=function(_,v,M){const b=_.clippingPlanes,N=_.clipIntersection,x=_.clipShadows,y=o.get(_);if(!u||b===null||b.length===0||f&&!x)f?S(null):p();else{const U=f?0:r,I=U*4;let L=y.clippingState||null;m.value=L,L=S(b,v,I,M);for(let F=0;F!==I;++F)L[F]=i[F];y.clippingState=L,this.numIntersection=N?this.numPlanes:0,this.numPlanes+=U}};function p(){m.value!==i&&(m.value=i,m.needsUpdate=r>0),e.numPlanes=r,e.numIntersection=0}function S(_,v,M,b){const N=_!==null?_.length:0;let x=null;if(N!==0){if(x=m.value,b!==!0||x===null){const y=M+N*4,U=v.matrixWorldInverse;d.getNormalMatrix(U),(x===null||x.length<y)&&(x=new Float32Array(y));for(let I=0,L=M;I!==N;++I,L+=4)h.copy(_[I]).applyMatrix4(U,d),h.normal.toArray(x,L),x[L+3]=h.constant}m.value=x,m.needsUpdate=!0}return e.numPlanes=N,e.numIntersection=0,x}}class Yp extends oa{constructor(e=1,i={}){super(e,e,i),this.isWebGLCubeRenderTarget=!0;const r={width:e,height:e,depth:1},u=[r,r,r,r,r,r];this.texture=new Yx(u),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,i){this.texture.type=i.type,this.texture.colorSpace=i.colorSpace,this.texture.generateMipmaps=i.generateMipmaps,this.texture.minFilter=i.minFilter,this.texture.magFilter=i.magFilter;const r={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},u=new yl(5,5,5),f=new Ms({name:"CubemapFromEquirect",uniforms:co(r.uniforms),vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,side:ai,blending:so});f.uniforms.tEquirect.value=i;const h=new Ss(u,f),d=i.minFilter;return i.minFilter===_s&&(i.minFilter=ii),new Up(1,10,this).update(e,h),i.minFilter=d,h.geometry.dispose(),h.material.dispose(),this}clear(e,i=!0,r=!0,u=!0){const f=e.getRenderTarget();for(let h=0;h<6;h++)e.setRenderTarget(this,h),e.clear(i,r,u);e.setRenderTarget(f)}}const Vv=256,B1=3,F1=20,eS=256,nS=16,H1=3,G1=new ct,V1=new Ve;class wc{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Up(1,10,null),this._boxMesh=new Ss(new yl(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,i=0,r=.1,u=100,f={}){const{size:h=256,position:d=G1}=f,m=this._renderer;this._setSize(h);const p=this._allocateTarget(),S=this._getSourceTarget(!0);i>0&&(S.texture.mipmapsAutoUpdate=!1);const _=m.autoClear,v=m.autoClearColor,M=m.autoClearDepth,b=m.autoClearStencil,N=e.background;m.autoClear=!0,m.autoClearColor=!0,m.autoClearDepth=!0,m.autoClearStencil=!0,N===null&&(e.background=m.getClearColor(V1));const x=new Up(r,u,S);return x.position.copy(d),x.update(m,e),m.autoClear=_,m.autoClearColor=v,m.autoClearDepth=M,m.autoClearStencil=b,e.background=N,i>0&&(S.texture.mipmapsAutoUpdate=!0,this._blur(p,i)),this._applyPMREM(p),p}fromEquirectangular(e,i=null){return this._fromTexture(e,i)}fromCubemap(e,i=null){return this._fromTexture(e,i)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=qv(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Xv(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,i){return i>0?1-Math.sqrt(1-e/i):0}_setSize(e){this._cubeSize=Math.max(Vv,mT(e))}_fromTexture(e,i){e.mapping===oo||e.mapping===vl?this._setSize(e.image.length===0?Vv:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const r=i||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(r),r}_allocateTarget(){const e=this._cubeSize,i=kv(e,!1,!1),r=Math.log2(e)-B1;for(let u=0;u<=r;u++)i.texture.mipmaps.push({width:e>>u,height:e>>u});return i.texture.name="PMREM",i.texture.isPMREMTexture=!0,i}_getSourceTarget(e=!1){const i=this._cubeSize,r=this._sourceTarget;return(r===null||r.width!==i||e&&r.depthBuffer===!1)&&(r!==null&&r.dispose(),this._sourceTarget=kv(i,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,i,r){const u=this._boxMesh,f=this._cubeCamera;u.material=r,f.renderTarget=e,f.activeMipmapLevel=i;const h=e.width>>i;e.viewport.set(0,0,h,h),f.update(this._renderer,u),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let i;e.mapping===oo||e.mapping===vl?(this._cubemapMaterial===null&&(this._cubemapMaterial=qv()),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Xv()),i=this._equirectMaterial),i.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,i)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=k1(),this._integrationMaterial=X1());const i=this._cubeSize,r=e.texture.mipmaps.length-1,u=this._ggxMaterial.uniforms;u.envMap.value=this._sourceTarget.texture;const f=this._integrationMaterial.uniforms;f.envMap.value=this._sourceTarget.texture,f.sourceLod.value=Math.log2(i/nS);for(let h=0;h<=r;h++){const d=wc.lodToRoughness(h,r);if(h>r-H1)f.roughness.value=d,this._renderCube(e,h,this._integrationMaterial);else{const m=d>0?Math.log2(i)+.5*Math.log2(6/(eS*Math.pow(d,4)))+.5:0;u.roughness.value=d,u.lodBias.value=m,this._renderCube(e,h,this._ggxMaterial)}}}_blur(e,i){this._blurMaterial===null&&(this._blurMaterial=q1());const r=this._blurMaterial,u=r.uniforms,f=this._sourceTarget;u.sigma.value=Math.min(i,Math.PI)/Math.SQRT2,u.envMap.value=f.texture,this._renderCube(e,0,r),u.envMap.value=e.texture,this._renderCube(f,0,r)}}function kv(o,e,i){return new Yp(o,{minFilter:_s,generateMipmaps:e,type:ua,colorSpace:bc,depthBuffer:i})}function Tl(o,e,i){return new Ms({name:o,uniforms:e,vertexShader:Se.cube_vert,fragmentShader:i,side:ai,blending:so,depthTest:!1,depthWrite:!1})}function k1(){return Tl("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${eS}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function X1(){return Tl("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:nS}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function q1(){return Tl("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${F1}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Xv(){return Tl("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function qv(){return Tl("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function W1(o){let e=new WeakMap,i=new WeakMap,r=null;function u(v,M=!1){return v==null?null:M?h(v):f(v)}function f(v){if(v&&v.isTexture){const M=v.mapping;if(M===dd||M===pd)if(e.has(v)){const b=e.get(v).texture;return d(b,v.mapping)}else{const b=v.image;if(b&&b.height>0){const N=new Yp(b.height);return N.fromEquirectangularTexture(o,v),e.set(v,N),v.addEventListener("dispose",p),d(N.texture,v.mapping)}else return null}}return v}function h(v){if(v&&v.isTexture&&v.isPMREMTexture!==!0){const M=v.mapping,b=M===dd||M===pd,N=M===oo||M===vl;if(b||N){let x=i.get(v);const y=x!==void 0?x.texture.pmremVersion:0;if(v.isRenderTargetTexture&&v.pmremVersion!==y)return r===null&&(r=new wc(o)),x=b?r.fromEquirectangular(v,x):r.fromCubemap(v,x),x.texture.pmremVersion=v.pmremVersion,i.set(v,x),x.texture;if(x!==void 0)return x.texture;{const U=v.image;return b&&U&&U.height>0||N&&U&&m(U)?(r===null&&(r=new wc(o)),x=b?r.fromEquirectangular(v):r.fromCubemap(v),x.texture.pmremVersion=v.pmremVersion,i.set(v,x),v.addEventListener("dispose",S),x.texture):null}}}return v}function d(v,M){return M===dd?v.mapping=oo:M===pd&&(v.mapping=vl),v}function m(v){let M=0;const b=6;for(let N=0;N<b;N++)v[N]!==void 0&&M++;return M===b}function p(v){const M=v.target;M.removeEventListener("dispose",p);const b=e.get(M);b!==void 0&&(e.delete(M),b.dispose())}function S(v){const M=v.target;M.removeEventListener("dispose",S);const b=i.get(M);b!==void 0&&(i.delete(M),b.dispose())}function _(){e=new WeakMap,i=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:u,dispose:_}}function Y1(o){const e={};function i(r){if(e[r]!==void 0)return e[r];const u=o.getExtension(r);return e[r]=u,u}return{has:function(r){return i(r)!==null},init:function(){i("EXT_color_buffer_float"),i("WEBGL_clip_cull_distance"),i("OES_texture_float_linear"),i("EXT_color_buffer_half_float"),i("WEBGL_multisampled_render_to_texture"),i("WEBGL_render_shared_exponent")},get:function(r){const u=i(r);return u===null&&Sc("WebGLRenderer: "+r+" extension not supported."),u}}}function j1(o,e,i,r){const u={},f=new WeakMap,h=new FinalizationRegistry(b=>delete u[b]);function d(b){m(b.target)}function m(b){b.index!==null&&e.remove(b.index);for(const x in b.attributes)e.remove(b.attributes[x]);b.removeEventListener("dispose",d),delete u[b.id],h.unregister(b);const N=f.get(b);N&&(e.remove(N),f.delete(b)),r.releaseStatesOfGeometry(b),b.isInstancedBufferGeometry===!0&&delete b._maxInstanceCount,i.memory.geometries--}function p(b,N){return u[N.id]!==void 0||(N.addEventListener("dispose",d),u[N.id]=new WeakRef(N),h.register(N,N.id,N),i.memory.geometries++),N}function S(b){const N=b.attributes;for(const x in N)e.update(N[x],o.ARRAY_BUFFER)}function _(b){const N=b.index,x=b.attributes.position;let y=0;if(x===void 0)return;const U=N!==null?N.array.length:x.array.length/3-1,I=x.count>=65535?Wx:qx,L=new I(Math.ceil(U/3)*6,1),F=L.array;if(N!==null){const T=N.array;y=N.version;for(let D=0,J=0;D<U;D+=3){const B=T[D+0],q=T[D+1],tt=T[D+2];F[J++]=B,F[J++]=q,F[J++]=q,F[J++]=tt,F[J++]=tt,F[J++]=B}}else{y=x.version;for(let T=0,D=0;T<U;T+=3){const J=T+0,B=T+1,q=T+2;F[D++]=J,F[D++]=B,F[D++]=B,F[D++]=q,F[D++]=q,F[D++]=J}}L.version=y;const z=f.get(b);z&&e.remove(z),f.set(b,L)}function v(b){const N=f.get(b);if(N){const x=b.index;x!==null&&N.version<x.version&&_(b)}else _(b);return f.get(b)}function M(){for(const b in u){const N=u[b].deref();N!==void 0&&m(N)}}return{get:p,update:S,getWireframeAttribute:v,dispose:M}}function Z1(o,e,i){let r;function u(_){r=_}let f,h;function d(_){f=_.type,h=_.bytesPerElement}function m(_,v){o.drawElements(r,v,f,_*h),i.update(v,r,1)}function p(_,v,M){M!==0&&(o.drawElementsInstanced(r,v,f,_*h,M),i.update(v,r,M))}function S(_,v,M){if(M===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(r,v,0,f,_,0,M);let N=0;for(let x=0;x<M;x++)N+=v[x];i.update(N,r,1)}this.setMode=u,this.setIndex=d,this.render=m,this.renderInstances=p,this.renderMultiDraw=S}function K1(o){const e={geometries:0,textures:0},i={frame:0,calls:0,triangles:0,points:0,lines:0};function r(f,h,d){switch(i.calls++,h){case o.TRIANGLES:i.triangles+=d*(f/3);break;case o.LINES:i.lines+=d*(f/2);break;case o.LINE_STRIP:i.lines+=d*(f-1);break;case o.LINE_LOOP:i.lines+=d*f;break;case o.POINTS:i.points+=d*f;break;default:Fe("WebGLInfo: Unknown draw mode:",h);break}}function u(){i.calls=0,i.triangles=0,i.points=0,i.lines=0}return{memory:e,render:i,programs:null,autoReset:!0,reset:u,update:r}}function Q1(o,e,i){const r=new WeakMap,u=new hn;function f(h,d,m){const p=h.morphTargetInfluences,S=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,_=S!==void 0?S.length:0;let v=r.get(d);if(v===void 0||v.count!==_){let B=function(){D.dispose(),r.delete(d),d.removeEventListener("dispose",B)};var M=B;v!==void 0&&v.texture.dispose();const b=d.morphAttributes.position!==void 0,N=d.morphAttributes.normal!==void 0,x=d.morphAttributes.color!==void 0,y=d.morphAttributes.position||[],U=d.morphAttributes.normal||[],I=d.morphAttributes.color||[];let L=0;b===!0&&(L=1),N===!0&&(L=2),x===!0&&(L=3);let F=d.attributes.position.count*L,z=1;F>e.maxTextureSize&&(z=Math.ceil(F/e.maxTextureSize),F=e.maxTextureSize);const T=new Float32Array(F*z*4*_),D=new Vx(T,F,z,_);D.type=sa,D.needsUpdate=!0;const J=L*4;for(let q=0;q<_;q++){const tt=y[q],ht=U[q],k=I[q],at=F*z*4*q;for(let Y=0;Y<tt.count;Y++){const X=Y*J;b===!0&&(u.fromBufferAttribute(tt,Y),T[at+X+0]=u.x,T[at+X+1]=u.y,T[at+X+2]=u.z,T[at+X+3]=0),N===!0&&(u.fromBufferAttribute(ht,Y),T[at+X+4]=u.x,T[at+X+5]=u.y,T[at+X+6]=u.z,T[at+X+7]=0),x===!0&&(u.fromBufferAttribute(k,Y),T[at+X+8]=u.x,T[at+X+9]=u.y,T[at+X+10]=u.z,T[at+X+11]=k.itemSize===4?u.w:1)}}v={count:_,texture:D,size:new Pe(F,z)},r.set(d,v),d.addEventListener("dispose",B)}if(h.isInstancedMesh===!0&&h.morphTexture!==null)m.getUniforms().setValue(o,"morphTexture",h.morphTexture,i);else{let b=0;for(let x=0;x<p.length;x++)b+=p[x];const N=d.morphTargetsRelative?1:1-b;m.getUniforms().setValue(o,"morphTargetBaseInfluence",N),m.getUniforms().setValue(o,"morphTargetInfluences",p)}m.getUniforms().setValue(o,"morphTargetsTexture",v.texture,i),m.getUniforms().setValue(o,"morphTargetsTextureSize",v.size)}return{update:f}}function J1(o,e,i,r,u){let f=new WeakMap;function h(p){const S=u.render.frame,_=p.geometry,v=e.get(p,_);if(f.get(v)!==S&&(e.update(v),f.set(v,S)),p.isInstancedMesh&&(p.hasEventListener("dispose",m)===!1&&p.addEventListener("dispose",m),f.get(p)!==S&&(i.update(p.instanceMatrix,o.ARRAY_BUFFER),p.instanceColor!==null&&i.update(p.instanceColor,o.ARRAY_BUFFER),f.set(p,S))),p.isSkinnedMesh){const M=p.skeleton;f.get(M)!==S&&(M.update(),f.set(M,S))}return v}function d(){f=new WeakMap}function m(p){const S=p.target;S.removeEventListener("dispose",m),r.releaseStatesOfObject(S),i.remove(S.instanceMatrix),S.instanceColor!==null&&i.remove(S.instanceColor)}return{update:h,dispose:d}}const $1={[Ex]:"LINEAR_TONE_MAPPING",[Tx]:"REINHARD_TONE_MAPPING",[bx]:"CINEON_TONE_MAPPING",[Ax]:"ACES_FILMIC_TONE_MAPPING",[Cx]:"AGX_TONE_MAPPING",[Nx]:"NEUTRAL_TONE_MAPPING",[Rx]:"CUSTOM_TONE_MAPPING"};function tR(o,e,i,r,u,f){const h=new oa(e,i,{type:o,depthBuffer:u,stencilBuffer:f,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let d=null,m=null,p=null;const S=new $s;S.setAttribute("position",new Oa([-1,3,0,-1,-1,0,3,-1,0],3)),S.setAttribute("uv",new Oa([0,2,0,0,2,0],2));const _=new YT({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),v=new Ss(S,_),M=new Jx(-1,1,1,-1,0,1);let b=null,N=null,x=!1,y,U=null,I=[],L=!1;this.setSize=function(F,z){h.setSize(F,z),d!==null&&d.setSize(F,z),m!==null&&m.setSize(F,z);for(let T=0;T<I.length;T++){const D=I[T];D.setSize&&D.setSize(F,z)}},this.setEffects=function(F){I=F,L=I.length>0&&I[0].isRenderPass===!0;const z=h.width,T=h.height;I.length>0&&d===null&&(d=new oa(z,T,{type:ua,depthBuffer:!1,stencilBuffer:!1}),m=new oa(z,T,{type:ua,depthBuffer:!1,stencilBuffer:!1}));const D=u===!0&&I.some(J=>J.needsDepthTexture===!0);D!==(h.depthTexture!==null)&&(D===!0&&p===null&&(p=new uo(z,T),f===!0&&(p.format=vs,p.type=lo)),h.dispose(),h.depthTexture=D?p:null,h.resolveDepthBuffer=D,h.storeMultisampledDepthBuffer=D);for(let J=0;J<I.length;J++){const B=I[J];B.setSize&&B.setSize(z,T),D&&B.needsDepthTexture===!0&&B.setDepthTexture&&B.setDepthTexture(p)}},this.begin=function(F,z){if(x||F.toneMapping===Ua&&I.length===0)return!1;if(U=z,z!==null){const T=z.width,D=z.height;(h.width!==T||h.height!==D)&&this.setSize(T,D)}return L===!1&&F.setRenderTarget(h),y=F.toneMapping,F.toneMapping=Ua,!0},this.hasRenderPass=function(){return L},this.end=function(F,z){F.toneMapping=y,x=!0;let T=h,D=d;for(let J=0;J<I.length;J++){const B=I[J];B.enabled!==!1&&(B.render(F,D,T,z),B.needsSwap!==!1&&(T=D,D=D===d?m:d))}if(b!==F.outputColorSpace||N!==F.toneMapping){b=F.outputColorSpace,N=F.toneMapping,_.defines={},we.getTransfer(b)===Ye&&(_.defines.SRGB_TRANSFER="");const J=$1[N];J&&(_.defines[J]=""),_.needsUpdate=!0}_.uniforms.tDiffuse.value=T.texture,F.setRenderTarget(U),F.render(v,M),U=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){h.dispose(),d!==null&&d.dispose(),m!==null&&m.dispose(),S.dispose(),_.dispose()}}const iS=new Zn,aS=new uo(1,1),sS=new jx(1),rS=new Vx,oS=new ET,lS=new Yx,Wv=[],Yv=[],jv=new Float32Array(16),Zv=new Float32Array(9),Kv=new Float32Array(4);function ho(o,e,i){const r=o[0];if(r<=0||r>0)return o;const u=e*i;let f=Wv[u];if(f===void 0&&(f=new Float32Array(u),Wv[u]=f),e!==0){r.toArray(f,0);for(let h=1,d=0;h!==e;++h)d+=i,o[h].toArray(f,d)}return f}function An(o,e){if(o.length!==e.length)return!1;for(let i=0,r=o.length;i<r;i++)if(o[i]!==e[i])return!1;return!0}function Rn(o,e){for(let i=0,r=e.length;i<r;i++)o[i]=e[i]}function Lc(o,e){let i=Yv[e];i===void 0&&(i=new Int32Array(e),Yv[e]=i);for(let r=0;r!==e;++r)i[r]=o.allocateTextureUnit();return i}function eR(o,e){const i=this.cache;i[0]!==e&&(o.uniform1f(this.addr,e),i[0]=e)}function nR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2f(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(An(i,e))return;o.uniform2fv(this.addr,e),Rn(i,e)}}function iR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3f(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else if(e.r!==void 0)(i[0]!==e.r||i[1]!==e.g||i[2]!==e.b)&&(o.uniform3f(this.addr,e.r,e.g,e.b),i[0]=e.r,i[1]=e.g,i[2]=e.b);else{if(An(i,e))return;o.uniform3fv(this.addr,e),Rn(i,e)}}function aR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4f(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(An(i,e))return;o.uniform4fv(this.addr,e),Rn(i,e)}}function sR(o,e){const i=this.cache,r=e.elements;if(r===void 0){if(An(i,e))return;o.uniformMatrix2fv(this.addr,!1,e),Rn(i,e)}else{if(An(i,r))return;Kv.set(r),o.uniformMatrix2fv(this.addr,!1,Kv),Rn(i,r)}}function rR(o,e){const i=this.cache,r=e.elements;if(r===void 0){if(An(i,e))return;o.uniformMatrix3fv(this.addr,!1,e),Rn(i,e)}else{if(An(i,r))return;Zv.set(r),o.uniformMatrix3fv(this.addr,!1,Zv),Rn(i,r)}}function oR(o,e){const i=this.cache,r=e.elements;if(r===void 0){if(An(i,e))return;o.uniformMatrix4fv(this.addr,!1,e),Rn(i,e)}else{if(An(i,r))return;jv.set(r),o.uniformMatrix4fv(this.addr,!1,jv),Rn(i,r)}}function lR(o,e){const i=this.cache;i[0]!==e&&(o.uniform1i(this.addr,e),i[0]=e)}function uR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2i(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(An(i,e))return;o.uniform2iv(this.addr,e),Rn(i,e)}}function cR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3i(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(An(i,e))return;o.uniform3iv(this.addr,e),Rn(i,e)}}function fR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4i(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(An(i,e))return;o.uniform4iv(this.addr,e),Rn(i,e)}}function hR(o,e){const i=this.cache;i[0]!==e&&(o.uniform1ui(this.addr,e),i[0]=e)}function dR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2ui(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(An(i,e))return;o.uniform2uiv(this.addr,e),Rn(i,e)}}function pR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3ui(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(An(i,e))return;o.uniform3uiv(this.addr,e),Rn(i,e)}}function mR(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4ui(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(An(i,e))return;o.uniform4uiv(this.addr,e),Rn(i,e)}}function Oc(o){return o.version===0&&(o.compareFunction=Hx,o.needsUpdate=!0),o}function gR(o,e,i){const r=this.cache,u=i.allocateTextureUnit();r[0]!==u&&(o.uniform1i(this.addr,u),r[0]=u);let f;this.type===o.SAMPLER_2D_SHADOW?f=Oc(aS):f=iS,i.setTexture2D(e||f,u)}function _R(o,e,i){const r=this.cache,u=i.allocateTextureUnit();r[0]!==u&&(o.uniform1i(this.addr,u),r[0]=u),i.setTexture3D(e||oS,u)}function vR(o,e,i){const r=this.cache,u=i.allocateTextureUnit();r[0]!==u&&(o.uniform1i(this.addr,u),r[0]=u);let f;this.type===o.SAMPLER_CUBE_SHADOW?f=Oc(sS):f=lS,i.setTextureCube(e||f,u)}function xR(o,e,i){const r=this.cache,u=i.allocateTextureUnit();r[0]!==u&&(o.uniform1i(this.addr,u),r[0]=u),i.setTexture2DArray(e||rS,u)}function SR(o){switch(o){case 5126:return eR;case 35664:return nR;case 35665:return iR;case 35666:return aR;case 35674:return sR;case 35675:return rR;case 35676:return oR;case 5124:case 35670:return lR;case 35667:case 35671:return uR;case 35668:case 35672:return cR;case 35669:case 35673:return fR;case 5125:return hR;case 36294:return dR;case 36295:return pR;case 36296:return mR;case 35678:case 36198:case 36298:case 36306:case 35682:return gR;case 35679:case 36299:case 36307:return _R;case 35680:case 36300:case 36308:case 36293:return vR;case 36289:case 36303:case 36311:case 36292:return xR}}function MR(o,e){o.uniform1fv(this.addr,e)}function yR(o,e){const i=ho(e,this.size,2);o.uniform2fv(this.addr,i)}function ER(o,e){const i=ho(e,this.size,3);o.uniform3fv(this.addr,i)}function TR(o,e){const i=ho(e,this.size,4);o.uniform4fv(this.addr,i)}function bR(o,e){const i=ho(e,this.size,4);o.uniformMatrix2fv(this.addr,!1,i)}function AR(o,e){const i=ho(e,this.size,9);o.uniformMatrix3fv(this.addr,!1,i)}function RR(o,e){const i=ho(e,this.size,16);o.uniformMatrix4fv(this.addr,!1,i)}function CR(o,e){o.uniform1iv(this.addr,e)}function NR(o,e){o.uniform2iv(this.addr,e)}function wR(o,e){o.uniform3iv(this.addr,e)}function DR(o,e){o.uniform4iv(this.addr,e)}function UR(o,e){o.uniform1uiv(this.addr,e)}function LR(o,e){o.uniform2uiv(this.addr,e)}function OR(o,e){o.uniform3uiv(this.addr,e)}function PR(o,e){o.uniform4uiv(this.addr,e)}function IR(o,e,i){const r=this.cache,u=e.length,f=Lc(i,u);An(r,f)||(o.uniform1iv(this.addr,f),Rn(r,f));let h;this.type===o.SAMPLER_2D_SHADOW?h=Oc(aS):h=iS;for(let d=0;d!==u;++d)i.setTexture2D(e[d]||h,f[d])}function zR(o,e,i){const r=this.cache,u=e.length,f=Lc(i,u);An(r,f)||(o.uniform1iv(this.addr,f),Rn(r,f));for(let h=0;h!==u;++h)i.setTexture3D(e[h]||oS,f[h])}function BR(o,e,i){const r=this.cache,u=e.length,f=Lc(i,u);An(r,f)||(o.uniform1iv(this.addr,f),Rn(r,f));let h;this.type===o.SAMPLER_CUBE_SHADOW?h=Oc(sS):h=lS;for(let d=0;d!==u;++d)i.setTextureCube(e[d]||h,f[d])}function FR(o,e,i){const r=this.cache,u=e.length,f=Lc(i,u);An(r,f)||(o.uniform1iv(this.addr,f),Rn(r,f));for(let h=0;h!==u;++h)i.setTexture2DArray(e[h]||rS,f[h])}function HR(o){switch(o){case 5126:return MR;case 35664:return yR;case 35665:return ER;case 35666:return TR;case 35674:return bR;case 35675:return AR;case 35676:return RR;case 5124:case 35670:return CR;case 35667:case 35671:return NR;case 35668:case 35672:return wR;case 35669:case 35673:return DR;case 5125:return UR;case 36294:return LR;case 36295:return OR;case 36296:return PR;case 35678:case 36198:case 36298:case 36306:case 35682:return IR;case 35679:case 36299:case 36307:return zR;case 35680:case 36300:case 36308:case 36293:return BR;case 36289:case 36303:case 36311:case 36292:return FR}}class GR{constructor(e,i,r){this.id=e,this.addr=r,this.cache=[],this.type=i.type,this.setValue=SR(i.type)}}class VR{constructor(e,i,r){this.id=e,this.addr=r,this.cache=[],this.type=i.type,this.size=i.size,this.setValue=HR(i.type)}}class kR{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,i,r){const u=this.seq;for(let f=0,h=u.length;f!==h;++f){const d=u[f];d.setValue(e,i[d.id],r)}}}const Fd=/(\w+)(\])?(\[|\.)?/g;function Qv(o,e){o.seq.push(e),o.map[e.id]=e}function XR(o,e,i){const r=o.name,u=r.length;for(Fd.lastIndex=0;;){const f=Fd.exec(r),h=Fd.lastIndex;let d=f[1];const m=f[2]==="]",p=f[3];if(m&&(d=d|0),p===void 0||p==="["&&h+2===u){Qv(i,p===void 0?new GR(d,o,e):new VR(d,o,e));break}else{let _=i.map[d];_===void 0&&(_=new kR(d),Qv(i,_)),i=_}}}class Mc{constructor(e,i){this.seq=[],this.map={};const r=e.getProgramParameter(i,e.ACTIVE_UNIFORMS);for(let h=0;h<r;++h){const d=e.getActiveUniform(i,h),m=e.getUniformLocation(i,d.name);XR(d,m,this)}const u=[],f=[];for(const h of this.seq)h.type===e.SAMPLER_2D_SHADOW||h.type===e.SAMPLER_CUBE_SHADOW||h.type===e.SAMPLER_2D_ARRAY_SHADOW?u.push(h):f.push(h);u.length>0&&(this.seq=u.concat(f))}setValue(e,i,r,u){const f=this.map[i];f!==void 0&&f.setValue(e,r,u)}setOptional(e,i,r){const u=i[r];u!==void 0&&this.setValue(e,r,u)}static upload(e,i,r,u){for(let f=0,h=i.length;f!==h;++f){const d=i[f],m=r[d.id];m.needsUpdate!==!1&&d.setValue(e,m.value,u)}}static seqWithValue(e,i){const r=[];for(let u=0,f=e.length;u!==f;++u){const h=e[u];h.id in i&&r.push(h)}return r}}function Jv(o,e,i){const r=o.createShader(e);return o.shaderSource(r,i),o.compileShader(r),r}const qR=37297;let WR=0;function YR(o,e){const i=o.split(`
`),r=[],u=Math.max(e-6,0),f=Math.min(e+6,i.length);for(let h=u;h<f;h++){const d=h+1;r.push(`${d===e?">":" "} ${d}: ${i[h]}`)}return r.join(`
`)}const $v=new he;function jR(o){we._getMatrix($v,we.workingColorSpace,o);const e=`mat3( ${$v.elements.map(i=>i.toFixed(4))} )`;switch(we.getTransfer(o)){case Ac:return[e,"LinearTransferOETF"];case Ye:return[e,"sRGBTransferOETF"];default:return fe("WebGLProgram: Unsupported color space: ",o),[e,"LinearTransferOETF"]}}function tx(o,e,i){const r=o.getShaderParameter(e,o.COMPILE_STATUS),f=(o.getShaderInfoLog(e)||"").trim();if(r&&f==="")return"";const h=/ERROR: 0:(\d+)/.exec(f);if(h){const d=parseInt(h[1]);return i.toUpperCase()+`

`+f+`

`+YR(o.getShaderSource(e),d)}else return f}function ZR(o,e){const i=jR(e);return[`vec4 ${o}( vec4 value ) {`,`	return ${i[1]}( vec4( ${i[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const KR={[Ex]:"Linear",[Tx]:"Reinhard",[bx]:"Cineon",[Ax]:"ACESFilmic",[Cx]:"AgX",[Nx]:"Neutral",[Rx]:"Custom"};function QR(o,e){const i=KR[e];return i===void 0?(fe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+o+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+o+"( vec3 color ) { return "+i+"ToneMapping( color ); }"}const pc=new ct;function JR(){we.getLuminanceCoefficients(pc);const o=pc.x.toFixed(4),e=pc.y.toFixed(4),i=pc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${o}, ${e}, ${i} );`,"	return dot( weights, rgb );","}"].join(`
`)}function $R(o){return[o.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",o.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ml).join(`
`)}function tC(o){const e=[];for(const i in o){const r=o[i];r!==!1&&e.push("#define "+i+" "+r)}return e.join(`
`)}function eC(o,e){const i={},r=o.getProgramParameter(e,o.ACTIVE_ATTRIBUTES);for(let u=0;u<r;u++){const f=o.getActiveAttrib(e,u),h=f.name;let d=1;f.type===o.FLOAT_MAT2&&(d=2),f.type===o.FLOAT_MAT3&&(d=3),f.type===o.FLOAT_MAT4&&(d=4),i[h]={type:f.type,location:o.getAttribLocation(e,h),locationSize:d}}return i}function ml(o){return o!==""}function ex(o,e){const i=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return o.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,i).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function nx(o,e){return o.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const nC=/^[ \t]*#include +<([\w\d./]+)>/gm;function Lp(o){return o.replace(nC,iC)}function iC(o,e){const i=Se[e];if(i===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Lp(i)}const aC=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ix(o){return o.replace(aC,sC)}function sC(o,e,i,r){let u="";for(let f=parseInt(e);f<parseInt(i);f++)u+=r.replace(/\[\s*i\s*\]/g,"[ "+f+" ]").replace(/UNROLLED_LOOP_INDEX/g,f);return u}function ax(o){let e=`precision ${o.precision} float;
	precision ${o.precision} int;
	precision ${o.precision} sampler2D;
	precision ${o.precision} samplerCube;
	precision ${o.precision} sampler3D;
	precision ${o.precision} sampler2DArray;
	precision ${o.precision} sampler2DShadow;
	precision ${o.precision} samplerCubeShadow;
	precision ${o.precision} sampler2DArrayShadow;
	precision ${o.precision} isampler2D;
	precision ${o.precision} isampler3D;
	precision ${o.precision} isamplerCube;
	precision ${o.precision} isampler2DArray;
	precision ${o.precision} usampler2D;
	precision ${o.precision} usampler3D;
	precision ${o.precision} usamplerCube;
	precision ${o.precision} usampler2DArray;
	`;return o.precision==="highp"?e+=`
#define HIGH_PRECISION`:o.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:o.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const rC={[mc]:"SHADOWMAP_TYPE_PCF",[pl]:"SHADOWMAP_TYPE_VSM"};function oC(o){return rC[o.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const lC={[vl]:"ENVMAP_MODE_REFRACTION"};function uC(o){return o.envMap===!1?"ENVMAP_MODE_REFLECTION":lC[o.envMapMode]||"ENVMAP_MODE_REFLECTION"}const cC={[yx]:"ENVMAP_BLENDING_MULTIPLY",[JE]:"ENVMAP_BLENDING_MIX",[$E]:"ENVMAP_BLENDING_ADD"};function fC(o){return o.envMap===!1?"ENVMAP_BLENDING_NONE":cC[o.combine]||"ENVMAP_BLENDING_NONE"}function hC(o,e,i,r){const u=o.getContext(),f=i.defines;let h=i.vertexShader,d=i.fragmentShader;const m=oC(i),p=i.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",S=uC(i),_=fC(i),v=$R(i),M=tC(f),b=u.createProgram();let N,x,y=i.glslVersion?"#version "+i.glslVersion+`
`:"";i.isRawShaderMaterial?(N=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M].filter(ml).join(`
`),N.length>0&&(N+=`
`),x=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M].filter(ml).join(`
`),x.length>0&&(x+=`
`)):(N=[ax(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M,i.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",i.batching?"#define USE_BATCHING":"",i.batchingColor?"#define USE_BATCHING_COLOR":"",i.instancing?"#define USE_INSTANCING":"",i.instancingColor?"#define USE_INSTANCING_COLOR":"",i.instancingMorph?"#define USE_INSTANCING_MORPH":"",i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.map?"#define USE_MAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+S:"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.displacementMap?"#define USE_DISPLACEMENTMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.mapUv?"#define MAP_UV "+i.mapUv:"",i.alphaMapUv?"#define ALPHAMAP_UV "+i.alphaMapUv:"",i.lightMapUv?"#define LIGHTMAP_UV "+i.lightMapUv:"",i.aoMapUv?"#define AOMAP_UV "+i.aoMapUv:"",i.emissiveMapUv?"#define EMISSIVEMAP_UV "+i.emissiveMapUv:"",i.bumpMapUv?"#define BUMPMAP_UV "+i.bumpMapUv:"",i.normalMapUv?"#define NORMALMAP_UV "+i.normalMapUv:"",i.displacementMapUv?"#define DISPLACEMENTMAP_UV "+i.displacementMapUv:"",i.metalnessMapUv?"#define METALNESSMAP_UV "+i.metalnessMapUv:"",i.roughnessMapUv?"#define ROUGHNESSMAP_UV "+i.roughnessMapUv:"",i.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+i.anisotropyMapUv:"",i.clearcoatMapUv?"#define CLEARCOATMAP_UV "+i.clearcoatMapUv:"",i.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+i.clearcoatNormalMapUv:"",i.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+i.clearcoatRoughnessMapUv:"",i.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+i.diffuseRoughnessMapUv:"",i.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+i.iridescenceMapUv:"",i.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+i.iridescenceThicknessMapUv:"",i.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+i.sheenColorMapUv:"",i.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+i.sheenRoughnessMapUv:"",i.specularMapUv?"#define SPECULARMAP_UV "+i.specularMapUv:"",i.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+i.specularColorMapUv:"",i.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+i.specularIntensityMapUv:"",i.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+i.transmissionMapUv:"",i.thicknessMapUv?"#define THICKNESSMAP_UV "+i.thicknessMapUv:"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexNormals?"#define HAS_NORMAL":"",i.vertexColors?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.flatShading?"#define FLAT_SHADED":"",i.skinning?"#define USE_SKINNING":"",i.morphTargets?"#define USE_MORPHTARGETS":"",i.morphNormals&&i.flatShading===!1?"#define USE_MORPHNORMALS":"",i.morphColors?"#define USE_MORPHCOLORS":"",i.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+i.morphTextureStride:"",i.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+i.morphTargetsCount:"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+m:"",i.sizeAttenuation?"#define USE_SIZEATTENUATION":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",i.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ml).join(`
`),x=[ax(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M,i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",i.map?"#define USE_MAP":"",i.matcap?"#define USE_MATCAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+p:"",i.envMap?"#define "+S:"",i.envMap?"#define "+_:"",i.envMapPMREM?"#define ENVMAP_MAX_LOD "+i.envMapMaxLod+".0":"",i.envMapPMREM?"#define ENVMAP_SIZE "+i.envMapSize+".0":"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoat?"#define USE_CLEARCOAT":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",i.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",i.dispersion?"#define USE_DISPERSION":"",i.retroreflection?"#define USE_RETROREFLECTION":"",i.iridescence?"#define USE_IRIDESCENCE":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaTest?"#define USE_ALPHATEST":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.sheen?"#define USE_SHEEN":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors||i.instancingColor?"#define USE_COLOR":"",i.vertexAlphas||i.batchingColor?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.gradientMap?"#define USE_GRADIENTMAP":"",i.flatShading?"#define FLAT_SHADED":"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+m:"",i.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",i.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",i.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",i.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",i.toneMapping!==Ua?"#define TONE_MAPPING":"",i.toneMapping!==Ua?Se.tonemapping_pars_fragment:"",i.toneMapping!==Ua?QR("toneMapping",i.toneMapping):"",i.dithering?"#define DITHERING":"",i.opaque?"#define OPAQUE":"",Se.colorspace_pars_fragment,ZR("linearToOutputTexel",i.outputColorSpace),JR(),i.useDepthPacking?"#define DEPTH_PACKING "+i.depthPacking:"",`
`].filter(ml).join(`
`)),h=Lp(h),h=ex(h,i),h=nx(h,i),d=Lp(d),d=ex(d,i),d=nx(d,i),h=ix(h),d=ix(d),i.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,N=[v,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+N,x=["#define varying in",i.glslVersion===Sv?"":"layout(location = 0) out highp vec4 pc_fragColor;",i.glslVersion===Sv?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);const U=y+N+h,I=y+x+d,L=Jv(u,u.VERTEX_SHADER,U),F=Jv(u,u.FRAGMENT_SHADER,I);u.attachShader(b,L),u.attachShader(b,F),i.index0AttributeName!==void 0?u.bindAttribLocation(b,0,i.index0AttributeName):i.hasPositionAttribute===!0&&u.bindAttribLocation(b,0,"position"),u.linkProgram(b);function z(B){if(o.debug.checkShaderErrors){const q=u.getProgramInfoLog(b)||"",tt=u.getShaderInfoLog(L)||"",ht=u.getShaderInfoLog(F)||"",k=q.trim(),at=tt.trim(),Y=ht.trim();let X=!0,ut=!0;if(u.getProgramParameter(b,u.LINK_STATUS)===!1)if(X=!1,typeof o.debug.onShaderError=="function")o.debug.onShaderError(u,b,L,F);else{const it=tx(u,L,"vertex"),ft=tx(u,F,"fragment");Fe("WebGLProgram: Shader Error "+u.getError()+" - VALIDATE_STATUS "+u.getProgramParameter(b,u.VALIDATE_STATUS)+`

Material Name: `+B.name+`
Material Type: `+B.type+`

Program Info Log: `+k+`
`+it+`
`+ft)}else k!==""?fe("WebGLProgram: Program Info Log:",k):(at===""||Y==="")&&(ut=!1);ut&&(B.diagnostics={runnable:X,programLog:k,vertexShader:{log:at,prefix:N},fragmentShader:{log:Y,prefix:x}})}u.deleteShader(L),u.deleteShader(F),T=new Mc(u,b),D=eC(u,b)}let T;this.getUniforms=function(){return T===void 0&&z(this),T};let D;this.getAttributes=function(){return D===void 0&&z(this),D};let J=i.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return J===!1&&(J=u.getProgramParameter(b,qR)),J},this.destroy=function(){r.releaseStatesOfProgram(this),u.deleteProgram(b),this.program=void 0},this.type=i.shaderType,this.name=i.shaderName,this.id=WR++,this.cacheKey=e,this.usedTimes=1,this.program=b,this.vertexShader=L,this.fragmentShader=F,this}let dC=0;class pC{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,i,r){const u=this._getShaderCacheForMaterial(e);return u.has(i)===!1&&(u.add(i),i.usedTimes++),u.has(r)===!1&&(u.add(r),r.usedTimes++),this}remove(e){const i=this.materialCache.get(e);for(const r of i)r.usedTimes--,r.usedTimes===0&&this.shaderCache.delete(r.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const i=this.materialCache;let r=i.get(e);return r===void 0&&(r=new Set,i.set(e,r)),r}_getShaderStage(e){const i=this.shaderCache;let r=i.get(e);return r===void 0&&(r=new mC(e),i.set(e,r)),r}}class mC{constructor(e){this.id=dC++,this.code=e,this.usedTimes=0}}function gC(o){return o===Ks||o===Ec||o===Tc}function _C(o,e,i,r,u,f){const h=new kx,d=new pC,m=new Set,p=[],S=new Map,_=r.logarithmicDepthBuffer,v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function M(T){return m.add(T),T===0?"uv":`uv${T}`}function b(T,D,J,B,q,tt){const ht=B.fog,k=q.geometry,at=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?B.environment:null,Y=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap,X=e.get(T.envMap||at,Y),ut=v[T.type];let it=r.precision;T.precision!==null&&(it=r.getMaxPrecision(T.precision),it!==T.precision&&fe("WebGLProgram.getParameters:",T.precision,"not supported, using",it,"instead."));const ft=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,Mt=ft!==void 0?ft.length:0;let qt=0;k.morphAttributes.position!==void 0&&(qt=1),k.morphAttributes.normal!==void 0&&(qt=2),k.morphAttributes.color!==void 0&&(qt=3);let ee,w,Q,xt;if(ut){const Vt=aa[ut];ee=Vt.vertexShader,w=Vt.fragmentShader}else{ee=T.vertexShader,w=T.fragmentShader;const Vt=d.getVertexShaderStage(T),Ie=d.getFragmentShaderStage(T);d.update(T,Vt,Ie),Q=Vt.id,xt=Ie.id}const Et=o.getRenderTarget(),Tt=o.state.buffers.depth.getReversed(),Gt=q.isInstancedMesh===!0,$t=q.isBatchedMesh===!0,yt=!!T.map,Nt=!!T.matcap,xe=!!X,ge=xe&&X.isPMREMTexture===!0,Je=!!T.aoMap,Oe=!!T.lightMap,Ce=!!T.bumpMap&&T.wireframe===!1,se=!!T.normalMap,rn=!!T.displacementMap,$e=!!T.emissiveMap,kt=!!T.metalnessMap,ie=!!T.roughnessMap,He=T.anisotropy>0,W=T.clearcoat>0,dn=T.diffuseRoughness>0,Ee=T.dispersion>0,je=T.retroreflectivity>0,Bt=T.iridescence>0,Ze=T.sheen>0,ne=T.transmission>0,le=He&&!!T.anisotropyMap,O=W&&!!T.clearcoatMap,A=W&&!!T.clearcoatNormalMap,et=W&&!!T.clearcoatRoughnessMap,Rt=dn&&!!T.diffuseRoughnessMap,St=Bt&&!!T.iridescenceMap,Ut=Bt&&!!T.iridescenceThicknessMap,It=Ze&&!!T.sheenColorMap,dt=Ze&&!!T.sheenRoughnessMap,gt=!!T.specularMap,Lt=!!T.specularColorMap,H=!!T.specularIntensityMap,mt=ne&&!!T.transmissionMap,pt=ne&&!!T.thicknessMap,Ot=!!T.gradientMap,Ct=!!T.alphaMap,Pt=T.alphaTest>0,Jt=!!T.alphaHash,ae=!!T.extensions;let bt=Ua;T.toneMapped&&(Et===null||Et.isXRRenderTarget===!0)&&(bt=o.toneMapping);const Yt=ge?X.isCompressedCubeTexture?X.image[0].mipmaps:X.mipmaps:null,de={shaderID:ut,shaderType:T.type,shaderName:T.name,vertexShader:ee,fragmentShader:w,defines:T.defines,customVertexShaderID:Q,customFragmentShaderID:xt,isRawShaderMaterial:T.isRawShaderMaterial===!0,glslVersion:T.glslVersion,precision:it,batching:$t,batchingColor:$t&&q._colorsTexture!==null,instancing:Gt,instancingColor:Gt&&q.instanceColor!==null,instancingMorph:Gt&&q.morphTexture!==null,outputColorSpace:Et===null?o.outputColorSpace:Et.isXRRenderTarget===!0?Et.texture.colorSpace:we.workingColorSpace,alphaToCoverage:!!T.alphaToCoverage,map:yt,matcap:Nt,envMap:xe,envMapMode:xe&&X.mapping,envMapPMREM:ge,envMapMaxLod:ge?Yt.length-1:null,envMapSize:ge?Yt[0].width:null,aoMap:Je,lightMap:Oe,bumpMap:Ce,normalMap:se,displacementMap:rn,emissiveMap:$e,normalMapObjectSpace:se&&T.normalMapType===nT,normalMapTangentSpace:se&&T.normalMapType===xv,packedNormalMap:se&&T.normalMapType===xv&&gC(T.normalMap.format),metalnessMap:kt,roughnessMap:ie,anisotropy:He,anisotropyMap:le,clearcoat:W,clearcoatMap:O,clearcoatNormalMap:A,clearcoatRoughnessMap:et,diffuseRoughness:dn,diffuseRoughnessMap:Rt,dispersion:Ee,retroreflection:je,iridescence:Bt,iridescenceMap:St,iridescenceThicknessMap:Ut,sheen:Ze,sheenColorMap:It,sheenRoughnessMap:dt,specularMap:gt,specularColorMap:Lt,specularIntensityMap:H,transmission:ne,transmissionMap:mt,thicknessMap:pt,gradientMap:Ot,opaque:T.transparent===!1&&T.blending===gl&&T.alphaToCoverage===!1,alphaMap:Ct,alphaTest:Pt,alphaHash:Jt,combine:T.combine,mapUv:yt&&M(T.map.channel),aoMapUv:Je&&M(T.aoMap.channel),lightMapUv:Oe&&M(T.lightMap.channel),bumpMapUv:Ce&&M(T.bumpMap.channel),normalMapUv:se&&M(T.normalMap.channel),displacementMapUv:rn&&M(T.displacementMap.channel),emissiveMapUv:$e&&M(T.emissiveMap.channel),metalnessMapUv:kt&&M(T.metalnessMap.channel),roughnessMapUv:ie&&M(T.roughnessMap.channel),anisotropyMapUv:le&&M(T.anisotropyMap.channel),clearcoatMapUv:O&&M(T.clearcoatMap.channel),clearcoatNormalMapUv:A&&M(T.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:et&&M(T.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Rt&&M(T.diffuseRoughnessMap.channel),iridescenceMapUv:St&&M(T.iridescenceMap.channel),iridescenceThicknessMapUv:Ut&&M(T.iridescenceThicknessMap.channel),sheenColorMapUv:It&&M(T.sheenColorMap.channel),sheenRoughnessMapUv:dt&&M(T.sheenRoughnessMap.channel),specularMapUv:gt&&M(T.specularMap.channel),specularColorMapUv:Lt&&M(T.specularColorMap.channel),specularIntensityMapUv:H&&M(T.specularIntensityMap.channel),transmissionMapUv:mt&&M(T.transmissionMap.channel),thicknessMapUv:pt&&M(T.thicknessMap.channel),alphaMapUv:Ct&&M(T.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(se||He),vertexNormals:!!k.attributes.normal,vertexColors:T.vertexColors,vertexAlphas:T.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:q.isPoints===!0&&!!k.attributes.uv&&(yt||Ct),fog:!!ht,useFog:T.fog===!0,fogExp2:!!ht&&ht.isFogExp2,flatShading:T.wireframe===!1&&(T.flatShading===!0||k.attributes.normal===void 0&&se===!1&&(T.isMeshLambertMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isMeshPhysicalMaterial)),sizeAttenuation:T.sizeAttenuation===!0,logarithmicDepthBuffer:_,reversedDepthBuffer:Tt,skinning:q.isSkinnedMesh===!0,hasPositionAttribute:k.attributes.position!==void 0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:Mt,morphTextureStride:qt,numSunLights:D.sun.length,numDirLights:D.directional.length,numPointLights:D.point.length,numSpotLights:D.spot.length,numSpotLightMaps:D.spotLightMap.length,numRectAreaLights:D.rectArea.length,numHemiLights:D.hemi.length,numSunLightShadows:D.sunShadowMap.length,numDirLightShadows:D.directionalShadowMap.length,numPointLightShadows:D.pointShadowMap.length,numSpotLightShadows:D.spotShadowMap.length,numSpotLightShadowsWithMaps:D.numSpotLightShadowsWithMaps,numLightProbes:D.numLightProbes,numLightProbeGrids:tt.filter(Vt=>Vt.texture!==null).length,numClippingPlanes:f.numPlanes,numClipIntersection:f.numIntersection,dithering:T.dithering,shadowMapEnabled:o.shadowMap.enabled&&J.length>0,shadowMapType:o.shadowMap.type,toneMapping:bt,decodeVideoTexture:yt&&T.map.isVideoTexture===!0&&we.getTransfer(T.map.colorSpace)===Ye,decodeVideoTextureEmissive:$e&&T.emissiveMap.isVideoTexture===!0&&we.getTransfer(T.emissiveMap.colorSpace)===Ye,premultipliedAlpha:T.premultipliedAlpha,doubleSided:T.side===wa,flipSided:T.side===ai,useDepthPacking:T.depthPacking>=0,depthPacking:T.depthPacking||0,index0AttributeName:T.index0AttributeName,extensionClipCullDistance:ae&&T.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ae&&T.extensions.multiDraw===!0||$t)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:T.customProgramCacheKey()};return de.vertexUv1s=m.has(1),de.vertexUv2s=m.has(2),de.vertexUv3s=m.has(3),m.clear(),de}function N(T){const D=[];if(T.shaderID?D.push(T.shaderID):(D.push(T.customVertexShaderID),D.push(T.customFragmentShaderID)),T.defines!==void 0)for(const J in T.defines)D.push(J),D.push(T.defines[J]);return T.isRawShaderMaterial===!1&&(x(D,T),y(D,T),D.push(o.outputColorSpace)),D.push(T.customProgramCacheKey),D.join()}function x(T,D){T.push(D.precision),T.push(D.outputColorSpace),T.push(D.envMapMode),T.push(D.envMapPMREM),T.push(D.envMapMaxLod),T.push(D.envMapSize),T.push(D.mapUv),T.push(D.alphaMapUv),T.push(D.lightMapUv),T.push(D.aoMapUv),T.push(D.bumpMapUv),T.push(D.normalMapUv),T.push(D.displacementMapUv),T.push(D.emissiveMapUv),T.push(D.metalnessMapUv),T.push(D.roughnessMapUv),T.push(D.anisotropyMapUv),T.push(D.clearcoatMapUv),T.push(D.clearcoatNormalMapUv),T.push(D.clearcoatRoughnessMapUv),T.push(D.diffuseRoughnessMapUv),T.push(D.iridescenceMapUv),T.push(D.iridescenceThicknessMapUv),T.push(D.sheenColorMapUv),T.push(D.sheenRoughnessMapUv),T.push(D.specularMapUv),T.push(D.specularColorMapUv),T.push(D.specularIntensityMapUv),T.push(D.transmissionMapUv),T.push(D.thicknessMapUv),T.push(D.combine),T.push(D.fogExp2),T.push(D.sizeAttenuation),T.push(D.morphTargetsCount),T.push(D.numSunLights),T.push(D.numDirLights),T.push(D.numPointLights),T.push(D.numSpotLights),T.push(D.numSpotLightMaps),T.push(D.numHemiLights),T.push(D.numRectAreaLights),T.push(D.numSunLightShadows),T.push(D.numDirLightShadows),T.push(D.numPointLightShadows),T.push(D.numSpotLightShadows),T.push(D.numSpotLightShadowsWithMaps),T.push(D.numLightProbes),T.push(D.numLightProbeGrids),T.push(D.shadowMapType),T.push(D.toneMapping),T.push(D.numClippingPlanes),T.push(D.numClipIntersection),T.push(D.depthPacking)}function y(T,D){h.disableAll(),D.instancing&&h.enable(0),D.instancingColor&&h.enable(1),D.instancingMorph&&h.enable(2),D.matcap&&h.enable(3),D.envMap&&h.enable(4),D.normalMapObjectSpace&&h.enable(5),D.normalMapTangentSpace&&h.enable(6),D.clearcoat&&h.enable(7),D.iridescence&&h.enable(8),D.alphaTest&&h.enable(9),D.vertexColors&&h.enable(10),D.vertexAlphas&&h.enable(11),D.vertexUv1s&&h.enable(12),D.vertexUv2s&&h.enable(13),D.vertexUv3s&&h.enable(14),D.vertexTangents&&h.enable(15),D.anisotropy&&h.enable(16),D.alphaHash&&h.enable(17),D.batching&&h.enable(18),D.dispersion&&h.enable(19),D.retroreflection&&h.enable(24),D.diffuseRoughness&&h.enable(25),D.batchingColor&&h.enable(20),D.gradientMap&&h.enable(21),D.packedNormalMap&&h.enable(22),D.vertexNormals&&h.enable(23),T.push(h.mask),h.disableAll(),D.fog&&h.enable(0),D.useFog&&h.enable(1),D.flatShading&&h.enable(2),D.logarithmicDepthBuffer&&h.enable(3),D.reversedDepthBuffer&&h.enable(4),D.skinning&&h.enable(5),D.morphTargets&&h.enable(6),D.morphNormals&&h.enable(7),D.morphColors&&h.enable(8),D.premultipliedAlpha&&h.enable(9),D.shadowMapEnabled&&h.enable(10),D.doubleSided&&h.enable(11),D.flipSided&&h.enable(12),D.useDepthPacking&&h.enable(13),D.dithering&&h.enable(14),D.transmission&&h.enable(15),D.sheen&&h.enable(16),D.opaque&&h.enable(17),D.pointsUvs&&h.enable(18),D.decodeVideoTexture&&h.enable(19),D.decodeVideoTextureEmissive&&h.enable(20),D.alphaToCoverage&&h.enable(21),D.numLightProbeGrids>0&&h.enable(22),D.hasPositionAttribute&&h.enable(23),T.push(h.mask)}function U(T){const D=v[T.type];let J;if(D){const B=aa[D];J=XT.clone(B.uniforms)}else J=T.uniforms;return J}function I(T,D){let J=S.get(D);return J!==void 0?++J.usedTimes:(J=new hC(o,D,T,u),p.push(J),S.set(D,J)),J}function L(T){if(--T.usedTimes===0){const D=p.indexOf(T);p[D]=p[p.length-1],p.pop(),S.delete(T.cacheKey),T.destroy()}}function F(T){d.remove(T)}function z(){d.dispose()}return{getParameters:b,getProgramCacheKey:N,getUniforms:U,acquireProgram:I,releaseProgram:L,releaseShaderCache:F,programs:p,dispose:z}}function vC(){let o=new WeakMap;function e(h){return o.has(h)}function i(h){let d=o.get(h);return d===void 0&&(d={},o.set(h,d)),d}function r(h){o.delete(h)}function u(h,d,m){o.get(h)[d]=m}function f(){o=new WeakMap}return{has:e,get:i,remove:r,update:u,dispose:f}}function xC(o,e){return o.groupOrder!==e.groupOrder?o.groupOrder-e.groupOrder:o.renderOrder!==e.renderOrder?o.renderOrder-e.renderOrder:o.material.id!==e.material.id?o.material.id-e.material.id:o.materialVariant!==e.materialVariant?o.materialVariant-e.materialVariant:o.z!==e.z?o.z-e.z:o.id-e.id}function sx(o,e){return o.groupOrder!==e.groupOrder?o.groupOrder-e.groupOrder:o.renderOrder!==e.renderOrder?o.renderOrder-e.renderOrder:o.z!==e.z?e.z-o.z:o.id-e.id}function rx(){const o=[];let e=0;const i=[],r=[],u=[];function f(){e=0,i.length=0,r.length=0,u.length=0}function h(v){let M=0;return v.isInstancedMesh&&(M+=2),v.isSkinnedMesh&&(M+=1),M}function d(v,M,b,N,x,y){let U=o[e];return U===void 0?(U={id:v.id,object:v,geometry:M,material:b,materialVariant:h(v),groupOrder:N,renderOrder:v.renderOrder,z:x,group:y},o[e]=U):(U.id=v.id,U.object=v,U.geometry=M,U.material=b,U.materialVariant=h(v),U.groupOrder=N,U.renderOrder=v.renderOrder,U.z=x,U.group=y),e++,U}function m(v,M,b,N,x,y,U){U.reversedDepth===!0&&(x=-x);const I=d(v,M,b,N,x,y);b.transmission>0?r.push(I):b.transparent===!0?u.push(I):i.push(I)}function p(v,M,b,N,x,y){const U=d(v,M,b,N,x,y);b.transmission>0?r.unshift(U):b.transparent===!0?u.unshift(U):i.unshift(U)}function S(v,M){i.length>1&&i.sort(v||xC),r.length>1&&r.sort(M||sx),u.length>1&&u.sort(M||sx)}function _(){for(let v=e,M=o.length;v<M;v++){const b=o[v];if(b.id===null)break;b.id=null,b.object=null,b.geometry=null,b.material=null,b.group=null}}return{opaque:i,transmissive:r,transparent:u,init:f,push:m,unshift:p,finish:_,sort:S}}function SC(){let o=new WeakMap;function e(r,u){const f=o.get(r);let h;return f===void 0?(h=new rx,o.set(r,[h])):u>=f.length?(h=new rx,f.push(h)):h=f[u],h}function i(){o=new WeakMap}return{get:e,dispose:i}}function MC(){const o={};return{get:function(e){if(o[e.id]!==void 0)return o[e.id];let i;switch(e.type){case"SunLight":case"DirectionalLight":i={direction:new ct,color:new Ve};break;case"SpotLight":i={position:new ct,direction:new ct,color:new Ve,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":i={position:new ct,color:new Ve,distance:0,decay:0};break;case"HemisphereLight":i={direction:new ct,skyColor:new Ve,groundColor:new Ve};break;case"RectAreaLight":i={color:new Ve,position:new ct,halfWidth:new ct,halfHeight:new ct};break}return o[e.id]=i,i}}}function yC(){const o={};return{get:function(e){if(o[e.id]!==void 0)return o[e.id];let i;switch(e.type){case"SunLight":case"DirectionalLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe};break;case"SpotLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe};break;case"PointLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe,shadowCameraNear:1,shadowCameraFar:1e3};break}return o[e.id]=i,i}}}let EC=0;function TC(o,e){return(e.castShadow?2:0)-(o.castShadow?2:0)+(e.map?1:0)-(o.map?1:0)}function bC(o){const e=new MC,i=yC(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let p=0;p<9;p++)r.probe.push(new ct);const u=new ct,f=new vn,h=new vn;function d(p){let S=0,_=0,v=0;for(let tt=0;tt<9;tt++)r.probe[tt].set(0,0,0);let M=0,b=0,N=0,x=0,y=0,U=0,I=0,L=0,F=0,z=0,T=0,D=0,J=0,B=0;p.sort(TC);for(let tt=0,ht=p.length;tt<ht;tt++){const k=p[tt],at=k.color,Y=k.intensity,X=k.distance;let ut=null;if(k.shadow&&k.shadow.map&&(k.shadow.map.texture.format===Ks?ut=k.shadow.map.texture:ut=k.shadow.map.depthTexture||k.shadow.map.texture),k.isAmbientLight)S+=at.r*Y,_+=at.g*Y,v+=at.b*Y;else if(k.isLightProbe){for(let it=0;it<9;it++)r.probe[it].addScaledVector(k.sh.coefficients[it],Y);B++}else if(k.isSunLight){const it=e.get(k);if(it.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){const ft=k.shadow,Mt=i.get(k);Mt.shadowIntensity=ft.intensity,Mt.shadowBias=ft.bias,Mt.shadowNormalBias=ft.normalBias,Mt.shadowRadius=ft.radius,Mt.shadowMapSize.copy(ft.mapSize).multiply(ft.getFrameExtents()),r.sunShadow[b]=Mt,r.sunShadowMap[b]=ut;const qt=ft.getViewportCount();for(let ee=0;ee<qt;ee++)r.sunShadowMatrix[N+ee]=ft.getMatrix(ee),r.sunShadowCascade[N+ee]=ft._cascadeData[ee];N+=qt,b++}r.sun[M]=it,M++}else if(k.isDirectionalLight){const it=e.get(k);if(it.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){const ft=k.shadow,Mt=i.get(k);Mt.shadowIntensity=ft.intensity,Mt.shadowBias=ft.bias,Mt.shadowNormalBias=ft.normalBias,Mt.shadowRadius=ft.radius,Mt.shadowMapSize=ft.mapSize,r.directionalShadow[x]=Mt,r.directionalShadowMap[x]=ut,r.directionalShadowMatrix[x]=k.shadow.matrix,F++}r.directional[x]=it,x++}else if(k.isSpotLight){const it=e.get(k);it.position.setFromMatrixPosition(k.matrixWorld),it.color.copy(at).multiplyScalar(Y),it.distance=X,it.coneCos=Math.cos(k.angle),it.penumbraCos=Math.cos(k.angle*(1-k.penumbra)),it.decay=k.decay,r.spot[U]=it;const ft=k.shadow;if(k.map&&(r.spotLightMap[D]=k.map,D++,ft.updateMatrices(k),k.castShadow&&J++),r.spotLightMatrix[U]=ft.matrix,k.castShadow){const Mt=i.get(k);Mt.shadowIntensity=ft.intensity,Mt.shadowBias=ft.bias,Mt.shadowNormalBias=ft.normalBias,Mt.shadowRadius=ft.radius,Mt.shadowMapSize=ft.mapSize,r.spotShadow[U]=Mt,r.spotShadowMap[U]=ut,T++}U++}else if(k.isRectAreaLight){const it=e.get(k);it.color.copy(at).multiplyScalar(Y),it.halfWidth.set(k.width*.5,0,0),it.halfHeight.set(0,k.height*.5,0),r.rectArea[I]=it,I++}else if(k.isPointLight){const it=e.get(k);if(it.color.copy(k.color).multiplyScalar(k.intensity),it.distance=k.distance,it.decay=k.decay,k.castShadow){const ft=k.shadow,Mt=i.get(k);Mt.shadowIntensity=ft.intensity,Mt.shadowBias=ft.bias,Mt.shadowNormalBias=ft.normalBias,Mt.shadowRadius=ft.radius,Mt.shadowMapSize=ft.mapSize,Mt.shadowCameraNear=ft.camera.near,Mt.shadowCameraFar=ft.camera.far,r.pointShadow[y]=Mt,r.pointShadowMap[y]=ut,r.pointShadowMatrix[y]=k.shadow.matrix,z++}r.point[y]=it,y++}else if(k.isHemisphereLight){const it=e.get(k);it.skyColor.copy(k.color).multiplyScalar(Y),it.groundColor.copy(k.groundColor).multiplyScalar(Y),r.hemi[L]=it,L++}}I>0&&(o.has("OES_texture_float_linear")===!0?(r.rectAreaLTC1=Xt.LTC_FLOAT_1,r.rectAreaLTC2=Xt.LTC_FLOAT_2):(r.rectAreaLTC1=Xt.LTC_HALF_1,r.rectAreaLTC2=Xt.LTC_HALF_2)),r.ambient[0]=S,r.ambient[1]=_,r.ambient[2]=v;const q=r.hash;(q.sunLength!==M||q.directionalLength!==x||q.pointLength!==y||q.spotLength!==U||q.rectAreaLength!==I||q.hemiLength!==L||q.numSunShadows!==b||q.numDirectionalShadows!==F||q.numPointShadows!==z||q.numSpotShadows!==T||q.numSpotMaps!==D||q.numLightProbes!==B)&&(r.sun.length=M,r.directional.length=x,r.spot.length=U,r.rectArea.length=I,r.point.length=y,r.hemi.length=L,r.sunShadow.length=b,r.sunShadowMap.length=b,r.sunShadowMatrix.length=N,r.sunShadowCascade.length=N,r.directionalShadow.length=F,r.directionalShadowMap.length=F,r.directionalShadowMatrix.length=F,r.pointShadow.length=z,r.pointShadowMap.length=z,r.pointShadowMatrix.length=z,r.spotShadow.length=T,r.spotShadowMap.length=T,r.spotLightMatrix.length=T+D-J,r.spotLightMap.length=D,r.numSpotLightShadowsWithMaps=J,r.numLightProbes=B,q.sunLength=M,q.directionalLength=x,q.pointLength=y,q.spotLength=U,q.rectAreaLength=I,q.hemiLength=L,q.numSunShadows=b,q.numDirectionalShadows=F,q.numPointShadows=z,q.numSpotShadows=T,q.numSpotMaps=D,q.numLightProbes=B,r.version=EC++)}function m(p,S){let _=0,v=0,M=0,b=0,N=0,x=0;const y=S.matrixWorldInverse;for(let U=0,I=p.length;U<I;U++){const L=p[U];if(L.isSunLight){const F=r.sun[_];F.direction.setFromMatrixPosition(L.matrixWorld),F.direction.transformDirection(y),_++}else if(L.isDirectionalLight){const F=r.directional[v];F.direction.setFromMatrixPosition(L.matrixWorld),u.setFromMatrixPosition(L.target.matrixWorld),F.direction.sub(u),F.direction.transformDirection(y),v++}else if(L.isSpotLight){const F=r.spot[b];F.position.setFromMatrixPosition(L.matrixWorld),F.position.applyMatrix4(y),F.direction.setFromMatrixPosition(L.matrixWorld),u.setFromMatrixPosition(L.target.matrixWorld),F.direction.sub(u),F.direction.transformDirection(y),b++}else if(L.isRectAreaLight){const F=r.rectArea[N];F.position.setFromMatrixPosition(L.matrixWorld),F.position.applyMatrix4(y),h.identity(),f.copy(L.matrixWorld),f.premultiply(y),h.extractRotation(f),F.halfWidth.set(L.width*.5,0,0),F.halfHeight.set(0,L.height*.5,0),F.halfWidth.applyMatrix4(h),F.halfHeight.applyMatrix4(h),N++}else if(L.isPointLight){const F=r.point[M];F.position.setFromMatrixPosition(L.matrixWorld),F.position.applyMatrix4(y),M++}else if(L.isHemisphereLight){const F=r.hemi[x];F.direction.setFromMatrixPosition(L.matrixWorld),F.direction.transformDirection(y),x++}}}return{setup:d,setupView:m,state:r}}function ox(o){const e=new bC(o),i=[],r=[],u=[];function f(_){S.camera=_,i.length=0,r.length=0,u.length=0}function h(_){_.isLightProbeGrid?u.push(_):i.push(_)}function d(_){r.push(_)}function m(){e.setup(i),u.sort((_,v)=>_.priority-v.priority||_.id-v.id)}function p(_){e.setupView(i,_)}const S={lightsArray:i,shadowsArray:r,lightProbeGridArray:u,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:f,state:S,setupLights:m,setupLightsView:p,pushLight:h,pushShadow:d}}function AC(o){let e=new WeakMap;function i(u,f=0){const h=e.get(u);let d;return h===void 0?(d=new ox(o),e.set(u,[d])):f>=h.length?(d=new ox(o),h.push(d)):d=h[f],d}function r(){e=new WeakMap}return{get:i,dispose:r}}const RC=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,CC=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,NC=[new ct(1,0,0),new ct(-1,0,0),new ct(0,1,0),new ct(0,-1,0),new ct(0,0,1),new ct(0,0,-1)],wC=[new ct(0,-1,0),new ct(0,-1,0),new ct(0,0,1),new ct(0,0,-1),new ct(0,-1,0),new ct(0,-1,0)],lx=new vn,dl=new ct,Hd=new ct;function DC(o,e,i){let r=new Nc;const u=new Pe,f=new Pe,h=new hn,d=new jT,m=new ZT,p={},S=i.maxTextureSize,_={[Zs]:ai,[ai]:Zs,[wa]:wa},v=new Ms({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Pe},radius:{value:4}},vertexShader:RC,fragmentShader:CC}),M=v.clone();M.defines.HORIZONTAL_PASS=1;const b=new $s;b.setAttribute("position",new js(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const N=new Ss(b,v),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=mc;let y=this.type;this.render=function(z,T,D){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||z.length===0)return;this.type===LE&&(fe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=mc);const J=o.getRenderTarget(),B=o.getActiveCubeFace(),q=o.getActiveMipmapLevel(),tt=o.state;tt.setBlending(so),tt.buffers.depth.getReversed()===!0?tt.buffers.color.setClear(0,0,0,0):tt.buffers.color.setClear(1,1,1,1),tt.buffers.depth.setTest(!0),tt.setScissorTest(!1);const ht=y!==this.type;ht&&T.traverse(function(k){k.material&&(Array.isArray(k.material)?k.material.forEach(at=>at.needsUpdate=!0):k.material.needsUpdate=!0)});for(let k=0,at=z.length;k<at;k++){const Y=z[k],X=Y.shadow;if(X===void 0){fe("WebGLShadowMap:",Y,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;u.copy(X.mapSize);const ut=X.getFrameExtents();u.multiply(ut),f.copy(X.mapSize),(u.x>S||u.y>S)&&(u.x>S&&(f.x=Math.floor(S/ut.x),u.x=f.x*ut.x,X.mapSize.x=f.x),u.y>S&&(f.y=Math.floor(S/ut.y),u.y=f.y*ut.y,X.mapSize.y=f.y));const it=o.state.buffers.depth.getReversed();if(X.camera._reversedDepth=it,X.map===null||ht===!0){if(X.map!==null&&(X.map.depthTexture!==null&&(X.map.depthTexture.dispose(),X.map.depthTexture=null),X.map.dispose()),this.type===pl){if(Y.isPointLight){fe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}X.map=new oa(u.x,u.y,{format:Ks,type:ua,minFilter:ii,magFilter:ii,generateMipmaps:!1}),X.map.texture.name=Y.name+".shadowMap",X.map.depthTexture=new uo(u.x,u.y,sa),X.map.depthTexture.name=Y.name+".shadowMapDepth",X.map.depthTexture.format=xs,X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=Hn,X.map.depthTexture.magFilter=Hn}else Y.isPointLight?(X.map=new Yp(u.x),X.map.depthTexture=new jx(u.x,la)):(X.map=new oa(u.x,u.y),X.map.depthTexture=new uo(u.x,u.y,la)),X.map.depthTexture.name=Y.name+".shadowMap",X.map.depthTexture.format=xs,this.type===mc?(X.map.depthTexture.compareFunction=it?Fx:Bx,X.map.depthTexture.minFilter=ii,X.map.depthTexture.magFilter=ii):(X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=Hn,X.map.depthTexture.magFilter=Hn);X.camera.updateProjectionMatrix()}X.map.isWebGLCubeRenderTarget!==!0&&(X.map.width!==u.x||X.map.height!==u.y)&&X.map.setSize(u.x,u.y);const ft=X.map.isWebGLCubeRenderTarget?6:X.getViewportCount();Y.isPointLight!==!0&&X.updateMatrices(Y,D);const Mt=(X.camera.layers.mask&4294967294)!==0?X.camera.layers:D.layers;for(let qt=0;qt<ft;qt++){const ee=X.getCamera(qt);if(Y.isPointLight){const w=X.camera,Q=X.matrix,xt=Y.distance||w.far;xt!==w.far&&(w.far=xt,w.updateProjectionMatrix()),dl.setFromMatrixPosition(Y.matrixWorld),w.position.copy(dl),Hd.copy(w.position),Hd.add(NC[qt]),w.up.copy(wC[qt]),w.lookAt(Hd),w.updateMatrixWorld(),Q.makeTranslation(-dl.x,-dl.y,-dl.z),lx.multiplyMatrices(w.projectionMatrix,w.matrixWorldInverse),X._frustum.setFromProjectionMatrix(lx,w.coordinateSystem,w.reversedDepth)}if(X.map.isWebGLCubeRenderTarget)o.setRenderTarget(X.map,qt),o.clear();else{qt===0&&(o.setRenderTarget(X.map),o.clear());const w=X.getViewport(qt);h.set(f.x*w.x,f.y*w.y,f.x*w.z,f.y*w.w),tt.viewport(h)}r=X.getFrustum(qt),L(T,D,ee,Y,Mt,this.type)}X.isPointLightShadow!==!0&&this.type===pl&&U(X,D),X.needsUpdate=!1}y=this.type,x.needsUpdate=!1,o.setRenderTarget(J,B,q)};function U(z,T){const D=e.update(N);v.defines.VSM_SAMPLES!==z.blurSamples&&(v.defines.VSM_SAMPLES=z.blurSamples,M.defines.VSM_SAMPLES=z.blurSamples,v.needsUpdate=!0,M.needsUpdate=!0),z.mapPass===null?z.mapPass=new oa(u.x,u.y,{format:Ks,type:ua}):(z.mapPass.width!==z.map.width||z.mapPass.height!==z.map.height)&&z.mapPass.setSize(z.map.width,z.map.height),v.uniforms.shadow_pass.value=z.map.depthTexture,v.uniforms.resolution.value.set(z.map.width,z.map.height),v.uniforms.radius.value=z.radius,o.setRenderTarget(z.mapPass),o.clear(),o.renderBufferDirect(T,null,D,v,N,null),M.uniforms.shadow_pass.value=z.mapPass.texture,M.uniforms.resolution.value.set(z.map.width,z.map.height),M.uniforms.radius.value=z.radius,o.setRenderTarget(z.map),o.clear(),o.renderBufferDirect(T,null,D,M,N,null)}function I(z,T,D,J){let B=null;const q=D.isPointLight===!0?z.customDistanceMaterial:z.customDepthMaterial;if(q!==void 0)B=q;else if(B=D.isPointLight===!0?m:d,o.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){const tt=B.uuid,ht=T.uuid;let k=p[tt];k===void 0&&(k={},p[tt]=k);let at=k[ht];at===void 0&&(at=B.clone(),k[ht]=at,T.addEventListener("dispose",F)),B=at}if(B.visible=T.visible,B.wireframe=T.wireframe,J===pl?B.side=T.shadowSide!==null?T.shadowSide:T.side:B.side=T.shadowSide!==null?T.shadowSide:_[T.side],B.alphaMap=T.alphaMap,B.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,B.map=T.map,B.clipShadows=T.clipShadows,B.clippingPlanes=T.clippingPlanes,B.clipIntersection=T.clipIntersection,B.displacementMap=T.displacementMap,B.displacementScale=T.displacementScale,B.displacementBias=T.displacementBias,B.wireframeLinewidth=T.wireframeLinewidth,B.linewidth=T.linewidth,D.isPointLight===!0&&B.isMeshDistanceMaterial===!0){const tt=o.properties.get(B);tt.light=D}return B}function L(z,T,D,J,B,q){if(z.visible===!1)return;if(z.layers.test(B)&&(z.isMesh||z.isLine||z.isPoints)&&(z.castShadow||z.receiveShadow&&q===pl)&&(!z.frustumCulled||z.intersectsFrustum(r))){z.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,z.matrixWorld);const k=e.update(z),at=z.material;if(Array.isArray(at)){const Y=k.groups;for(let X=0,ut=Y.length;X<ut;X++){const it=Y[X],ft=at[it.materialIndex];if(ft&&ft.visible){const Mt=I(z,ft,J,q);z.onBeforeShadow(o,z,T,D,k,Mt,it),o.renderBufferDirect(D,null,k,Mt,z,it),z.onAfterShadow(o,z,T,D,k,Mt,it)}}}else if(at.visible){const Y=I(z,at,J,q);z.onBeforeShadow(o,z,T,D,k,Y,null),o.renderBufferDirect(D,null,k,Y,z,null),z.onAfterShadow(o,z,T,D,k,Y,null)}}const ht=z.children;for(let k=0,at=ht.length;k<at;k++)L(ht[k],T,D,J,B,q)}function F(z){z.target.removeEventListener("dispose",F);for(const D in p){const J=p[D],B=z.target.uuid;B in J&&(J[B].dispose(),delete J[B])}}}function UC(o,e){function i(){let H=!1;const mt=new hn;let pt=null;const Ot=new hn(0,0,0,0);return{setMask:function(Ct){pt!==Ct&&!H&&(o.colorMask(Ct,Ct,Ct,Ct),pt=Ct)},setLocked:function(Ct){H=Ct},setClear:function(Ct,Pt,Jt,ae,bt){bt===!0&&(Ct*=ae,Pt*=ae,Jt*=ae),mt.set(Ct,Pt,Jt,ae),Ot.equals(mt)===!1&&(o.clearColor(Ct,Pt,Jt,ae),Ot.copy(mt))},reset:function(){H=!1,pt=null,Ot.set(-1,0,0,0)}}}function r(){let H=!1,mt=!1,pt=null,Ot=null,Ct=null;return{setReversed:function(Pt){if(mt!==Pt){const Jt=e.get("EXT_clip_control");Pt?Jt.clipControlEXT(Jt.LOWER_LEFT_EXT,Jt.ZERO_TO_ONE_EXT):Jt.clipControlEXT(Jt.LOWER_LEFT_EXT,Jt.NEGATIVE_ONE_TO_ONE_EXT),mt=Pt;const ae=Ct;Ct=null,this.setClear(ae)}},getReversed:function(){return mt},setTest:function(Pt){Pt?Tt(o.DEPTH_TEST):Gt(o.DEPTH_TEST)},setMask:function(Pt){pt!==Pt&&!H&&(o.depthMask(Pt),pt=Pt)},setFunc:function(Pt){if(mt&&(Pt=dT[Pt]),Ot!==Pt){switch(Pt){case Wd:o.depthFunc(o.NEVER);break;case Yd:o.depthFunc(o.ALWAYS);break;case jd:o.depthFunc(o.LESS);break;case _l:o.depthFunc(o.LEQUAL);break;case Zd:o.depthFunc(o.EQUAL);break;case Kd:o.depthFunc(o.GEQUAL);break;case Qd:o.depthFunc(o.GREATER);break;case Jd:o.depthFunc(o.NOTEQUAL);break;default:o.depthFunc(o.LEQUAL)}Ot=Pt}},setLocked:function(Pt){H=Pt},setClear:function(Pt){Ct!==Pt&&(Ct=Pt,mt&&(Pt=1-Pt),o.clearDepth(Pt))},reset:function(){H=!1,pt=null,Ot=null,Ct=null,mt=!1}}}function u(){let H=!1,mt=null,pt=null,Ot=null,Ct=null,Pt=null,Jt=null,ae=null,bt=null;return{setTest:function(Yt){H||(Yt?Tt(o.STENCIL_TEST):Gt(o.STENCIL_TEST))},setMask:function(Yt){mt!==Yt&&!H&&(o.stencilMask(Yt),mt=Yt)},setFunc:function(Yt,de,Vt){(pt!==Yt||Ot!==de||Ct!==Vt)&&(o.stencilFunc(Yt,de,Vt),pt=Yt,Ot=de,Ct=Vt)},setOp:function(Yt,de,Vt){(Pt!==Yt||Jt!==de||ae!==Vt)&&(o.stencilOp(Yt,de,Vt),Pt=Yt,Jt=de,ae=Vt)},setLocked:function(Yt){H=Yt},setClear:function(Yt){bt!==Yt&&(o.clearStencil(Yt),bt=Yt)},reset:function(){H=!1,mt=null,pt=null,Ot=null,Ct=null,Pt=null,Jt=null,ae=null,bt=null}}}const f=new i,h=new r,d=new u;let m={};const p=new WeakMap;let S={},_={},v={},M=new WeakMap,b=[],N=null,x=!1,y=null,U=null,I=null,L=null,F=null,z=null,T=null,D=new Ve(0,0,0),J=0,B=!1,q=null,tt=null,ht=null,k=null,at=null;const Y=o.getParameter(o.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let X=!1,ut=0;const it=o.getParameter(o.VERSION);it.indexOf("WebGL")!==-1?(ut=parseFloat(/^WebGL (\d)/.exec(it)[1]),X=ut>=1):it.indexOf("OpenGL ES")!==-1&&(ut=parseFloat(/^OpenGL ES (\d)/.exec(it)[1]),X=ut>=2);let ft=null,Mt={};const qt=o.getParameter(o.SCISSOR_BOX),ee=o.getParameter(o.VIEWPORT),w=new hn().fromArray(qt),Q=new hn().fromArray(ee);function xt(H,mt,pt,Ot){const Ct=new Uint8Array(4),Pt=o.createTexture();o.bindTexture(H,Pt),o.texParameteri(H,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(H,o.TEXTURE_MAG_FILTER,o.NEAREST);for(let Jt=0;Jt<pt;Jt++)H===o.TEXTURE_3D||H===o.TEXTURE_2D_ARRAY?o.texImage3D(mt,0,o.RGBA,1,1,Ot,0,o.RGBA,o.UNSIGNED_BYTE,Ct):o.texImage2D(mt+Jt,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,Ct);return Pt}const Et={};Et[o.TEXTURE_2D]=xt(o.TEXTURE_2D,o.TEXTURE_2D,1),Et[o.TEXTURE_CUBE_MAP]=xt(o.TEXTURE_CUBE_MAP,o.TEXTURE_CUBE_MAP_POSITIVE_X,6),Et[o.TEXTURE_2D_ARRAY]=xt(o.TEXTURE_2D_ARRAY,o.TEXTURE_2D_ARRAY,1,1),Et[o.TEXTURE_3D]=xt(o.TEXTURE_3D,o.TEXTURE_3D,1,1),f.setClear(0,0,0,1),h.setClear(1),d.setClear(0),Tt(o.DEPTH_TEST),h.setFunc(_l),Ce(!1),se(mv),Tt(o.CULL_FACE),Je(so);function Tt(H){S[H]!==!0&&(o.enable(H),S[H]=!0)}function Gt(H){S[H]!==!1&&(o.disable(H),S[H]=!1)}function $t(H,mt){return v[H]!==mt?(o.bindFramebuffer(H,mt),v[H]=mt,H===o.DRAW_FRAMEBUFFER&&(v[o.FRAMEBUFFER]=mt),H===o.FRAMEBUFFER&&(v[o.DRAW_FRAMEBUFFER]=mt),!0):!1}function yt(H,mt){let pt=b,Ot=!1;if(H){pt=M.get(mt),pt===void 0&&(pt=[],M.set(mt,pt));const Ct=H.textures;if(pt.length!==Ct.length||pt[0]!==o.COLOR_ATTACHMENT0){for(let Pt=0,Jt=Ct.length;Pt<Jt;Pt++)pt[Pt]=o.COLOR_ATTACHMENT0+Pt;pt.length=Ct.length,Ot=!0}}else pt[0]!==o.BACK&&(pt[0]=o.BACK,Ot=!0);Ot&&o.drawBuffers(pt)}function Nt(H){return N!==H?(o.useProgram(H),N=H,!0):!1}const xe={[no]:o.FUNC_ADD,[PE]:o.FUNC_SUBTRACT,[IE]:o.FUNC_REVERSE_SUBTRACT};xe[zE]=o.MIN,xe[BE]=o.MAX;const ge={[FE]:o.ZERO,[HE]:o.ONE,[GE]:o.SRC_COLOR,[Sx]:o.SRC_ALPHA,[YE]:o.SRC_ALPHA_SATURATE,[qE]:o.DST_COLOR,[kE]:o.DST_ALPHA,[VE]:o.ONE_MINUS_SRC_COLOR,[Mx]:o.ONE_MINUS_SRC_ALPHA,[WE]:o.ONE_MINUS_DST_COLOR,[XE]:o.ONE_MINUS_DST_ALPHA,[jE]:o.CONSTANT_COLOR,[ZE]:o.ONE_MINUS_CONSTANT_COLOR,[KE]:o.CONSTANT_ALPHA,[QE]:o.ONE_MINUS_CONSTANT_ALPHA};function Je(H,mt,pt,Ot,Ct,Pt,Jt,ae,bt,Yt){if(H===so){x===!0&&(Gt(o.BLEND),x=!1);return}if(x===!1&&(Tt(o.BLEND),x=!0),H!==OE){if(H!==y||Yt!==B){if((U!==no||F!==no)&&(o.blendEquation(o.FUNC_ADD),U=no,F=no),Yt)switch(H){case gl:o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case gv:o.blendFunc(o.ONE,o.ONE);break;case _v:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case vv:o.blendFuncSeparate(o.DST_COLOR,o.ONE_MINUS_SRC_ALPHA,o.ZERO,o.ONE);break;default:Fe("WebGLState: Invalid blending: ",H);break}else switch(H){case gl:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case gv:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE,o.ONE,o.ONE);break;case _v:Fe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case vv:Fe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Fe("WebGLState: Invalid blending: ",H);break}I=null,L=null,z=null,T=null,D.set(0,0,0),J=0,y=H,B=Yt}return}Ct=Ct||mt,Pt=Pt||pt,Jt=Jt||Ot,(mt!==U||Ct!==F)&&(o.blendEquationSeparate(xe[mt],xe[Ct]),U=mt,F=Ct),(pt!==I||Ot!==L||Pt!==z||Jt!==T)&&(o.blendFuncSeparate(ge[pt],ge[Ot],ge[Pt],ge[Jt]),I=pt,L=Ot,z=Pt,T=Jt),(ae.equals(D)===!1||bt!==J)&&(o.blendColor(ae.r,ae.g,ae.b,bt),D.copy(ae),J=bt),y=H,B=!1}function Oe(H,mt){H.side===wa?Gt(o.CULL_FACE):Tt(o.CULL_FACE);let pt=H.side===ai;mt&&(pt=!pt),Ce(pt),H.blending===gl&&H.transparent===!1?Je(so):Je(H.blending,H.blendEquation,H.blendSrc,H.blendDst,H.blendEquationAlpha,H.blendSrcAlpha,H.blendDstAlpha,H.blendColor,H.blendAlpha,H.premultipliedAlpha),h.setFunc(H.depthFunc),h.setTest(H.depthTest),h.setMask(H.depthWrite),f.setMask(H.colorWrite);const Ot=H.stencilWrite;d.setTest(Ot),Ot&&(d.setMask(H.stencilWriteMask),d.setFunc(H.stencilFunc,H.stencilRef,H.stencilFuncMask),d.setOp(H.stencilFail,H.stencilZFail,H.stencilZPass)),$e(H.polygonOffset,H.polygonOffsetFactor,H.polygonOffsetUnits),H.alphaToCoverage===!0?Tt(o.SAMPLE_ALPHA_TO_COVERAGE):Gt(o.SAMPLE_ALPHA_TO_COVERAGE)}function Ce(H){q!==H&&(H?o.frontFace(o.CW):o.frontFace(o.CCW),q=H)}function se(H){H!==DE?(Tt(o.CULL_FACE),H!==tt&&(H===mv?o.cullFace(o.BACK):H===UE?o.cullFace(o.FRONT):o.cullFace(o.FRONT_AND_BACK))):Gt(o.CULL_FACE),tt=H}function rn(H){H!==ht&&(X&&o.lineWidth(H),ht=H)}function $e(H,mt,pt){H?(Tt(o.POLYGON_OFFSET_FILL),(k!==mt||at!==pt)&&(k=mt,at=pt,h.getReversed()&&(mt=-mt,pt=-pt),o.polygonOffset(mt,pt))):Gt(o.POLYGON_OFFSET_FILL)}function kt(H){H?Tt(o.SCISSOR_TEST):Gt(o.SCISSOR_TEST)}function ie(H){H===void 0&&(H=o.TEXTURE0+Y-1),ft!==H&&(o.activeTexture(H),ft=H)}function He(H,mt,pt){pt===void 0&&(ft===null?pt=o.TEXTURE0+Y-1:pt=ft);let Ot=Mt[pt];Ot===void 0&&(Ot={type:void 0,texture:void 0},Mt[pt]=Ot),(Ot.type!==H||Ot.texture!==mt)&&(ft!==pt&&(o.activeTexture(pt),ft=pt),o.bindTexture(H,mt||Et[H]),Ot.type=H,Ot.texture=mt)}function W(){const H=Mt[ft];H!==void 0&&H.type!==void 0&&(o.bindTexture(H.type,null),H.type=void 0,H.texture=void 0)}function dn(){try{o.compressedTexImage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function Ee(){try{o.compressedTexImage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function je(){try{o.texSubImage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function Bt(){try{o.texSubImage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function Ze(){try{o.compressedTexSubImage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function ne(){try{o.compressedTexSubImage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function le(){try{o.texStorage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function O(){try{o.texStorage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function A(){try{o.texImage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function et(){try{o.texImage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function Rt(H){return _[H]!==void 0?_[H]:o.getParameter(H)}function St(H,mt){_[H]!==mt&&(o.pixelStorei(H,mt),_[H]=mt)}function Ut(H){w.equals(H)===!1&&(o.scissor(H.x,H.y,H.z,H.w),w.copy(H))}function It(H){Q.equals(H)===!1&&(o.viewport(H.x,H.y,H.z,H.w),Q.copy(H))}function dt(H,mt){let pt=p.get(mt);pt===void 0&&(pt=new WeakMap,p.set(mt,pt));let Ot=pt.get(H);Ot===void 0&&(Ot=o.getUniformBlockIndex(mt,H.name),o.uniformBlockBinding(mt,Ot,Ot),pt.set(H,Ot))}function gt(H,mt,pt){const Ct=p.get(mt).get(H);m[Ct]!==pt&&(o.bindBufferBase(o.UNIFORM_BUFFER,Ct,pt),m[Ct]=pt)}function Lt(){o.disable(o.BLEND),o.disable(o.CULL_FACE),o.disable(o.DEPTH_TEST),o.disable(o.POLYGON_OFFSET_FILL),o.disable(o.SCISSOR_TEST),o.disable(o.STENCIL_TEST),o.disable(o.SAMPLE_ALPHA_TO_COVERAGE),o.blendEquation(o.FUNC_ADD),o.blendFunc(o.ONE,o.ZERO),o.blendFuncSeparate(o.ONE,o.ZERO,o.ONE,o.ZERO),o.blendColor(0,0,0,0),o.colorMask(!0,!0,!0,!0),o.clearColor(0,0,0,0),o.depthMask(!0),o.depthFunc(o.LESS),h.setReversed(!1),o.clearDepth(1),o.stencilMask(4294967295),o.stencilFunc(o.ALWAYS,0,4294967295),o.stencilOp(o.KEEP,o.KEEP,o.KEEP),o.clearStencil(0),o.cullFace(o.BACK),o.frontFace(o.CCW),o.polygonOffset(0,0),o.activeTexture(o.TEXTURE0),o.bindFramebuffer(o.FRAMEBUFFER,null),o.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),o.bindFramebuffer(o.READ_FRAMEBUFFER,null),o.useProgram(null),o.lineWidth(1),o.scissor(0,0,o.canvas.width,o.canvas.height),o.viewport(0,0,o.canvas.width,o.canvas.height),o.pixelStorei(o.PACK_ALIGNMENT,4),o.pixelStorei(o.UNPACK_ALIGNMENT,4),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!1),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,o.BROWSER_DEFAULT_WEBGL),o.pixelStorei(o.PACK_ROW_LENGTH,0),o.pixelStorei(o.PACK_SKIP_PIXELS,0),o.pixelStorei(o.PACK_SKIP_ROWS,0),o.pixelStorei(o.UNPACK_ROW_LENGTH,0),o.pixelStorei(o.UNPACK_IMAGE_HEIGHT,0),o.pixelStorei(o.UNPACK_SKIP_PIXELS,0),o.pixelStorei(o.UNPACK_SKIP_ROWS,0),o.pixelStorei(o.UNPACK_SKIP_IMAGES,0),S={},_={},ft=null,Mt={},v={},m={},M=new WeakMap,b=[],N=null,x=!1,y=null,U=null,I=null,L=null,F=null,z=null,T=null,D=new Ve(0,0,0),J=0,B=!1,q=null,tt=null,ht=null,k=null,at=null,w.set(0,0,o.canvas.width,o.canvas.height),Q.set(0,0,o.canvas.width,o.canvas.height),f.reset(),h.reset(),d.reset()}return{buffers:{color:f,depth:h,stencil:d},enable:Tt,disable:Gt,bindFramebuffer:$t,drawBuffers:yt,useProgram:Nt,setBlending:Je,setMaterial:Oe,setFlipSided:Ce,setCullFace:se,setLineWidth:rn,setPolygonOffset:$e,setScissorTest:kt,activeTexture:ie,bindTexture:He,unbindTexture:W,compressedTexImage2D:dn,compressedTexImage3D:Ee,texImage2D:A,texImage3D:et,pixelStorei:St,getParameter:Rt,updateUBOMapping:dt,uniformBlockBinding:gt,texStorage2D:le,texStorage3D:O,texSubImage2D:je,texSubImage3D:Bt,compressedTexSubImage2D:Ze,compressedTexSubImage3D:ne,scissor:Ut,viewport:It,reset:Lt}}function LC(o,e,i,r,u,f,h){const d=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,m=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),p=new Pe,S=new WeakMap,_=new Set;let v;const M=new WeakMap,b=new Set,N=new FinalizationRegistry(O=>b.delete(O));let x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(O,A){return x?new OffscreenCanvas(O,A):Cc("canvas")}function U(O,A,et){let Rt=1;const St=le(O);if((St.width>et||St.height>et)&&(Rt=et/Math.max(St.width,St.height)),Rt<1)if(typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&O instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&O instanceof ImageBitmap||typeof VideoFrame<"u"&&O instanceof VideoFrame){const Ut=Math.floor(Rt*St.width),It=Math.floor(Rt*St.height);v===void 0&&(v=y(Ut,It));const dt=A?y(Ut,It):v;return dt.width=Ut,dt.height=It,dt.getContext("2d").drawImage(O,0,0,Ut,It),fe("WebGLRenderer: Texture has been resized from ("+St.width+"x"+St.height+") to ("+Ut+"x"+It+")."),dt}else return"data"in O&&fe("WebGLRenderer: Image in DataTexture is too big ("+St.width+"x"+St.height+")."),O;return O}function I(O){return O.generateMipmaps}function L(O){o.generateMipmap(O)}function F(O){return O.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:O.isWebGL3DRenderTarget?o.TEXTURE_3D:O.isWebGLArrayRenderTarget||O.isCompressedArrayTexture?o.TEXTURE_2D_ARRAY:o.TEXTURE_2D}function z(O,A,et,Rt,St,Ut=!1){if(O!==null){if(o[O]!==void 0)return o[O];fe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+O+"'")}let It;Rt&&(It=e.get("EXT_texture_norm16"),It||fe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let dt=A;if(A===o.RED&&(et===o.FLOAT&&(dt=o.R32F),et===o.HALF_FLOAT&&(dt=o.R16F),et===o.UNSIGNED_BYTE&&(dt=o.R8),et===o.UNSIGNED_SHORT&&It&&(dt=It.R16_EXT),et===o.SHORT&&It&&(dt=It.R16_SNORM_EXT)),A===o.RED_INTEGER&&(et===o.UNSIGNED_BYTE&&(dt=o.R8UI),et===o.UNSIGNED_SHORT&&(dt=o.R16UI),et===o.UNSIGNED_INT&&(dt=o.R32UI),et===o.BYTE&&(dt=o.R8I),et===o.SHORT&&(dt=o.R16I),et===o.INT&&(dt=o.R32I)),A===o.RG&&(et===o.FLOAT&&(dt=o.RG32F),et===o.HALF_FLOAT&&(dt=o.RG16F),et===o.UNSIGNED_BYTE&&(dt=o.RG8),et===o.UNSIGNED_SHORT&&It&&(dt=It.RG16_EXT),et===o.SHORT&&It&&(dt=It.RG16_SNORM_EXT)),A===o.RG_INTEGER&&(et===o.UNSIGNED_BYTE&&(dt=o.RG8UI),et===o.UNSIGNED_SHORT&&(dt=o.RG16UI),et===o.UNSIGNED_INT&&(dt=o.RG32UI),et===o.BYTE&&(dt=o.RG8I),et===o.SHORT&&(dt=o.RG16I),et===o.INT&&(dt=o.RG32I)),A===o.RGB_INTEGER&&(et===o.UNSIGNED_BYTE&&(dt=o.RGB8UI),et===o.UNSIGNED_SHORT&&(dt=o.RGB16UI),et===o.UNSIGNED_INT&&(dt=o.RGB32UI),et===o.BYTE&&(dt=o.RGB8I),et===o.SHORT&&(dt=o.RGB16I),et===o.INT&&(dt=o.RGB32I)),A===o.RGBA_INTEGER&&(et===o.UNSIGNED_BYTE&&(dt=o.RGBA8UI),et===o.UNSIGNED_SHORT&&(dt=o.RGBA16UI),et===o.UNSIGNED_INT&&(dt=o.RGBA32UI),et===o.BYTE&&(dt=o.RGBA8I),et===o.SHORT&&(dt=o.RGBA16I),et===o.INT&&(dt=o.RGBA32I)),A===o.RGB&&(et===o.UNSIGNED_SHORT&&It&&(dt=It.RGB16_EXT),et===o.SHORT&&It&&(dt=It.RGB16_SNORM_EXT),et===o.UNSIGNED_INT_5_9_9_9_REV&&(dt=o.RGB9_E5),et===o.UNSIGNED_INT_10F_11F_11F_REV&&(dt=o.R11F_G11F_B10F)),A===o.RGBA){const gt=Ut?Ac:we.getTransfer(St);et===o.FLOAT&&(dt=o.RGBA32F),et===o.HALF_FLOAT&&(dt=o.RGBA16F),et===o.UNSIGNED_BYTE&&(dt=gt===Ye?o.SRGB8_ALPHA8:o.RGBA8),et===o.UNSIGNED_SHORT&&It&&(dt=It.RGBA16_EXT),et===o.SHORT&&It&&(dt=It.RGBA16_SNORM_EXT),et===o.UNSIGNED_SHORT_4_4_4_4&&(dt=o.RGBA4),et===o.UNSIGNED_SHORT_5_5_5_1&&(dt=o.RGB5_A1)}return(dt===o.R16F||dt===o.R32F||dt===o.RG16F||dt===o.RG32F||dt===o.RGBA16F||dt===o.RGBA32F)&&e.get("EXT_color_buffer_float"),dt}function T(O,A){let et;return O?A===null||A===la||A===lo?et=o.DEPTH24_STENCIL8:A===sa?et=o.DEPTH32F_STENCIL8:A===xl&&(et=o.DEPTH24_STENCIL8,fe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===la||A===lo?et=o.DEPTH_COMPONENT24:A===sa?et=o.DEPTH_COMPONENT32F:A===xl&&(et=o.DEPTH_COMPONENT16),et}function D(O,A){return I(O)===!0||O.isFramebufferTexture&&O.minFilter!==Hn&&O.minFilter!==ii?Math.log2(Math.max(A.width,A.height))+1:O.mipmaps.length>0?O.mipmaps.length:O.isCompressedTexture&&Array.isArray(O.image)?A.mipmaps.length:1}function J(O){const A=new WeakRef(O);r.get(O).__ref=A,b.add(A),N.register(O,A,A)}function B(O){const A=r.get(O).__ref;A!==void 0&&(b.delete(A),N.unregister(A))}function q(O){ht(O.target)}function tt(O){k(O.target)}function ht(O){O.removeEventListener("dispose",q),B(O),Y(O),O.isVideoTexture&&S.delete(O),O.isHTMLTexture&&_.delete(O)}function k(O){O.removeEventListener("dispose",tt),B(O),ut(O)}function at(){for(const O of b){const A=O.deref();A!==void 0&&(A.isRenderTarget===!0?k(A):ht(A))}b.clear(),_.clear()}function Y(O){const A=r.get(O);if(A.__webglInit===void 0)return;const et=O.source,Rt=M.get(et);if(Rt){const St=Rt[A.__cacheKey];St.usedTimes--,St.usedTimes===0&&X(O),Object.keys(Rt).length===0&&M.delete(et)}r.remove(O)}function X(O){const A=r.get(O);o.deleteTexture(A.__webglTexture);const et=O.source,Rt=M.get(et);delete Rt[A.__cacheKey],h.memory.textures--}function ut(O){const A=r.get(O);A.__depthDisposeCallback&&A.__depthDisposeCallback();const et=O.depthTexture;if(et&&et.renderTarget===O&&ht(et),O.isWebGLCubeRenderTarget)for(let St=0;St<6;St++){if(Array.isArray(A.__webglFramebuffer[St]))for(let Ut=0;Ut<A.__webglFramebuffer[St].length;Ut++)o.deleteFramebuffer(A.__webglFramebuffer[St][Ut]);else o.deleteFramebuffer(A.__webglFramebuffer[St]);A.__webglDepthbuffer&&o.deleteRenderbuffer(A.__webglDepthbuffer[St])}else{if(Array.isArray(A.__webglFramebuffer))for(let St=0;St<A.__webglFramebuffer.length;St++)o.deleteFramebuffer(A.__webglFramebuffer[St]);else o.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&o.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&o.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let St=0;St<A.__webglColorRenderbuffer.length;St++)A.__webglColorRenderbuffer[St]&&o.deleteRenderbuffer(A.__webglColorRenderbuffer[St]);A.__webglDepthRenderbuffer&&o.deleteRenderbuffer(A.__webglDepthRenderbuffer)}const Rt=O.textures;for(let St=0,Ut=Rt.length;St<Ut;St++){const It=r.get(Rt[St]);It.__webglTexture&&(o.deleteTexture(It.__webglTexture),h.memory.textures--),r.remove(Rt[St])}r.remove(O)}let it=0;function ft(){it=0}function Mt(){return it}function qt(O){it=O}function ee(){const O=it;return O>=u.maxTextures&&fe("WebGLTextures: Trying to use "+(O+1)+" texture units while this GPU supports only "+u.maxTextures),it+=1,O}function w(O){const A=[];return A.push(O.wrapS),A.push(O.wrapT),A.push(O.wrapR||0),A.push(O.magFilter),A.push(O.minFilter),A.push(O.anisotropy),A.push(O.internalFormat),A.push(O.format),A.push(O.type),A.push(O.generateMipmaps),A.push(O.mipmapsAutoUpdate),A.push(O.premultiplyAlpha),A.push(O.flipY),A.push(O.unpackAlignment),A.push(O.colorSpace),A.join()}function Q(O,A){const et=r.get(O);if(O.isVideoTexture&&Ze(O),O.isRenderTargetTexture===!1&&O.isExternalTexture!==!0&&O.version>0&&et.__version!==O.version){const Rt=O.image;if(Rt===null)fe("WebGLRenderer: Texture marked for update but no image data found.");else if(Rt.complete===!1)fe("WebGLRenderer: Texture marked for update but image is incomplete");else{Oe(et,O,A);return}}else O.isExternalTexture&&(et.__webglTexture=O.sourceTexture?O.sourceTexture:null);i.bindTexture(o.TEXTURE_2D,et.__webglTexture,o.TEXTURE0+A)}function xt(O,A){const et=r.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&et.__version!==O.version){Oe(et,O,A);return}else O.isExternalTexture&&(et.__webglTexture=O.sourceTexture?O.sourceTexture:null);i.bindTexture(o.TEXTURE_2D_ARRAY,et.__webglTexture,o.TEXTURE0+A)}function Et(O,A){const et=r.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&et.__version!==O.version){Oe(et,O,A);return}i.bindTexture(o.TEXTURE_3D,et.__webglTexture,o.TEXTURE0+A)}function Tt(O,A){const et=r.get(O);if(O.version>0&&et.__version!==O.version){Ce(et,O,A);return}i.bindTexture(o.TEXTURE_CUBE_MAP,et.__webglTexture,o.TEXTURE0+A)}const Gt={[$d]:o.REPEAT,[Da]:o.CLAMP_TO_EDGE,[tp]:o.MIRRORED_REPEAT},$t={[Hn]:o.NEAREST,[tT]:o.NEAREST_MIPMAP_NEAREST,[Wu]:o.NEAREST_MIPMAP_LINEAR,[ii]:o.LINEAR,[md]:o.LINEAR_MIPMAP_NEAREST,[_s]:o.LINEAR_MIPMAP_LINEAR},yt={[aT]:o.NEVER,[Hx]:o.ALWAYS,[sT]:o.LESS,[Bx]:o.LEQUAL,[rT]:o.EQUAL,[Fx]:o.GEQUAL,[oT]:o.GREATER,[lT]:o.NOTEQUAL};function Nt(O,A){if(A.type===sa&&e.has("OES_texture_float_linear")===!1&&(A.magFilter===ii||A.magFilter===md||A.magFilter===Wu||A.magFilter===_s||A.minFilter===ii||A.minFilter===md||A.minFilter===Wu||A.minFilter===_s)&&fe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),o.texParameteri(O,o.TEXTURE_WRAP_S,Gt[A.wrapS]),o.texParameteri(O,o.TEXTURE_WRAP_T,Gt[A.wrapT]),(O===o.TEXTURE_3D||O===o.TEXTURE_2D_ARRAY)&&o.texParameteri(O,o.TEXTURE_WRAP_R,Gt[A.wrapR]),o.texParameteri(O,o.TEXTURE_MAG_FILTER,$t[A.magFilter]),o.texParameteri(O,o.TEXTURE_MIN_FILTER,$t[A.minFilter]),A.compareFunction&&(o.texParameteri(O,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(O,o.TEXTURE_COMPARE_FUNC,yt[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===Hn||A.minFilter!==Wu&&A.minFilter!==_s||A.type===sa&&e.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||r.get(A).__currentAnisotropy){const et=e.get("EXT_texture_filter_anisotropic");o.texParameterf(O,et.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,u.getMaxAnisotropy())),r.get(A).__currentAnisotropy=A.anisotropy}}}function xe(O,A){let et=!1;O.__webglInit===void 0&&(O.__webglInit=!0,A.addEventListener("dispose",q),J(A));const Rt=A.source;let St=M.get(Rt);St===void 0&&(St={},M.set(Rt,St));const Ut=w(A);if(Ut!==O.__cacheKey){St[Ut]===void 0&&(St[Ut]={texture:o.createTexture(),usedTimes:0},h.memory.textures++,et=!0),St[Ut].usedTimes++;const It=St[O.__cacheKey];It!==void 0&&(St[O.__cacheKey].usedTimes--,It.usedTimes===0&&X(A)),O.__cacheKey=Ut,O.__webglTexture=St[Ut].texture}return et}function ge(O,A,et){return Math.floor(Math.floor(O/et)/A)}function Je(O,A,et,Rt){const Ut=O.updateRanges;if(Ut.length===0)i.texSubImage2D(o.TEXTURE_2D,0,0,0,A.width,A.height,et,Rt,A.data);else{Ut.sort((H,mt)=>H.start-mt.start);let It=0;for(let H=1;H<Ut.length;H++){const mt=Ut[It],pt=Ut[H],Ot=mt.start+mt.count,Ct=ge(pt.start,A.width,4),Pt=ge(mt.start,A.width,4);pt.start<=Ot+1&&Ct===Pt&&ge(pt.start+pt.count-1,A.width,4)===Ct?mt.count=Math.max(mt.count,pt.start+pt.count-mt.start):(++It,Ut[It]=pt)}Ut.length=It+1;const dt=i.getParameter(o.UNPACK_ROW_LENGTH),gt=i.getParameter(o.UNPACK_SKIP_PIXELS),Lt=i.getParameter(o.UNPACK_SKIP_ROWS);i.pixelStorei(o.UNPACK_ROW_LENGTH,A.width);for(let H=0,mt=Ut.length;H<mt;H++){const pt=Ut[H],Ot=Math.floor(pt.start/4),Ct=Math.ceil(pt.count/4),Pt=Ot%A.width,Jt=Math.floor(Ot/A.width),ae=Ct,bt=1;i.pixelStorei(o.UNPACK_SKIP_PIXELS,Pt),i.pixelStorei(o.UNPACK_SKIP_ROWS,Jt),i.texSubImage2D(o.TEXTURE_2D,0,Pt,Jt,ae,bt,et,Rt,A.data)}O.clearUpdateRanges(),i.pixelStorei(o.UNPACK_ROW_LENGTH,dt),i.pixelStorei(o.UNPACK_SKIP_PIXELS,gt),i.pixelStorei(o.UNPACK_SKIP_ROWS,Lt)}}function Oe(O,A,et){let Rt=o.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(Rt=o.TEXTURE_2D_ARRAY),A.isData3DTexture&&(Rt=o.TEXTURE_3D);const St=xe(O,A),Ut=A.source;i.bindTexture(Rt,O.__webglTexture,o.TEXTURE0+et);const It=r.get(Ut);if(Ut.version!==It.__version||St===!0){if(i.activeTexture(o.TEXTURE0+et),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){const bt=we.getPrimaries(we.workingColorSpace),Yt=A.colorSpace===gs?null:we.getPrimaries(A.colorSpace),de=A.colorSpace===gs||bt===Yt?o.NONE:o.BROWSER_DEFAULT_WEBGL;i.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,A.flipY),i.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),i.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,de)}i.pixelStorei(o.UNPACK_ALIGNMENT,A.unpackAlignment);let gt=U(A.image,!1,u.maxTextureSize);gt=ne(A,gt);const Lt=f.convert(A.format,A.colorSpace),H=f.convert(A.type);let mt=z(A.internalFormat,Lt,H,A.normalized,A.colorSpace,A.isVideoTexture);Nt(Rt,A);let pt;const Ot=A.mipmaps,Ct=A.isVideoTexture!==!0,Pt=It.__version===void 0||St===!0,Jt=Ut.dataReady,ae=D(A,gt);if(A.isDepthTexture)mt=T(A.format===vs,A.type),Pt&&(Ct?i.texStorage2D(o.TEXTURE_2D,1,mt,gt.width,gt.height):i.texImage2D(o.TEXTURE_2D,0,mt,gt.width,gt.height,0,Lt,H,null));else if(A.isDataTexture)if(Ot.length>0){Ct&&Pt&&i.texStorage2D(o.TEXTURE_2D,ae,mt,Ot[0].width,Ot[0].height);for(let bt=0,Yt=Ot.length;bt<Yt;bt++)pt=Ot[bt],Ct?Jt&&i.texSubImage2D(o.TEXTURE_2D,bt,0,0,pt.width,pt.height,Lt,H,pt.data):i.texImage2D(o.TEXTURE_2D,bt,mt,pt.width,pt.height,0,Lt,H,pt.data);A.generateMipmaps=!1}else Ct?(Pt&&i.texStorage2D(o.TEXTURE_2D,ae,mt,gt.width,gt.height),Jt&&Je(A,gt,Lt,H)):i.texImage2D(o.TEXTURE_2D,0,mt,gt.width,gt.height,0,Lt,H,gt.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){Ct&&Pt&&i.texStorage3D(o.TEXTURE_2D_ARRAY,ae,mt,Ot[0].width,Ot[0].height,gt.depth);for(let bt=0,Yt=Ot.length;bt<Yt;bt++)if(pt=Ot[bt],A.format!==ra)if(Lt!==null)if(Ct){if(Jt)if(A.layerUpdates.size>0){const de=Gv(pt.width,pt.height,A.format,A.type);for(const Vt of A.layerUpdates){const Ie=pt.data.subarray(Vt*de/pt.data.BYTES_PER_ELEMENT,(Vt+1)*de/pt.data.BYTES_PER_ELEMENT);i.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,bt,0,0,Vt,pt.width,pt.height,1,Lt,Ie)}}else i.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,bt,0,0,0,pt.width,pt.height,gt.depth,Lt,pt.data)}else i.compressedTexImage3D(o.TEXTURE_2D_ARRAY,bt,mt,pt.width,pt.height,gt.depth,0,pt.data,0,0);else fe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ct?Jt&&i.texSubImage3D(o.TEXTURE_2D_ARRAY,bt,0,0,0,pt.width,pt.height,gt.depth,Lt,H,pt.data):i.texImage3D(o.TEXTURE_2D_ARRAY,bt,mt,pt.width,pt.height,gt.depth,0,Lt,H,pt.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{Ct&&Pt&&i.texStorage2D(o.TEXTURE_2D,ae,mt,Ot[0].width,Ot[0].height);for(let bt=0,Yt=Ot.length;bt<Yt;bt++)pt=Ot[bt],A.format!==ra?Lt!==null?Ct?Jt&&i.compressedTexSubImage2D(o.TEXTURE_2D,bt,0,0,pt.width,pt.height,Lt,pt.data):i.compressedTexImage2D(o.TEXTURE_2D,bt,mt,pt.width,pt.height,0,pt.data):fe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ct?Jt&&i.texSubImage2D(o.TEXTURE_2D,bt,0,0,pt.width,pt.height,Lt,H,pt.data):i.texImage2D(o.TEXTURE_2D,bt,mt,pt.width,pt.height,0,Lt,H,pt.data)}else if(A.isDataArrayTexture)if(Ct){if(Pt&&i.texStorage3D(o.TEXTURE_2D_ARRAY,ae,mt,gt.width,gt.height,gt.depth),Jt)if(A.layerUpdates.size>0){const bt=Gv(gt.width,gt.height,A.format,A.type);for(const Yt of A.layerUpdates){const de=gt.data.subarray(Yt*bt/gt.data.BYTES_PER_ELEMENT,(Yt+1)*bt/gt.data.BYTES_PER_ELEMENT);i.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,Yt,gt.width,gt.height,1,Lt,H,de)}A.clearLayerUpdates()}else i.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,gt.width,gt.height,gt.depth,Lt,H,gt.data)}else i.texImage3D(o.TEXTURE_2D_ARRAY,0,mt,gt.width,gt.height,gt.depth,0,Lt,H,gt.data);else if(A.isData3DTexture)Ct?(Pt&&i.texStorage3D(o.TEXTURE_3D,ae,mt,gt.width,gt.height,gt.depth),Jt&&i.texSubImage3D(o.TEXTURE_3D,0,0,0,0,gt.width,gt.height,gt.depth,Lt,H,gt.data)):i.texImage3D(o.TEXTURE_3D,0,mt,gt.width,gt.height,gt.depth,0,Lt,H,gt.data);else if(A.isFramebufferTexture){if(Pt)if(Ct)i.texStorage2D(o.TEXTURE_2D,ae,mt,gt.width,gt.height);else{let bt=gt.width,Yt=gt.height;for(let de=0;de<ae;de++)i.texImage2D(o.TEXTURE_2D,de,mt,bt,Yt,0,Lt,H,null),bt>>=1,Yt>>=1}}else if(A.isHTMLTexture){if("texElementImage2D"in o){const bt=o.canvas;if(bt.hasAttribute("layoutsubtree")||bt.setAttribute("layoutsubtree","true"),gt.parentNode!==bt){bt.appendChild(gt),_.add(A),bt.onpaint=Yt=>{const de=Yt.changedElements;for(const Vt of _)de.includes(Vt.image)&&(Vt.needsUpdate=!0)},bt.requestPaint();return}if(o.texElementImage2D.length===3)o.texElementImage2D(o.TEXTURE_2D,o.RGBA8,gt);else{const de=o.RGBA,Vt=o.RGBA,Ie=o.UNSIGNED_BYTE;o.texElementImage2D(o.TEXTURE_2D,0,de,Vt,Ie,gt)}o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE)}}else if(Ot.length>0){if(Ct&&Pt){const bt=le(Ot[0]);i.texStorage2D(o.TEXTURE_2D,ae,mt,bt.width,bt.height)}for(let bt=0,Yt=Ot.length;bt<Yt;bt++)pt=Ot[bt],Ct?Jt&&i.texSubImage2D(o.TEXTURE_2D,bt,0,0,Lt,H,pt):i.texImage2D(o.TEXTURE_2D,bt,mt,Lt,H,pt);A.generateMipmaps=!1}else if(Ct){if(Pt){const bt=le(gt);i.texStorage2D(o.TEXTURE_2D,ae,mt,bt.width,bt.height)}Jt&&i.texSubImage2D(o.TEXTURE_2D,0,0,0,Lt,H,gt)}else i.texImage2D(o.TEXTURE_2D,0,mt,Lt,H,gt);I(A)&&A.mipmapsAutoUpdate===!0&&L(Rt),It.__version=Ut.version,A.onUpdate&&A.onUpdate(A)}O.__version=A.version}function Ce(O,A,et){if(A.image.length!==6)return;const Rt=xe(O,A),St=A.source;i.bindTexture(o.TEXTURE_CUBE_MAP,O.__webglTexture,o.TEXTURE0+et);const Ut=r.get(St);if(St.version!==Ut.__version||Rt===!0){i.activeTexture(o.TEXTURE0+et);const It=we.getPrimaries(we.workingColorSpace),dt=A.colorSpace===gs?null:we.getPrimaries(A.colorSpace),gt=A.colorSpace===gs||It===dt?o.NONE:o.BROWSER_DEFAULT_WEBGL;i.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,A.flipY),i.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),i.pixelStorei(o.UNPACK_ALIGNMENT,A.unpackAlignment),i.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,gt);const Lt=A.isCompressedTexture||A.image[0].isCompressedTexture,H=A.image[0]&&A.image[0].isDataTexture,mt=[];for(let Vt=0;Vt<6;Vt++)!Lt&&!H?mt[Vt]=U(A.image[Vt],!0,u.maxCubemapSize):mt[Vt]=H?A.image[Vt].image:A.image[Vt],mt[Vt]=ne(A,mt[Vt]);const pt=mt[0],Ot=f.convert(A.format,A.colorSpace),Ct=f.convert(A.type);let Pt=z(A.internalFormat,Ot,Ct,A.normalized,A.colorSpace);const Jt=A.isVideoTexture!==!0,ae=Ut.__version===void 0||Rt===!0,bt=St.dataReady;let Yt=D(A,pt);Nt(o.TEXTURE_CUBE_MAP,A);let de;if(A.isDepthTexture){if(Pt=T(A.format===vs,A.type),ae)if(Jt)i.texStorage2D(o.TEXTURE_CUBE_MAP,1,Pt,pt.width,pt.height);else for(let Vt=0;Vt<6;Vt++)i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,Pt,pt.width,pt.height,0,Ot,Ct,null)}else if(Lt){Jt&&ae&&i.texStorage2D(o.TEXTURE_CUBE_MAP,Yt,Pt,pt.width,pt.height);for(let Vt=0;Vt<6;Vt++){de=mt[Vt].mipmaps;for(let Ie=0;Ie<de.length;Ie++){const on=de[Ie];A.format!==ra?Ot!==null?Jt?bt&&i.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie,0,0,on.width,on.height,Ot,on.data):i.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie,Pt,on.width,on.height,0,on.data):fe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Jt?bt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie,0,0,on.width,on.height,Ot,Ct,on.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie,Pt,on.width,on.height,0,Ot,Ct,on.data)}}}else{if(de=A.mipmaps,Jt&&ae){de.length>0&&Yt++;const Vt=le(mt[0]);i.texStorage2D(o.TEXTURE_CUBE_MAP,Yt,Pt,Vt.width,Vt.height)}for(let Vt=0;Vt<6;Vt++)if(H){Jt?bt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,0,0,mt[Vt].width,mt[Vt].height,Ot,Ct,mt[Vt].data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,Pt,mt[Vt].width,mt[Vt].height,0,Ot,Ct,mt[Vt].data);for(let Ie=0;Ie<de.length;Ie++){const si=de[Ie].image[Vt].image;Jt?bt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie+1,0,0,si.width,si.height,Ot,Ct,si.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie+1,Pt,si.width,si.height,0,Ot,Ct,si.data)}}else{Jt?bt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,0,0,Ot,Ct,mt[Vt]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,Pt,Ot,Ct,mt[Vt]);for(let Ie=0;Ie<de.length;Ie++){const on=de[Ie];Jt?bt&&i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie+1,0,0,Ot,Ct,on.image[Vt]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie+1,Pt,Ot,Ct,on.image[Vt])}}}I(A)&&A.mipmapsAutoUpdate===!0&&L(o.TEXTURE_CUBE_MAP),Ut.__version=St.version,A.onUpdate&&A.onUpdate(A)}O.__version=A.version}function se(O,A,et,Rt,St,Ut){const It=f.convert(et.format,et.colorSpace),dt=f.convert(et.type),gt=z(et.internalFormat,It,dt,et.normalized,et.colorSpace),Lt=r.get(A),H=r.get(et);if(H.__renderTarget=A,!Lt.__hasExternalTextures){const mt=Math.max(1,A.width>>Ut),pt=Math.max(1,A.height>>Ut);St===o.TEXTURE_3D||St===o.TEXTURE_2D_ARRAY?i.texImage3D(St,Ut,gt,mt,pt,A.depth,0,It,dt,null):i.texImage2D(St,Ut,gt,mt,pt,0,It,dt,null)}i.bindFramebuffer(o.FRAMEBUFFER,O),Bt(A)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,Rt,St,H.__webglTexture,0,je(A)):(St===o.TEXTURE_2D||St>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&St<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,Rt,St,H.__webglTexture,Ut),i.bindFramebuffer(o.FRAMEBUFFER,null)}function rn(O,A,et){if(o.bindRenderbuffer(o.RENDERBUFFER,O),A.depthBuffer){const Rt=A.depthTexture,St=Rt&&Rt.isDepthTexture?Rt.type:null,Ut=T(A.stencilBuffer,St),It=A.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;Bt(A)?d.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,je(A),Ut,A.width,A.height):et?o.renderbufferStorageMultisample(o.RENDERBUFFER,je(A),Ut,A.width,A.height):o.renderbufferStorage(o.RENDERBUFFER,Ut,A.width,A.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,It,o.RENDERBUFFER,O)}else{const Rt=A.textures;for(let St=0;St<Rt.length;St++){const Ut=Rt[St],It=f.convert(Ut.format,Ut.colorSpace),dt=f.convert(Ut.type),gt=z(Ut.internalFormat,It,dt,Ut.normalized,Ut.colorSpace);Bt(A)?d.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,je(A),gt,A.width,A.height):et?o.renderbufferStorageMultisample(o.RENDERBUFFER,je(A),gt,A.width,A.height):o.renderbufferStorage(o.RENDERBUFFER,gt,A.width,A.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function $e(O,A,et){const Rt=A.isWebGLCubeRenderTarget===!0;if(i.bindFramebuffer(o.FRAMEBUFFER,O),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const St=r.get(A.depthTexture);St.__renderTarget=A;const Ut=Rt?A.depthTexture.image[0]:A.depthTexture.image;(!St.__webglTexture||Ut.width!==A.width||Ut.height!==A.height)&&(Ut.width=A.width,Ut.height=A.height,A.depthTexture.needsUpdate=!0),Rt?Tt(A.depthTexture,0):Q(A.depthTexture,0);const It=St.__webglTexture,dt=je(A),gt=Rt?o.TEXTURE_CUBE_MAP_POSITIVE_X+et:o.TEXTURE_2D,Lt=A.depthTexture.format===vs?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;if(A.depthTexture.format===xs)Bt(A)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,Lt,gt,It,0,dt):o.framebufferTexture2D(o.FRAMEBUFFER,Lt,gt,It,0);else if(A.depthTexture.format===vs)Bt(A)?d.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,Lt,gt,It,0,dt):o.framebufferTexture2D(o.FRAMEBUFFER,Lt,gt,It,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function kt(O){const A=r.get(O),et=O.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==O.depthTexture){const Rt=O.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),Rt){const St=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,Rt.removeEventListener("dispose",St)};Rt.addEventListener("dispose",St),A.__depthDisposeCallback=St}A.__boundDepthTexture=Rt}if(O.depthTexture&&!A.__autoAllocateDepthBuffer)if(et)for(let Rt=0;Rt<6;Rt++)$e(A.__webglFramebuffer[Rt],O,Rt);else O.texture.mipmaps.length>0?$e(A.__webglFramebuffer[0],O,0):$e(A.__webglFramebuffer,O,0);else if(et){A.__webglDepthbuffer=[];for(let Rt=0;Rt<6;Rt++)if(i.bindFramebuffer(o.FRAMEBUFFER,A.__webglFramebuffer[Rt]),A.__webglDepthbuffer[Rt]===void 0)A.__webglDepthbuffer[Rt]=o.createRenderbuffer(),rn(A.__webglDepthbuffer[Rt],O,!1);else{const St=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Ut=A.__webglDepthbuffer[Rt];o.bindRenderbuffer(o.RENDERBUFFER,Ut),o.framebufferRenderbuffer(o.FRAMEBUFFER,St,o.RENDERBUFFER,Ut)}}else if(O.texture.mipmaps.length>0?i.bindFramebuffer(o.FRAMEBUFFER,A.__webglFramebuffer[0]):i.bindFramebuffer(o.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=o.createRenderbuffer(),rn(A.__webglDepthbuffer,O,!1);else{const St=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Ut=A.__webglDepthbuffer;o.bindRenderbuffer(o.RENDERBUFFER,Ut),o.framebufferRenderbuffer(o.FRAMEBUFFER,St,o.RENDERBUFFER,Ut)}i.bindFramebuffer(o.FRAMEBUFFER,null)}function ie(O,A,et){const Rt=r.get(O);A!==void 0&&se(Rt.__webglFramebuffer,O,O.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),et!==void 0&&kt(O)}function He(O){const A=O.texture,et=r.get(O),Rt=r.get(A);O.addEventListener("dispose",tt),J(O);const St=O.textures,Ut=O.isWebGLCubeRenderTarget===!0,It=St.length>1;if(It||(Rt.__webglTexture===void 0&&(Rt.__webglTexture=o.createTexture()),Rt.__version=A.version,h.memory.textures++),Ut){et.__webglFramebuffer=[];for(let dt=0;dt<6;dt++)if(A.mipmaps.length>0){et.__webglFramebuffer[dt]=[];for(let gt=0;gt<A.mipmaps.length;gt++)et.__webglFramebuffer[dt][gt]=o.createFramebuffer()}else et.__webglFramebuffer[dt]=o.createFramebuffer()}else{if(A.mipmaps.length>0){et.__webglFramebuffer=[];for(let dt=0;dt<A.mipmaps.length;dt++)et.__webglFramebuffer[dt]=o.createFramebuffer()}else et.__webglFramebuffer=o.createFramebuffer();if(It)for(let dt=0,gt=St.length;dt<gt;dt++){const Lt=r.get(St[dt]);Lt.__webglTexture===void 0&&(Lt.__webglTexture=o.createTexture(),h.memory.textures++)}if(O.samples>0&&Bt(O)===!1){et.__webglMultisampledFramebuffer=o.createFramebuffer(),et.__webglColorRenderbuffer=[],i.bindFramebuffer(o.FRAMEBUFFER,et.__webglMultisampledFramebuffer);for(let dt=0;dt<St.length;dt++){const gt=St[dt];et.__webglColorRenderbuffer[dt]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,et.__webglColorRenderbuffer[dt]);const Lt=f.convert(gt.format,gt.colorSpace),H=f.convert(gt.type),mt=z(gt.internalFormat,Lt,H,gt.normalized,gt.colorSpace,O.isXRRenderTarget===!0),pt=je(O);o.renderbufferStorageMultisample(o.RENDERBUFFER,pt,mt,O.width,O.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+dt,o.RENDERBUFFER,et.__webglColorRenderbuffer[dt])}o.bindRenderbuffer(o.RENDERBUFFER,null),O.depthBuffer&&(et.__webglDepthRenderbuffer=o.createRenderbuffer(),rn(et.__webglDepthRenderbuffer,O,!0)),i.bindFramebuffer(o.FRAMEBUFFER,null)}}if(Ut){i.bindTexture(o.TEXTURE_CUBE_MAP,Rt.__webglTexture),Nt(o.TEXTURE_CUBE_MAP,A);for(let dt=0;dt<6;dt++)if(A.mipmaps.length>0)for(let gt=0;gt<A.mipmaps.length;gt++)se(et.__webglFramebuffer[dt][gt],O,A,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,gt);else se(et.__webglFramebuffer[dt],O,A,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0);I(A)?L(o.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),i.unbindTexture()}else if(It){for(let dt=0,gt=St.length;dt<gt;dt++){const Lt=St[dt],H=r.get(Lt);let mt=o.TEXTURE_2D;(O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(mt=O.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),i.bindTexture(mt,H.__webglTexture),Nt(mt,Lt),se(et.__webglFramebuffer,O,Lt,o.COLOR_ATTACHMENT0+dt,mt,0),I(Lt)&&L(mt)}i.unbindTexture()}else{let dt=o.TEXTURE_2D;if((O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(dt=O.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),i.bindTexture(dt,Rt.__webglTexture),Nt(dt,A),A.mipmaps.length>0)for(let gt=0;gt<A.mipmaps.length;gt++)se(et.__webglFramebuffer[gt],O,A,o.COLOR_ATTACHMENT0,dt,gt);else se(et.__webglFramebuffer,O,A,o.COLOR_ATTACHMENT0,dt,0);I(A)?L(dt):A.mipmaps.length>0&&o.texParameteri(dt,o.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),i.unbindTexture()}O.depthBuffer&&kt(O)}function W(O){const A=O.textures;for(let et=0,Rt=A.length;et<Rt;et++){const St=A[et];if(I(St)&&St.mipmapsAutoUpdate===!0){const Ut=F(O),It=r.get(St).__webglTexture;i.bindTexture(Ut,It),L(Ut),i.unbindTexture()}}}const dn=[];function Ee(O){if(O.samples>0){if(Bt(O)===!1){const A=O.textures,et=O.width,Rt=O.height;let St=o.COLOR_BUFFER_BIT;const Ut=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,It=r.get(O),dt=A.length>1;if(dt)for(let Lt=0;Lt<A.length;Lt++)i.bindFramebuffer(o.FRAMEBUFFER,It.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+Lt,o.RENDERBUFFER,null),i.bindFramebuffer(o.FRAMEBUFFER,It.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+Lt,o.TEXTURE_2D,null,0);i.bindFramebuffer(o.READ_FRAMEBUFFER,It.__webglMultisampledFramebuffer),O.texture.mipmaps.length>0?i.bindFramebuffer(o.DRAW_FRAMEBUFFER,It.__webglFramebuffer[0]):i.bindFramebuffer(o.DRAW_FRAMEBUFFER,It.__webglFramebuffer);for(let Lt=0;Lt<A.length;Lt++){if(O.resolveDepthBuffer&&(O.depthBuffer&&(St|=o.DEPTH_BUFFER_BIT),O.stencilBuffer&&O.resolveStencilBuffer&&(St|=o.STENCIL_BUFFER_BIT)),dt){o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,It.__webglColorRenderbuffer[Lt]);const H=r.get(A[Lt]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,H,0)}o.blitFramebuffer(0,0,et,Rt,0,0,et,Rt,St,o.NEAREST),m===!0&&(dn.length=0,dn.push(o.COLOR_ATTACHMENT0+Lt),O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&dn.push(Ut),o.invalidateFramebuffer(o.READ_FRAMEBUFFER,dn))}if(i.bindFramebuffer(o.READ_FRAMEBUFFER,null),i.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),dt)for(let Lt=0;Lt<A.length;Lt++){i.bindFramebuffer(o.FRAMEBUFFER,It.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+Lt,o.RENDERBUFFER,It.__webglColorRenderbuffer[Lt]);const H=r.get(A[Lt]).__webglTexture;i.bindFramebuffer(o.FRAMEBUFFER,It.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+Lt,o.TEXTURE_2D,H,0)}i.bindFramebuffer(o.DRAW_FRAMEBUFFER,It.__webglMultisampledFramebuffer)}else if(O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&m){const A=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[A])}}}function je(O){return Math.min(u.maxSamples,O.samples)}function Bt(O){const A=r.get(O);return O.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Ze(O){const A=h.render.frame;S.get(O)!==A&&(S.set(O,A),O.update())}function ne(O,A){const et=O.colorSpace,Rt=O.format,St=O.type;return O.isCompressedTexture===!0||O.isVideoTexture===!0||et!==bc&&et!==gs&&(we.getTransfer(et)===Ye?(Rt!==ra||St!==wi)&&fe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Fe("WebGLTextures: Unsupported texture color space:",et)),A}function le(O){return typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement?(p.width=O.naturalWidth||O.width,p.height=O.naturalHeight||O.height):typeof VideoFrame<"u"&&O instanceof VideoFrame?(p.width=O.displayWidth,p.height=O.displayHeight):(p.width=O.width,p.height=O.height),p}this.allocateTextureUnit=ee,this.resetTextureUnits=ft,this.getTextureUnits=Mt,this.setTextureUnits=qt,this.setTexture2D=Q,this.setTexture2DArray=xt,this.setTexture3D=Et,this.setTextureCube=Tt,this.rebindTextures=ie,this.setupRenderTarget=He,this.updateRenderTargetMipmap=W,this.updateMultisampleRenderTarget=Ee,this.setupDepthRenderbuffer=kt,this.setupFrameBufferTexture=se,this.useMultisampledRTT=Bt,this.dispose=at}function OC(o,e){function i(r,u=gs){let f;const h=we.getTransfer(u);if(r===wi)return o.UNSIGNED_BYTE;if(r===Bp)return o.UNSIGNED_SHORT_4_4_4_4;if(r===Fp)return o.UNSIGNED_SHORT_5_5_5_1;if(r===Lx)return o.UNSIGNED_INT_5_9_9_9_REV;if(r===Ox)return o.UNSIGNED_INT_10F_11F_11F_REV;if(r===Dx)return o.BYTE;if(r===Ux)return o.SHORT;if(r===xl)return o.UNSIGNED_SHORT;if(r===zp)return o.INT;if(r===la)return o.UNSIGNED_INT;if(r===sa)return o.FLOAT;if(r===ua)return o.HALF_FLOAT;if(r===Px)return o.ALPHA;if(r===Ix)return o.RGB;if(r===ra)return o.RGBA;if(r===xs)return o.DEPTH_COMPONENT;if(r===vs)return o.DEPTH_STENCIL;if(r===zx)return o.RED;if(r===Hp)return o.RED_INTEGER;if(r===Ks)return o.RG;if(r===Gp)return o.RG_INTEGER;if(r===Vp)return o.RGBA_INTEGER;if(r===gc||r===_c||r===vc||r===xc)if(h===Ye)if(f=e.get("WEBGL_compressed_texture_s3tc_srgb"),f!==null){if(r===gc)return f.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===_c)return f.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===vc)return f.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===xc)return f.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(f=e.get("WEBGL_compressed_texture_s3tc"),f!==null){if(r===gc)return f.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===_c)return f.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===vc)return f.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===xc)return f.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===ep||r===np||r===ip||r===ap)if(f=e.get("WEBGL_compressed_texture_pvrtc"),f!==null){if(r===ep)return f.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===np)return f.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===ip)return f.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===ap)return f.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===sp||r===rp||r===op||r===lp||r===up||r===Ec||r===cp)if(f=e.get("WEBGL_compressed_texture_etc"),f!==null){if(r===sp||r===rp)return h===Ye?f.COMPRESSED_SRGB8_ETC2:f.COMPRESSED_RGB8_ETC2;if(r===op)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:f.COMPRESSED_RGBA8_ETC2_EAC;if(r===lp)return f.COMPRESSED_R11_EAC;if(r===up)return f.COMPRESSED_SIGNED_R11_EAC;if(r===Ec)return f.COMPRESSED_RG11_EAC;if(r===cp)return f.COMPRESSED_SIGNED_RG11_EAC}else return null;if(r===fp||r===hp||r===dp||r===pp||r===mp||r===gp||r===_p||r===vp||r===xp||r===Sp||r===Mp||r===yp||r===Ep||r===Tp)if(f=e.get("WEBGL_compressed_texture_astc"),f!==null){if(r===fp)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:f.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===hp)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:f.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===dp)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:f.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===pp)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:f.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===mp)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:f.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===gp)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:f.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===_p)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:f.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===vp)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:f.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===xp)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:f.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===Sp)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:f.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===Mp)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:f.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===yp)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:f.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===Ep)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:f.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Tp)return h===Ye?f.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:f.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===bp||r===Ap||r===Rp)if(f=e.get("EXT_texture_compression_bptc"),f!==null){if(r===bp)return h===Ye?f.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:f.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===Ap)return f.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===Rp)return f.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===Cp||r===Np||r===Tc||r===wp)if(f=e.get("EXT_texture_compression_rgtc"),f!==null){if(r===Cp)return f.COMPRESSED_RED_RGTC1_EXT;if(r===Np)return f.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Tc)return f.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===wp)return f.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===lo?o.UNSIGNED_INT_24_8:o[r]!==void 0?o[r]:null}return{convert:i}}const PC=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,IC=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class zC{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,i){if(this.texture===null){const r=new Zx(e.texture);(e.depthNear!==i.depthNear||e.depthFar!==i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){const i=e.cameras[0].viewport,r=new Ms({vertexShader:PC,fragmentShader:IC,uniforms:{depthColor:{value:this.texture},depthWidth:{value:i.z},depthHeight:{value:i.w}}});this.mesh=new Ss(new El(20,20),r)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class BC extends Js{constructor(e,i){super();const r=this;let u=null,f=1,h=null,d="local-floor",m=1,p=null,S=null,_=null,v=null,M=null,b=null;const N=typeof XRWebGLBinding<"u",x=new zC,y={},U=i.getContextAttributes();let I=null,L=null;const F=[],z=[],T=new Pe;let D=null,J=null;const B=new ia;B.viewport=new hn;const q=new ia;q.viewport=new hn;const tt=[B,q],ht=new KT;let k=null,at=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(w){let Q=F[w];return Q===void 0&&(Q=new Td,F[w]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(w){let Q=F[w];return Q===void 0&&(Q=new Td,F[w]=Q),Q.getGripSpace()},this.getHand=function(w){let Q=F[w];return Q===void 0&&(Q=new Td,F[w]=Q),Q.getHandSpace()};function Y(w){const Q=z.indexOf(w.inputSource);if(Q===-1)return;const xt=F[Q];xt!==void 0&&(xt.update(w.inputSource,w.frame,p||h),xt.dispatchEvent({type:w.type,data:w.inputSource}))}function X(){u.removeEventListener("select",Y),u.removeEventListener("selectstart",Y),u.removeEventListener("selectend",Y),u.removeEventListener("squeeze",Y),u.removeEventListener("squeezestart",Y),u.removeEventListener("squeezeend",Y),u.removeEventListener("end",X),u.removeEventListener("inputsourceschange",ut);for(let w=0;w<F.length;w++){const Q=z[w];Q!==null&&(z[w]=null,F[w].disconnect(Q))}k=null,at=null,x.reset();for(const w in y)delete y[w];if(e.setRenderTarget(I),M=null,v=null,_=null,u=null,L=null,ee.stop(),r.isPresenting=!1,e.setPixelRatio(D),e.setSize(T.width,T.height,!1),J!==null){const w=J.camera;w.fov=J.fov,w.zoom=J.zoom,w.updateProjectionMatrix(),J=null}r.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(w){f=w,r.isPresenting===!0&&fe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(w){d=w,r.isPresenting===!0&&fe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return p||h},this.setReferenceSpace=function(w){p=w},this.getBaseLayer=function(){return v!==null?v:M},this.getBinding=function(){return _===null&&N&&(_=new XRWebGLBinding(u,i)),_},this.getFrame=function(){return b},this.getSession=function(){return u},this.setSession=async function(w){if(u=w,u!==null){if(I=e.getRenderTarget(),u.addEventListener("select",Y),u.addEventListener("selectstart",Y),u.addEventListener("selectend",Y),u.addEventListener("squeeze",Y),u.addEventListener("squeezestart",Y),u.addEventListener("squeezeend",Y),u.addEventListener("end",X),u.addEventListener("inputsourceschange",ut),U.xrCompatible!==!0&&await i.makeXRCompatible(),D=e.getPixelRatio(),e.getSize(T),N&&"createProjectionLayer"in XRWebGLBinding.prototype){let xt=null,Et=null,Tt=null;U.depth&&(Tt=U.stencil?i.DEPTH24_STENCIL8:i.DEPTH_COMPONENT24,xt=U.stencil?vs:xs,Et=U.stencil?lo:la);const Gt={colorFormat:i.RGBA8,depthFormat:Tt,scaleFactor:f};_=this.getBinding(),v=_.createProjectionLayer(Gt),u.updateRenderState({layers:[v]}),e.setPixelRatio(1),e.setSize(v.textureWidth,v.textureHeight,!1),L=new oa(v.textureWidth,v.textureHeight,{format:ra,type:wi,depthTexture:new uo(v.textureWidth,v.textureHeight,Et,void 0,void 0,void 0,void 0,void 0,void 0,xt),stencilBuffer:U.stencil,colorSpace:e.outputColorSpace,samples:U.antialias?4:0,resolveDepthBuffer:v.ignoreDepthValues===!1,resolveStencilBuffer:v.ignoreDepthValues===!1,storeMultisampledDepthBuffer:v.ignoreDepthValues===!1,storeMultisampledStencilBuffer:v.ignoreDepthValues===!1})}else{const xt={antialias:U.antialias,alpha:!0,depth:U.depth,stencil:U.stencil,framebufferScaleFactor:f};M=new XRWebGLLayer(u,i,xt),u.updateRenderState({baseLayer:M}),e.setPixelRatio(1),e.setSize(M.framebufferWidth,M.framebufferHeight,!1),L=new oa(M.framebufferWidth,M.framebufferHeight,{format:ra,type:wi,colorSpace:e.outputColorSpace,stencilBuffer:U.stencil,resolveDepthBuffer:M.ignoreDepthValues===!1,resolveStencilBuffer:M.ignoreDepthValues===!1,storeMultisampledDepthBuffer:M.ignoreDepthValues===!1,storeMultisampledStencilBuffer:M.ignoreDepthValues===!1})}L.isXRRenderTarget=!0,this.setFoveation(m),p=null,h=await u.requestReferenceSpace(d),ee.setContext(u),ee.start(),r.isPresenting=!0,r.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(u!==null)return u.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function ut(w){for(let Q=0;Q<w.removed.length;Q++){const xt=w.removed[Q],Et=z.indexOf(xt);Et>=0&&(z[Et]=null,F[Et].disconnect(xt))}for(let Q=0;Q<w.added.length;Q++){const xt=w.added[Q];let Et=z.indexOf(xt);if(Et===-1){for(let Gt=0;Gt<F.length;Gt++)if(Gt>=z.length){z.push(xt),Et=Gt;break}else if(z[Gt]===null){z[Gt]=xt,Et=Gt;break}if(Et===-1)break}const Tt=F[Et];Tt&&Tt.connect(xt)}}function it(w,Q){Q===null?w.matrixWorld.copy(w.matrix):w.matrixWorld.multiplyMatrices(Q.matrixWorld,w.matrix),w.matrixWorldInverse.copy(w.matrixWorld).invert()}this.updateCamera=function(w){if(u===null)return;let Q=w.near,xt=w.far;x.texture!==null&&(x.depthNear>0&&(Q=x.depthNear),x.depthFar>0&&(xt=x.depthFar)),ht.near=q.near=B.near=Q,ht.far=q.far=B.far=xt,(k!==ht.near||at!==ht.far)&&(u.updateRenderState({depthNear:ht.near,depthFar:ht.far}),k=ht.near,at=ht.far),ht.layers.mask=w.layers.mask|6,B.layers.mask=ht.layers.mask&-5,q.layers.mask=ht.layers.mask&-3;const Et=w.parent,Tt=ht.cameras;it(ht,Et);for(let Gt=0;Gt<Tt.length;Gt++)it(Tt[Gt],Et);ht.projectionMatrix.copy(B.projectionMatrix),ht.projectionMatrixInverse.copy(B.projectionMatrixInverse),J===null&&w.isPerspectiveCamera&&(J={camera:w,fov:w.fov,zoom:w.zoom}),ft(w,ht,Et)};function ft(w,Q,xt){xt===null?w.matrix.copy(Q.matrixWorld):(w.matrix.copy(xt.matrixWorld),w.matrix.invert(),w.matrix.multiply(Q.matrixWorld)),w.matrix.decompose(w.position,w.quaternion,w.scale),w.updateMatrixWorld(!0),w.projectionMatrix.copy(Q.projectionMatrix),w.projectionMatrixInverse.copy(Q.projectionMatrixInverse),w.isPerspectiveCamera&&(w.fov=Dp*2*Math.atan(1/w.projectionMatrix.elements[5]),w.zoom=1)}this.getCamera=function(){return ht},this.getFoveation=function(){if(!(v===null&&M===null))return m},this.setFoveation=function(w){m=w,v!==null&&(v.fixedFoveation=w),M!==null&&M.fixedFoveation!==void 0&&(M.fixedFoveation=w)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(ht)},this.getCameraTexture=function(w){return y[w]};let Mt=null;function qt(w,Q){if(S=Q.getViewerPose(p||h),b=Q,S!==null){const xt=S.views;M!==null&&(e.setRenderTargetFramebuffer(L,M.framebuffer),e.setRenderTarget(L));let Et=!1;xt.length!==ht.cameras.length&&(ht.cameras.length=0,Et=!0);for(let yt=0;yt<xt.length;yt++){const Nt=xt[yt];let xe=null;if(M!==null)xe=M.getViewport(Nt);else{const Je=_.getViewSubImage(v,Nt);xe=Je.viewport,yt===0&&(e.setRenderTargetTextures(L,Je.colorTexture,Je.depthStencilTexture),e.setRenderTarget(L))}let ge=tt[yt];ge===void 0&&(ge=new ia,ge.layers.enable(yt),ge.viewport=new hn,tt[yt]=ge),ge.matrix.fromArray(Nt.transform.matrix),ge.matrix.decompose(ge.position,ge.quaternion,ge.scale),ge.projectionMatrix.fromArray(Nt.projectionMatrix),ge.projectionMatrixInverse.copy(ge.projectionMatrix).invert(),ge.viewport.set(xe.x,xe.y,xe.width,xe.height),yt===0&&(ht.matrix.copy(ge.matrix),ht.matrix.decompose(ht.position,ht.quaternion,ht.scale)),Et===!0&&ht.cameras.push(ge)}const Tt=u.enabledFeatures;if(Tt&&Tt.includes("depth-sensing")&&u.depthUsage=="gpu-optimized"&&N){_=r.getBinding();const yt=_.getDepthInformation(xt[0]);yt&&yt.isValid&&yt.texture&&x.init(yt,u.renderState)}if(Tt&&Tt.includes("camera-access")&&N){e.state.unbindTexture(),_=r.getBinding();for(let yt=0;yt<xt.length;yt++){const Nt=xt[yt].camera;if(Nt){let xe=y[Nt];xe||(xe=new Zx,y[Nt]=xe);const ge=_.getCameraImage(Nt);xe.sourceTexture=ge}}}}for(let xt=0;xt<F.length;xt++){const Et=z[xt],Tt=F[xt];Et!==null&&Tt!==void 0&&Tt.update(Et,Q,p||h)}Mt&&Mt(w,Q),Q.detectedPlanes&&r.dispatchEvent({type:"planesdetected",data:Q}),b=null}const ee=new $x;ee.setAnimationLoop(qt),this.setAnimationLoop=function(w){Mt=w},this.dispose=function(){}}}const FC=new vn,uS=new he;uS.set(-1,0,0,0,1,0,0,0,1);function HC(o,e){function i(x,y){x.matrixAutoUpdate===!0&&x.updateMatrix(),y.value.copy(x.matrix)}function r(x,y){y.color.getRGB(x.fogColor.value,Kx(o)),y.isFog?(x.fogNear.value=y.near,x.fogFar.value=y.far):y.isFogExp2&&(x.fogDensity.value=y.density)}function u(x,y,U,I,L){y.isNodeMaterial?y.uniformsNeedUpdate=!1:y.isMeshBasicMaterial?f(x,y):y.isMeshLambertMaterial?(f(x,y),y.envMap&&(x.envMapIntensity.value=y.envMapIntensity)):y.isMeshToonMaterial?(f(x,y),_(x,y)):y.isMeshPhongMaterial?(f(x,y),S(x,y),y.envMap&&(x.envMapIntensity.value=y.envMapIntensity)):y.isMeshStandardMaterial?(f(x,y),v(x,y),y.isMeshPhysicalMaterial&&M(x,y,L)):y.isMeshMatcapMaterial?(f(x,y),b(x,y)):y.isMeshDepthMaterial?f(x,y):y.isMeshDistanceMaterial?(f(x,y),N(x,y)):y.isMeshNormalMaterial?f(x,y):y.isLineBasicMaterial?(h(x,y),y.isLineDashedMaterial&&d(x,y)):y.isPointsMaterial?m(x,y,U,I):y.isSpriteMaterial?p(x,y):y.isShadowMaterial?(x.color.value.copy(y.color),x.opacity.value=y.opacity):y.isShaderMaterial&&(y.uniformsNeedUpdate=!1)}function f(x,y){x.opacity.value=y.opacity,y.color&&x.diffuse.value.copy(y.color),y.emissive&&x.emissive.value.copy(y.emissive).multiplyScalar(y.emissiveIntensity),y.map&&(x.map.value=y.map,i(y.map,x.mapTransform)),y.alphaMap&&(x.alphaMap.value=y.alphaMap,i(y.alphaMap,x.alphaMapTransform)),y.bumpMap&&(x.bumpMap.value=y.bumpMap,i(y.bumpMap,x.bumpMapTransform),x.bumpScale.value=y.bumpScale,y.side===ai&&(x.bumpScale.value*=-1)),y.normalMap&&(x.normalMap.value=y.normalMap,i(y.normalMap,x.normalMapTransform),x.normalScale.value.copy(y.normalScale),y.side===ai&&x.normalScale.value.negate()),y.displacementMap&&(x.displacementMap.value=y.displacementMap,i(y.displacementMap,x.displacementMapTransform),x.displacementScale.value=y.displacementScale,x.displacementBias.value=y.displacementBias),y.emissiveMap&&(x.emissiveMap.value=y.emissiveMap,i(y.emissiveMap,x.emissiveMapTransform)),y.specularMap&&(x.specularMap.value=y.specularMap,i(y.specularMap,x.specularMapTransform)),y.alphaTest>0&&(x.alphaTest.value=y.alphaTest);const U=e.get(y),I=U.envMap,L=U.envMapRotation;I&&(x.envMap.value=I,x.envMapRotation.value.setFromMatrix4(FC.makeRotationFromEuler(L)).transpose(),I.isCubeTexture&&I.isRenderTargetTexture===!1&&x.envMapRotation.value.premultiply(uS),x.reflectivity.value=y.reflectivity,x.ior.value=y.ior,x.refractionRatio.value=y.refractionRatio),y.lightMap&&(x.lightMap.value=y.lightMap,x.lightMapIntensity.value=y.lightMapIntensity,i(y.lightMap,x.lightMapTransform)),y.aoMap&&(x.aoMap.value=y.aoMap,x.aoMapIntensity.value=y.aoMapIntensity,i(y.aoMap,x.aoMapTransform))}function h(x,y){x.diffuse.value.copy(y.color),x.opacity.value=y.opacity,y.map&&(x.map.value=y.map,i(y.map,x.mapTransform))}function d(x,y){x.dashSize.value=y.dashSize,x.totalSize.value=y.dashSize+y.gapSize,x.scale.value=y.scale}function m(x,y,U,I){x.diffuse.value.copy(y.color),x.opacity.value=y.opacity,x.size.value=y.size*U,x.scale.value=I*.5,y.map&&(x.map.value=y.map,i(y.map,x.uvTransform)),y.alphaMap&&(x.alphaMap.value=y.alphaMap,i(y.alphaMap,x.alphaMapTransform)),y.alphaTest>0&&(x.alphaTest.value=y.alphaTest)}function p(x,y){x.diffuse.value.copy(y.color),x.opacity.value=y.opacity,x.rotation.value=y.rotation,y.map&&(x.map.value=y.map,i(y.map,x.mapTransform)),y.alphaMap&&(x.alphaMap.value=y.alphaMap,i(y.alphaMap,x.alphaMapTransform)),y.alphaTest>0&&(x.alphaTest.value=y.alphaTest)}function S(x,y){x.specular.value.copy(y.specular),x.shininess.value=Math.max(y.shininess,1e-4)}function _(x,y){y.gradientMap&&(x.gradientMap.value=y.gradientMap)}function v(x,y){x.metalness.value=y.metalness,y.metalnessMap&&(x.metalnessMap.value=y.metalnessMap,i(y.metalnessMap,x.metalnessMapTransform)),x.roughness.value=y.roughness,y.roughnessMap&&(x.roughnessMap.value=y.roughnessMap,i(y.roughnessMap,x.roughnessMapTransform)),y.envMap&&(x.envMapIntensity.value=y.envMapIntensity)}function M(x,y,U){x.ior.value=y.ior,y.diffuseRoughness>0&&(x.diffuseRoughness.value=y.diffuseRoughness,y.diffuseRoughnessMap&&(x.diffuseRoughnessMap.value=y.diffuseRoughnessMap,i(y.diffuseRoughnessMap,x.diffuseRoughnessMapTransform))),y.sheen>0&&(x.sheenColor.value.copy(y.sheenColor).multiplyScalar(y.sheen),x.sheenRoughness.value=y.sheenRoughness,y.sheenColorMap&&(x.sheenColorMap.value=y.sheenColorMap,i(y.sheenColorMap,x.sheenColorMapTransform)),y.sheenRoughnessMap&&(x.sheenRoughnessMap.value=y.sheenRoughnessMap,i(y.sheenRoughnessMap,x.sheenRoughnessMapTransform))),y.clearcoat>0&&(x.clearcoat.value=y.clearcoat,x.clearcoatRoughness.value=y.clearcoatRoughness,y.clearcoatMap&&(x.clearcoatMap.value=y.clearcoatMap,i(y.clearcoatMap,x.clearcoatMapTransform)),y.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=y.clearcoatRoughnessMap,i(y.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),y.clearcoatNormalMap&&(x.clearcoatNormalMap.value=y.clearcoatNormalMap,i(y.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(y.clearcoatNormalScale),y.side===ai&&x.clearcoatNormalScale.value.negate())),y.dispersion>0&&(x.dispersion.value=y.dispersion),y.retroreflectivity>0&&(x.retroreflectivity.value=y.retroreflectivity),y.iridescence>0&&(x.iridescence.value=y.iridescence,x.iridescenceIOR.value=y.iridescenceIOR,x.iridescenceThicknessMinimum.value=y.iridescenceThicknessMinimum,x.iridescenceThicknessMaximum.value=y.iridescenceThicknessMaximum,y.iridescenceMap&&(x.iridescenceMap.value=y.iridescenceMap,i(y.iridescenceMap,x.iridescenceMapTransform)),y.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=y.iridescenceThicknessMap,i(y.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),y.transmission>0&&(x.transmission.value=y.transmission,x.transmissionSamplerMap.value=U.texture,x.transmissionSamplerSize.value.set(U.width,U.height),y.transmissionMap&&(x.transmissionMap.value=y.transmissionMap,i(y.transmissionMap,x.transmissionMapTransform)),x.thickness.value=y.thickness,y.thicknessMap&&(x.thicknessMap.value=y.thicknessMap,i(y.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=y.attenuationDistance,x.attenuationColor.value.copy(y.attenuationColor)),y.anisotropy>0&&(x.anisotropyVector.value.set(y.anisotropy*Math.cos(y.anisotropyRotation),y.anisotropy*Math.sin(y.anisotropyRotation)),y.anisotropyMap&&(x.anisotropyMap.value=y.anisotropyMap,i(y.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=y.specularIntensity,x.specularColor.value.copy(y.specularColor),y.specularColorMap&&(x.specularColorMap.value=y.specularColorMap,i(y.specularColorMap,x.specularColorMapTransform)),y.specularIntensityMap&&(x.specularIntensityMap.value=y.specularIntensityMap,i(y.specularIntensityMap,x.specularIntensityMapTransform))}function b(x,y){y.matcap&&(x.matcap.value=y.matcap)}function N(x,y){const U=e.get(y).light;x.referencePosition.value.setFromMatrixPosition(U.matrixWorld),x.nearDistance.value=U.shadow.camera.near,x.farDistance.value=U.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:u}}function GC(o,e,i,r){let u={},f={};function h(U,I){const L=I.program;r.uniformBlockBinding(U,L,u[U.id])}function d(U,I){let L=u[U.id];L===void 0&&(b(U),L=m(U),u[U.id]=L,U.addEventListener("dispose",x));const F=I.program;r.updateUBOMapping(U,F);const z=e.render.frame;f[U.id]!==z&&(p(U),f[U.id]=z)}function m(U){const I=o.createBuffer(),L=U.__size,F=U.usage;return o.bindBuffer(o.UNIFORM_BUFFER,I),o.bufferData(o.UNIFORM_BUFFER,L,F),o.bindBuffer(o.UNIFORM_BUFFER,null),I}function p(U){const I=u[U.id],L=U.uniforms,F=U.__cache;o.bindBuffer(o.UNIFORM_BUFFER,I);for(let z=0,T=L.length;z<T;z++){const D=L[z];if(Array.isArray(D))for(let J=0,B=D.length;J<B;J++)S(D[J],z,J,F);else S(D,z,0,F)}o.bindBuffer(o.UNIFORM_BUFFER,null)}function S(U,I,L,F){if(v(U,I,L,F)===!0){const z=U.__offset,T=U.value;if(Array.isArray(T)){let D=0;for(let J=0;J<T.length;J++){const B=T[J],q=N(B,!0);_(B,U.__data,D),D+=q.storage/Float32Array.BYTES_PER_ELEMENT}}else _(T,U.__data,0);o.bufferSubData(o.UNIFORM_BUFFER,z,U.__data)}}function _(U,I,L){typeof U=="number"||typeof U=="boolean"?I[L]=U:U.isMatrix3?(I[L]=U.elements[0],I[L+1]=U.elements[1],I[L+2]=U.elements[2],I[L+3]=0,I[L+4]=U.elements[3],I[L+5]=U.elements[4],I[L+6]=U.elements[5],I[L+7]=0,I[L+8]=U.elements[6],I[L+9]=U.elements[7],I[L+10]=U.elements[8],I[L+11]=0):ArrayBuffer.isView(U)?I.set(U.subarray(0,I.length-L),L):U.toArray(I,L)}function v(U,I,L,F){const z=U.value,T=I+"_"+L;if(Array.isArray(z)){F[T]===void 0&&(F[T]=[]);const D=F[T];let J=!1;for(let B=0;B<z.length;B++)M(z[B],D,B)===!0&&(J=!0);return J}return M(z,F,T)}function M(U,I,L){if(I[L]===void 0)return typeof U=="number"||typeof U=="boolean"?I[L]=U:ArrayBuffer.isView(U)?I[L]=U.slice():I[L]=U.clone(),!0;{const F=I[L];if(typeof U=="number"||typeof U=="boolean"){if(F!==U)return I[L]=U,!0}else{if(ArrayBuffer.isView(U))return!0;if(F.equals(U)===!1)return F.copy(U),!0}}return!1}function b(U){const I=U.uniforms;let L=0;const F=16;for(let T=0,D=I.length;T<D;T++){const J=Array.isArray(I[T])?I[T]:[I[T]];for(let B=0,q=J.length;B<q;B++){const tt=J[B],ht=Array.isArray(tt.value)?tt.value:[tt.value],k=Array.isArray(I[T])||Array.isArray(tt.value);let at=L;for(let X=0,ut=ht.length;X<ut;X++){const it=ht[X],ft=N(it,k),Mt=L%F,qt=Mt%ft.boundary,ee=Mt+qt;L+=qt,ee!==0&&F-ee<ft.storage&&(L+=F-ee),X===0&&(at=L),L+=ft.storage}const Y=tt.type==="int"?Int32Array:tt.type==="uint"?Uint32Array:Float32Array;tt.__data=new Y((L-at)/Float32Array.BYTES_PER_ELEMENT),tt.__offset=at}}const z=L%F;return z>0&&(L+=F-z),U.__size=L,U.__cache={},this}function N(U,I){const L={boundary:0,storage:0};return typeof U=="number"||typeof U=="boolean"?(L.boundary=4,L.storage=4):U.isVector2?(L.boundary=8,L.storage=8):U.isVector3||U.isColor?(L.boundary=16,L.storage=12):U.isVector4?(L.boundary=16,L.storage=16):U.isMatrix3?(L.boundary=16,L.storage=48):U.isMatrix4?(L.boundary=16,L.storage=64):U.isTexture?fe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(U)?(L.boundary=16,L.storage=U.byteLength):fe("WebGLRenderer: Unsupported uniform value type.",U),I===!0&&(L.boundary=16,L.storage=Math.ceil(L.storage/16)*16),L}function x(U){const I=U.target;I.removeEventListener("dispose",x),o.deleteBuffer(u[I.id]),delete u[I.id],delete f[I.id]}function y(){for(const U in u)o.deleteBuffer(u[U]);u={},f={}}return{bind:h,update:d,dispose:y}}const VC=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let na=null;function kC(){return na===null&&(na=new GT(VC,16,16,Ks,ua),na.name="DFG_LUT",na.minFilter=ii,na.magFilter=ii,na.wrapS=Da,na.wrapT=Da,na.generateMipmaps=!1,na.needsUpdate=!0),na}class XC{constructor(e={}){const{canvas:i=fT(),context:r=null,depth:u=!0,stencil:f=!1,alpha:h=!1,antialias:d=!1,premultipliedAlpha:m=!0,preserveDrawingBuffer:p=!1,powerPreference:S="default",failIfMajorPerformanceCaveat:_=!1,reversedDepthBuffer:v=!1,outputBufferType:M=wi}=e;this.isWebGLRenderer=!0;let b;if(r!==null){if(typeof WebGLRenderingContext<"u"&&r instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");b=r.getContextAttributes().alpha}else b=h;const N=M,x=new Set([Vp,Gp,Hp]),y=new Set([wi,la,xl,lo,Bp,Fp]),U=new Uint32Array(4),I=new Int32Array(4),L={textures:[],min:[],max:[],resolution:[]};let F=null,z=null;const T=[],D=[];let J=null;this.domElement=i,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ua,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const B=this;let q=!1,tt=null,ht=null,k=null,at=null;this._outputColorSpace=Ni;let Y=0,X=0,ut=null,it=-1,ft=null;const Mt=new hn,qt=new hn;let ee=null;const w=new Ve(0);let Q=0,xt=i.width,Et=i.height,Tt=1,Gt=null,$t=null;const yt=new hn(0,0,xt,Et),Nt=new hn(0,0,xt,Et);let xe=!1;const ge=new Nc,Je=new Wp;let Oe=!1,Ce=!1;const se=new vn,rn=new ct,$e=new hn,kt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ie=!1;function He(){return ut===null?Tt:1}let W=r;function dn(C,G){return i.getContext(C,G)}let Ee,je,Bt,Ze,ne,le,O,A,et,Rt,St,Ut,It,dt,gt,Lt,H,mt,pt,Ot,Ct,Pt,Jt;try{const C={alpha:!0,depth:u,stencil:f,antialias:d,premultipliedAlpha:m,preserveDrawingBuffer:p,powerPreference:S,failIfMajorPerformanceCaveat:_};if("setAttribute"in i&&i.setAttribute("data-engine",`three.js r${Ip}`),i.addEventListener("webglcontextlost",Yt,!1),i.addEventListener("webglcontextrestored",de,!1),i.addEventListener("webglcontextcreationerror",Vt,!1),W===null){const G="webgl2";if(W=dn(G,C),W===null)throw dn(G)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ae()}catch(C){throw i.removeEventListener("webglcontextlost",Yt,!1),i.removeEventListener("webglcontextrestored",de,!1),i.removeEventListener("webglcontextcreationerror",Vt,!1),Fe("WebGLRenderer: "+C.message),C}function ae(){Ee=new Y1(W),Ee.init(),Ct=new OC(W,Ee),je=new I1(W,Ee,e,Ct),Bt=new UC(W,Ee),je.reversedDepthBuffer&&v&&Bt.buffers.depth.setReversed(!0),ht=W.createFramebuffer(),k=W.createFramebuffer(),at=W.createFramebuffer(),Ze=new K1(W),ne=new vC,le=new LC(W,Ee,Bt,ne,je,Ct,Ze),O=new W1(B),A=new JT(W),Pt=new O1(W,A),et=new j1(W,A,Ze,Pt),Rt=new J1(W,et,A,Pt,Ze),mt=new Q1(W,je,le),gt=new z1(ne),St=new _C(B,O,Ee,je,Pt,gt),Ut=new HC(B,ne),It=new SC,dt=new AC(Ee),H=new L1(B,O,Bt,Rt,b,m),Lt=new DC(B,Rt,je),Jt=new GC(W,Ze,je,Bt),pt=new P1(W,Ee,Ze),Ot=new Z1(W,Ee,Ze),Ze.programs=St.programs,B.capabilities=je,B.extensions=Ee,B.properties=ne,B.renderLists=It,B.shadowMap=Lt,B.state=Bt,B.info=Ze}N!==wi&&(J=new tR(N,i.width,i.height,d,u,f));const bt=new BC(B,W);this.xr=bt,this.getContext=function(){return W},this.getContextAttributes=function(){return W.getContextAttributes()},this.forceContextLoss=function(){const C=Ee.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){const C=Ee.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return Tt},this.setPixelRatio=function(C){C!==void 0&&(Tt=C,this.setSize(xt,Et,!1))},this.getSize=function(C){return C.set(xt,Et)},this.setSize=function(C,G,lt=!0){if(bt.isPresenting){fe("WebGLRenderer: Can't change size while VR device is presenting.");return}xt=C,Et=G,i.width=Math.floor(C*Tt),i.height=Math.floor(G*Tt),lt===!0&&(i.style.width=C+"px",i.style.height=G+"px"),J!==null&&J.setSize(i.width,i.height),this.setViewport(0,0,C,G)},this.getDrawingBufferSize=function(C){return C.set(xt*Tt,Et*Tt).floor()},this.setDrawingBufferSize=function(C,G,lt){xt=C,Et=G,Tt=lt,i.width=Math.floor(C*lt),i.height=Math.floor(G*lt),this.setViewport(0,0,C,G)},this.setEffects=function(C){if(N===wi){Fe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(C){for(let G=0;G<C.length;G++)if(C[G].isOutputPass===!0){fe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}J.setEffects(C||[])},this.getCurrentViewport=function(C){return C.copy(Mt)},this.getViewport=function(C){return C.copy(yt)},this.setViewport=function(C,G,lt,nt){C.isVector4?yt.set(C.x,C.y,C.z,C.w):yt.set(C,G,lt,nt),Bt.viewport(Mt.copy(yt).multiplyScalar(He()).round())},this.getScissor=function(C){return C.copy(Nt)},this.setScissor=function(C,G,lt,nt){C.isVector4?Nt.set(C.x,C.y,C.z,C.w):Nt.set(C,G,lt,nt),Bt.scissor(qt.copy(Nt).multiplyScalar(He()).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(C){Bt.setScissorTest(xe=C)},this.setOpaqueSort=function(C){Gt=C},this.setTransparentSort=function(C){$t=C},this.getClearColor=function(C){return C.copy(H.getClearColor())},this.setClearColor=function(){H.setClearColor(...arguments)},this.getClearAlpha=function(){return H.getClearAlpha()},this.setClearAlpha=function(){H.setClearAlpha(...arguments)},this.clear=function(C=!0,G=!0,lt=!0){let nt=0;if(C){let st=!1;if(ut!==null){const wt=ut.texture.format;st=x.has(wt)}if(st){const wt=ut.texture.type,Wt=y.has(wt),Dt=H.getClearColor(),Ft=H.getClearAlpha(),Zt=Dt.r,re=Dt.g,pe=Dt.b;Wt?(U[0]=Zt,U[1]=re,U[2]=pe,U[3]=Ft,W.clearBufferuiv(W.COLOR,0,U)):(I[0]=Zt,I[1]=re,I[2]=pe,I[3]=Ft,W.clearBufferiv(W.COLOR,0,I))}else nt|=W.COLOR_BUFFER_BIT}G&&(nt|=W.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),lt&&(nt|=W.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),nt!==0&&W.clear(nt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(C){C.setRenderer(this),tt=C},this.dispose=function(){i.removeEventListener("webglcontextlost",Yt,!1),i.removeEventListener("webglcontextrestored",de,!1),i.removeEventListener("webglcontextcreationerror",Vt,!1),H.dispose(),It.dispose(),dt.dispose(),le.dispose(),ne.dispose(),O.dispose(),Rt.dispose(),et.dispose(),Pt.dispose(),Jt.dispose(),St.dispose(),bt.dispose(),bt.removeEventListener("sessionstart",Pa),bt.removeEventListener("sessionend",po),ca.stop()};function Yt(C){C.preventDefault(),yv("WebGLRenderer: Context Lost."),q=!0}function de(){yv("WebGLRenderer: Context Restored."),q=!1;const C=Ze.autoReset,G=Lt.enabled,lt=Lt.autoUpdate,nt=Lt.needsUpdate,st=Lt.type;ae(),Ze.autoReset=C,Lt.enabled=G,Lt.autoUpdate=lt,Lt.needsUpdate=nt,Lt.type=st}function Vt(C){Fe("WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function Ie(C){const G=C.target;G.removeEventListener("dispose",Ie),on(G)}function on(C){si(C),ne.remove(C)}function si(C){const G=ne.get(C).programs;G!==void 0&&(G.forEach(function(lt){St.releaseProgram(lt)}),C.isShaderMaterial&&St.releaseShaderCache(C))}this.renderBufferDirect=function(C,G,lt,nt,st,wt){G===null&&(G=kt);const Wt=st.isMesh&&st.matrixWorld.determinantAffine()<0,Dt=bl(C,G,lt,nt,st);Bt.setMaterial(nt,Wt);let Ft=lt.index,Zt=1;if(nt.wireframe===!0){if(Ft=et.getWireframeAttribute(lt),Ft===void 0)return;Zt=2}const re=lt.drawRange,pe=lt.attributes.position;let zt=re.start*Zt,Me=(re.start+re.count)*Zt;wt!==null&&(zt=Math.max(zt,wt.start*Zt),Me=Math.min(Me,(wt.start+wt.count)*Zt)),Ft!==null?(zt=Math.max(zt,0),Me=Math.min(Me,Ft.count)):pe!=null&&(zt=Math.max(zt,0),Me=Math.min(Me,pe.count));const ln=Me-zt;if(ln<0||ln===1/0)return;Pt.setup(st,nt,Dt,lt,Ft);let ke,Ne=pt;if(Ft!==null&&(ke=A.get(Ft),Ne=Ot,Ne.setIndex(ke)),st.isMesh)nt.wireframe===!0?(Bt.setLineWidth(nt.wireframeLinewidth*He()),Ne.setMode(W.LINES)):Ne.setMode(W.TRIANGLES);else if(st.isLine){let un=nt.linewidth;un===void 0&&(un=1),Bt.setLineWidth(un*He()),st.isLineSegments?Ne.setMode(W.LINES):st.isLineLoop?Ne.setMode(W.LINE_LOOP):Ne.setMode(W.LINE_STRIP)}else st.isPoints?Ne.setMode(W.POINTS):st.isSprite&&Ne.setMode(W.TRIANGLES);if(st.isBatchedMesh)if(Ee.get("WEBGL_multi_draw"))Ne.renderMultiDraw(st._multiDrawStarts,st._multiDrawCounts,st._multiDrawCount);else{const un=st._multiDrawStarts,Kt=st._multiDrawCounts,Cn=st._multiDrawCount,Ue=Ft?A.get(Ft).bytesPerElement:1,fa=ne.get(nt).currentProgram.getUniforms();for(let ue=0;ue<Cn;ue++)fa.setValue(W,"_gl_DrawID",ue),Ne.render(un[ue]/Ue,Kt[ue])}else if(st.isInstancedMesh)Ne.renderInstances(zt,ln,st.count);else if(lt.isInstancedBufferGeometry){const un=lt._maxInstanceCount!==void 0?lt._maxInstanceCount:1/0,Kt=Math.min(lt.instanceCount,un);Ne.renderInstances(zt,ln,Kt)}else Ne.render(zt,ln)};function ys(C,G,lt,nt){tt!==null&&C.isNodeMaterial&&tt.setObject(nt,C),Oe===!0&&gt.setState(C,lt,!1),C.transparent===!0&&C.side===wa&&C.forceSinglePass===!1?(C.side=ai,C.needsUpdate=!0,za(C,G,nt),C.side=Zs,C.needsUpdate=!0,za(C,G,nt),C.side=wa):za(C,G,nt)}this.compile=function(C,G,lt=null){lt===null&&(lt=C),tt!==null&&tt.renderStart(C,G,lt),z=dt.get(lt),z.init(G),D.push(z),lt.traverseVisible(function(st){st.isLight&&st.layers.test(G.layers)&&(z.pushLight(st),st.castShadow&&z.pushShadow(st))}),C!==lt&&C.traverseVisible(function(st){st.isLight&&st.layers.test(G.layers)&&(z.pushLight(st),st.castShadow&&z.pushShadow(st))}),z.setupLights(),tt!==null&&tt.updateLights(z.state.lightsArray),Ce=this.localClippingEnabled,Oe=gt.init(this.clippingPlanes,Ce),Oe===!0&&gt.setGlobalState(this.clippingPlanes,G),tt!==null&&Lt.render(z.state.shadowsArray,lt,G);const nt=new Set;return C.traverse(function(st){if(!(st.isMesh||st.isPoints||st.isLine||st.isSprite))return;const wt=st.material;if(wt)if(Array.isArray(wt))for(let Wt=0;Wt<wt.length;Wt++){const Dt=wt[Wt];ys(Dt,lt,G,st),nt.add(Dt)}else ys(wt,lt,G,st),nt.add(wt)}),z=D.pop(),tt!==null&&tt.renderEnd(),nt},this.compileAsync=function(C,G,lt=null){const nt=this.compile(C,G,lt);return new Promise(st=>{function wt(){if(nt.forEach(function(Wt){const Ft=ne.get(Wt).currentProgram;(Ft===void 0||Ft.isReady())&&nt.delete(Wt)}),nt.size===0){st(C);return}setTimeout(wt,10)}Ee.get("KHR_parallel_shader_compile")!==null?wt():setTimeout(wt,10)})};let Di=null;function tr(C){Di&&Di(C)}function Pa(){ca.stop()}function po(){ca.start()}const ca=new $x;ca.setAnimationLoop(tr),typeof self<"u"&&ca.setContext(self),this.setAnimationLoop=function(C){Di=C,bt.setAnimationLoop(C),C===null?ca.stop():ca.start()},bt.addEventListener("sessionstart",Pa),bt.addEventListener("sessionend",po),this.render=function(C,G){if(G!==void 0&&G.isCamera!==!0){Fe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(q===!0)return;tt!==null&&tt.renderStart(C,G);const lt=bt.enabled===!0&&bt.isPresenting===!0,nt=J!==null&&(ut===null||lt)&&J.begin(B,ut);if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),bt.enabled===!0&&bt.isPresenting===!0&&(J===null||J.isCompositing()===!1)&&(bt.cameraAutoUpdate===!0&&bt.updateCamera(G),G=bt.getCamera()),C.isScene===!0&&C.onBeforeRender(B,C,G,ut),z=dt.get(C,D.length),z.init(G),z.state.textureUnits=le.getTextureUnits(),D.push(z),se.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),G.isArrayCamera?Je.setFromArrayCamera(G):ge.setFromProjectionMatrix(se,ki,G.reversedDepth),Ce=this.localClippingEnabled,Oe=gt.init(this.clippingPlanes,Ce),F=It.get(C,T.length),F.init(),T.push(F),this.info.render.frame++,bt.enabled===!0&&bt.isPresenting===!0){const Wt=B.xr.getDepthSensingMesh();Wt!==null&&er(Wt,G,-1/0,B.sortObjects)}er(C,G,0,B.sortObjects),F.finish(),tt!==null&&tt.updateLights(z.state.lightsArray),B.sortObjects===!0&&F.sort(Gt,$t),ie=bt.enabled===!1||bt.isPresenting===!1||bt.hasDepthSensing()===!1,ie&&H.addToRenderList(F,C),this.info.autoReset===!0&&this.info.reset(),Oe===!0&&gt.beginShadows();const st=z.state.shadowsArray;if(Lt.render(st,C,G),Oe===!0&&gt.endShadows(),(nt&&J.hasRenderPass())===!1){const Wt=F.opaque,Dt=F.transmissive;if(z.setupLights(),G.isArrayCamera){const Ft=G.cameras;if(Dt.length>0)for(let Zt=0,re=Ft.length;Zt<re;Zt++){const pe=Ft[Zt];Ia(Wt,Dt,C,pe)}ie&&H.render(C);for(let Zt=0,re=Ft.length;Zt<re;Zt++){const pe=Ft[Zt];nr(F,C,pe,pe.viewport)}}else Dt.length>0&&Ia(Wt,Dt,C,G),ie&&H.render(C),nr(F,C,G)}ut!==null&&X===0&&(le.updateMultisampleRenderTarget(ut),le.updateRenderTargetMipmap(ut)),nt&&J.end(B),C.isScene===!0&&C.onAfterRender(B,C,G),Pt.resetDefaultState(),it=-1,ft=null,D.pop(),D.length>0?(z=D[D.length-1],le.setTextureUnits(z.state.textureUnits),Oe===!0&&gt.setGlobalState(B.clippingPlanes,z.state.camera)):z=null,T.pop(),T.length>0?F=T[T.length-1]:F=null,tt!==null&&tt.renderEnd()};function er(C,G,lt,nt){if(C.visible===!1)return;if(C.layers.test(G.layers)){if(C.isGroup)lt=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(G);else if(C.isLight)z.pushLight(C),C.castShadow&&z.pushShadow(C);else if(C.isSprite){const Wt=G.isArrayCamera?Je:ge;if(!C.frustumCulled||C.intersectsFrustum(Wt)){nt&&$e.setFromMatrixPosition(C.matrixWorld).applyMatrix4(se);const Dt=Rt.update(C),Ft=C.material;Ft.visible&&F.push(C,Dt,Ft,lt,$e.z,null,G)}}else if(C.isMesh||C.isLine||C.isPoints){const Wt=G.isArrayCamera?Je:ge;if(!C.frustumCulled||C.intersectsFrustum(Wt)){const Dt=Rt.update(C),Ft=C.material;if(nt&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),$e.copy(C.boundingSphere.center)):(Dt.boundingSphere===null&&Dt.computeBoundingSphere(),$e.copy(Dt.boundingSphere.center)),$e.applyMatrix4(C.matrixWorld).applyMatrix4(se)),Array.isArray(Ft)){const Zt=Dt.groups;for(let re=0,pe=Zt.length;re<pe;re++){const zt=Zt[re],Me=Ft[zt.materialIndex];Me&&Me.visible&&F.push(C,Dt,Me,lt,$e.z,zt,G)}}else Ft.visible&&F.push(C,Dt,Ft,lt,$e.z,null,G)}}}const wt=C.children;for(let Wt=0,Dt=wt.length;Wt<Dt;Wt++)er(wt[Wt],G,lt,nt)}function nr(C,G,lt,nt){const{opaque:st,transmissive:wt,transparent:Wt}=C;z.setupLightsView(lt),Oe===!0&&gt.setGlobalState(B.clippingPlanes,lt),nt&&Bt.viewport(Mt.copy(nt)),st.length>0&&ir(st,G,lt),wt.length>0&&ir(wt,G,lt),Wt.length>0&&ir(Wt,G,lt),Bt.buffers.depth.setTest(!0),Bt.buffers.depth.setMask(!0),Bt.buffers.color.setMask(!0),Bt.setPolygonOffset(!1)}function Ia(C,G,lt,nt){if((lt.isScene===!0?lt.overrideMaterial:null)!==null)return;if(z.state.transmissionRenderTarget[nt.id]===void 0){const zt=Ee.has("EXT_color_buffer_half_float")||Ee.has("EXT_color_buffer_float");z.state.transmissionRenderTarget[nt.id]=new oa(1,1,{generateMipmaps:!0,type:zt?ua:wi,minFilter:_s,samples:Math.max(4,je.samples),stencilBuffer:f,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:we.workingColorSpace})}const wt=z.state.transmissionRenderTarget[nt.id],Wt=nt.viewport||Mt;wt.setSize(Wt.z*B.transmissionResolutionScale,Wt.w*B.transmissionResolutionScale);const Dt=B.getRenderTarget(),Ft=B.getActiveCubeFace(),Zt=B.getActiveMipmapLevel();B.setRenderTarget(wt),B.getClearColor(w),Q=B.getClearAlpha(),Q<1&&B.setClearColor(16777215,.5),B.clear(),ie&&H.render(lt);const re=B.toneMapping;B.toneMapping=Ua;const pe=nt.viewport;if(nt.viewport!==void 0&&(nt.viewport=void 0),z.setupLightsView(nt),Oe===!0&&gt.setGlobalState(B.clippingPlanes,nt),ir(C,lt,nt),le.updateMultisampleRenderTarget(wt),le.updateRenderTargetMipmap(wt),Ee.has("WEBGL_multisampled_render_to_texture")===!1){let zt=!1;for(let Me=0,ln=G.length;Me<ln;Me++){const ke=G[Me],{object:Ne,geometry:un,material:Kt,group:Cn}=ke;if(Kt.side===wa&&Ne.layers.test(nt.layers)){const Ue=Kt.side;Kt.side=ai,Kt.needsUpdate=!0,mo(Ne,lt,nt,un,Kt,Cn),Kt.side=Ue,Kt.needsUpdate=!0,zt=!0}}zt===!0&&(le.updateMultisampleRenderTarget(wt),le.updateRenderTargetMipmap(wt))}B.setRenderTarget(Dt,Ft,Zt),B.setClearColor(w,Q),pe!==void 0&&(nt.viewport=pe),B.toneMapping=re}function ir(C,G,lt){const nt=G.isScene===!0?G.overrideMaterial:null;for(let st=0,wt=C.length;st<wt;st++){const Wt=C[st],{object:Dt,geometry:Ft,group:Zt}=Wt;let re=Wt.material;re.allowOverride===!0&&nt!==null&&(re=nt),Dt.layers.test(lt.layers)&&mo(Dt,G,lt,Ft,re,Zt)}}function mo(C,G,lt,nt,st,wt){tt!==null&&st.isNodeMaterial&&tt.setObject(C,st),C.onBeforeRender(B,G,lt,nt,st,wt),C.modelViewMatrix.multiplyMatrices(lt.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),st.onBeforeRender(B,G,lt,nt,C,wt),st.transparent===!0&&st.side===wa&&st.forceSinglePass===!1?(st.side=ai,st.needsUpdate=!0,B.renderBufferDirect(lt,G,nt,st,C,wt),st.side=Zs,st.needsUpdate=!0,B.renderBufferDirect(lt,G,nt,st,C,wt),st.side=wa):B.renderBufferDirect(lt,G,nt,st,C,wt),C.onAfterRender(B,G,lt,nt,st,wt)}function go(C){let G=0;for(const lt of C)lt.texture!==null&&G++;return G}function za(C,G,lt){G.isScene!==!0&&(G=kt);const nt=ne.get(C),st=z.state.lights,wt=z.state.shadowsArray,Wt=st.state.version,Dt=St.getParameters(C,st.state,wt,G,lt,z.state.lightProbeGridArray),Ft=St.getProgramCacheKey(Dt);let Zt=nt.programs;nt.environment=C.isMeshStandardMaterial||C.isMeshLambertMaterial||C.isMeshPhongMaterial?G.environment:null,nt.fog=G.fog;const re=C.isMeshStandardMaterial||C.isMeshLambertMaterial&&!C.envMap||C.isMeshPhongMaterial&&!C.envMap;nt.envMap=O.get(C.envMap||nt.environment,re),nt.envMapRotation=nt.environment!==null&&C.envMap===null?G.environmentRotation:C.envMapRotation,Zt===void 0&&(C.addEventListener("dispose",Ie),Zt=new Map,nt.programs=Zt,nt.programVariants=new Map);let pe=Zt.get(Ft);if(pe!==void 0){if(nt.currentProgram===pe&&nt.lightsStateVersion===Wt)return vo(C,Dt),pe}else Dt.uniforms=St.getUniforms(C),tt!==null&&C.isNodeMaterial&&tt.build(C,lt,Dt),C.onBeforeCompile(Dt,B),pe=St.acquireProgram(Dt,Ft),Zt.set(Ft,pe),nt.uniforms=Dt.uniforms;const zt=nt.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(zt.clippingPlanes=gt.uniform),vo(C,Dt),nt.needsLights=Tn(C),nt.lightsStateVersion=Wt,nt.needsLights&&(zt.ambientLightColor.value=st.state.ambient,zt.lightProbe.value=st.state.probe,zt.sunLights.value=st.state.sun,zt.sunLightShadows.value=st.state.sunShadow,zt.directionalLights.value=st.state.directional,zt.directionalLightShadows.value=st.state.directionalShadow,zt.spotLights.value=st.state.spot,zt.spotLightShadows.value=st.state.spotShadow,zt.rectAreaLights.value=st.state.rectArea,zt.ltc_1.value=st.state.rectAreaLTC1,zt.ltc_2.value=st.state.rectAreaLTC2,zt.pointLights.value=st.state.point,zt.pointLightShadows.value=st.state.pointShadow,zt.hemisphereLights.value=st.state.hemi,zt.sunShadowMatrix.value=st.state.sunShadowMatrix,zt.sunShadowCascade.value=st.state.sunShadowCascade,zt.directionalShadowMatrix.value=st.state.directionalShadowMatrix,zt.spotLightMatrix.value=st.state.spotLightMatrix,zt.spotLightMap.value=st.state.spotLightMap,zt.pointShadowMatrix.value=st.state.pointShadowMatrix),nt.numLightProbeGrids=go(z.state.lightProbeGridArray),nt.currentProgram=pe,nt.uniformsList=null,pe}function _o(C,G,lt,nt,st){const wt=ne.get(C),Wt=wt.currentProgram.id+","+nt+","+st;let Dt=wt.programVariants.get(Wt);return Dt===void 0?(Dt=za(C,G,lt),wt.programVariants.set(Wt,Dt)):(wt.currentProgram=Dt,wt.uniformsList=null,wt.outputColorSpace=nt,wt.toneMapping=st),Dt}function ar(C){if(C.uniformsList===null){const G=C.currentProgram.getUniforms();C.uniformsList=Mc.seqWithValue(G.seq,C.uniforms)}return C.uniformsList}function vo(C,G){const lt=ne.get(C);lt.outputColorSpace=G.outputColorSpace,lt.batching=G.batching,lt.batchingColor=G.batchingColor,lt.instancing=G.instancing,lt.instancingColor=G.instancingColor,lt.instancingMorph=G.instancingMorph,lt.skinning=G.skinning,lt.morphTargets=G.morphTargets,lt.morphNormals=G.morphNormals,lt.morphColors=G.morphColors,lt.morphTargetsCount=G.morphTargetsCount,lt.numClippingPlanes=G.numClippingPlanes,lt.numIntersection=G.numClipIntersection,lt.vertexAlphas=G.vertexAlphas,lt.vertexTangents=G.vertexTangents,lt.toneMapping=G.toneMapping}function bl(C,G,lt,nt,st){G.isScene!==!0&&(G=kt),le.resetTextureUnits();const wt=G.fog,Wt=nt.isMeshStandardMaterial||nt.isMeshLambertMaterial||nt.isMeshPhongMaterial?G.environment:null,Dt=ut===null?B.outputColorSpace:ut.isXRRenderTarget===!0?ut.texture.colorSpace:we.workingColorSpace,Ft=nt.isMeshStandardMaterial||nt.isMeshLambertMaterial&&!nt.envMap||nt.isMeshPhongMaterial&&!nt.envMap,Zt=O.get(nt.envMap||Wt,Ft),re=nt.vertexColors===!0&&!!lt.attributes.color&&lt.attributes.color.itemSize===4,pe=!!lt.attributes.tangent&&(!!nt.normalMap||nt.anisotropy>0),zt=!!lt.morphAttributes.position,Me=!!lt.morphAttributes.normal,ln=!!lt.morphAttributes.color;let ke=Ua;nt.toneMapped&&(ut===null||ut.isXRRenderTarget===!0)&&(ke=B.toneMapping);const Ne=lt.morphAttributes.position||lt.morphAttributes.normal||lt.morphAttributes.color,un=Ne!==void 0?Ne.length:0,Kt=ne.get(nt),Cn=z.state.lights;if(Oe===!0&&(Ce===!0||C!==ft)){const nn=C===ft&&nt.id===it;gt.setState(nt,C,nn)}let Ue=!1,fa=!1;nt.version===Kt.__version?Kt.needsLights&&Kt.lightsStateVersion!==Cn.state.version||st.isBatchedMesh&&Kt.batching===!1||!st.isBatchedMesh&&Kt.batching===!0||st.isBatchedMesh&&Kt.batchingColor===!0&&st._colorsTexture===null||st.isBatchedMesh&&Kt.batchingColor===!1&&st._colorsTexture!==null||st.isInstancedMesh&&Kt.instancing===!1||!st.isInstancedMesh&&Kt.instancing===!0||st.isSkinnedMesh&&Kt.skinning===!1||!st.isSkinnedMesh&&Kt.skinning===!0||st.isInstancedMesh&&Kt.instancingColor===!0&&st.instanceColor===null||st.isInstancedMesh&&Kt.instancingColor===!1&&st.instanceColor!==null||st.isInstancedMesh&&Kt.instancingMorph===!0&&st.morphTexture===null||st.isInstancedMesh&&Kt.instancingMorph===!1&&st.morphTexture!==null||Kt.envMap!==Zt||nt.fog===!0&&Kt.fog!==wt||Kt.numClippingPlanes!==void 0&&(Kt.numClippingPlanes!==gt.numPlanes||Kt.numIntersection!==gt.numIntersection)||Kt.vertexAlphas!==re||Kt.vertexTangents!==pe||Kt.morphTargets!==zt||Kt.morphNormals!==Me||Kt.morphColors!==ln||Kt.morphTargetsCount!==un||Kt.numLightProbeGrids!==go(z.state.lightProbeGridArray)?Ue=!0:(Kt.outputColorSpace!==Dt||Kt.toneMapping!==ke)&&(fa=!0):(Ue=!0,Kt.__version=nt.version);let ue=Kt.currentProgram;(Ue===!0||fa===!0)&&(ue=fa===!0?_o(nt,G,st,Dt,ke):za(nt,G,st),tt&&nt.isNodeMaterial&&tt.onUpdateProgram(nt,ue,Kt));let Es=!1,ri=!1,_i=!1;const me=ue.getUniforms(),ze=Kt.uniforms;if(Bt.useProgram(ue.program)&&(Es=!0,ri=!0,_i=!0),nt.id!==it&&(it=nt.id,ri=!0),Es||ft!==C){Bt.buffers.depth.getReversed()&&C.reversedDepth!==!0&&(C._reversedDepth=!0,C.updateProjectionMatrix()),me.setValue(W,"projectionMatrix",C.projectionMatrix),me.setValue(W,"viewMatrix",C.matrixWorldInverse);const pn=me.map.cameraPosition;pn!==void 0&&pn.setValue(W,rn.setFromMatrixPosition(C.matrixWorld)),je.logarithmicDepthBuffer&&me.setValue(W,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(nt.isMeshPhongMaterial||nt.isMeshToonMaterial||nt.isMeshLambertMaterial||nt.isMeshBasicMaterial||nt.isMeshStandardMaterial||nt.isShaderMaterial)&&me.setValue(W,"isOrthographic",C.isOrthographicCamera===!0),ft!==C&&(ft=C,ri=!0,_i=!0)}if(Kt.needsLights&&(Cn.state.sunShadowMap.length>0&&me.setValue(W,"sunShadowMap",Cn.state.sunShadowMap,le),Cn.state.directionalShadowMap.length>0&&me.setValue(W,"directionalShadowMap",Cn.state.directionalShadowMap,le),Cn.state.spotShadowMap.length>0&&me.setValue(W,"spotShadowMap",Cn.state.spotShadowMap,le),Cn.state.pointShadowMap.length>0&&me.setValue(W,"pointShadowMap",Cn.state.pointShadowMap,le)),st.isSkinnedMesh){me.setOptional(W,st,"bindMatrix"),me.setOptional(W,st,"bindMatrixInverse");const nn=st.skeleton;nn&&(nn.boneTexture===null&&nn.computeBoneTexture(),me.setValue(W,"boneTexture",nn.boneTexture,le))}st.isBatchedMesh&&(me.setOptional(W,st,"batchingTexture"),me.setValue(W,"batchingTexture",st._matricesTexture,le),me.setOptional(W,st,"batchingIdTexture"),me.setValue(W,"batchingIdTexture",st._indirectTexture,le),me.setOptional(W,st,"batchingColorTexture"),st._colorsTexture!==null&&me.setValue(W,"batchingColorTexture",st._colorsTexture,le));const Kn=lt.morphAttributes;if((Kn.position!==void 0||Kn.normal!==void 0||Kn.color!==void 0)&&mt.update(st,lt,ue),(ri||Kt.receiveShadow!==st.receiveShadow)&&(Kt.receiveShadow=st.receiveShadow,me.setValue(W,"receiveShadow",st.receiveShadow)),(nt.isMeshStandardMaterial||nt.isMeshLambertMaterial||nt.isMeshPhongMaterial)&&nt.envMap===null&&G.environment!==null&&(ze.envMapIntensity.value=G.environmentIntensity),ze.dfgLUT!==void 0&&(ze.dfgLUT.value=kC()),ri){if(me.setValue(W,"toneMappingExposure",B.toneMappingExposure),Kt.needsLights&&Ui(ze,_i),wt&&nt.fog===!0&&Ut.refreshFogUniforms(ze,wt),Ut.refreshMaterialUniforms(ze,nt,Tt,Et,z.state.transmissionRenderTarget[C.id]),Kt.needsLights&&Kt.numLightProbeGrids>0){const nn=L;let pn=0;for(const vi of z.state.lightProbeGridArray)vi.texture!==null&&(nn.textures[pn]=vi.texture,nn.min[pn]=vi.boundingBox.min,nn.max[pn]=vi.boundingBox.max,nn.resolution[pn]=vi.resolution,pn++);for(const vi in nn)nn[vi].length=pn;ze.probesSH.value=nn.textures,ze.probesMin.value=nn.min,ze.probesMax.value=nn.max,ze.probesResolution.value=nn.resolution}Mc.upload(W,ar(Kt),ze,le)}if(nt.isShaderMaterial&&nt.uniformsNeedUpdate===!0&&(Mc.upload(W,ar(Kt),ze,le),nt.uniformsNeedUpdate=!1),nt.isSpriteMaterial&&me.setValue(W,"center",st.center),me.setValue(W,"modelViewMatrix",st.modelViewMatrix),me.setValue(W,"normalMatrix",st.normalMatrix),me.setValue(W,"modelMatrix",st.matrixWorld),nt.uniformsGroups!==void 0){const nn=nt.uniformsGroups;for(let pn=0,vi=nn.length;pn<vi;pn++){const Al=nn[pn];Jt.update(Al,ue),Jt.bind(Al,ue)}}return ue}function Ui(C,G){C.ambientLightColor.needsUpdate=G,C.lightProbe.needsUpdate=G,C.sunLights.needsUpdate=G,C.sunLightShadows.needsUpdate=G,C.directionalLights.needsUpdate=G,C.directionalLightShadows.needsUpdate=G,C.pointLights.needsUpdate=G,C.pointLightShadows.needsUpdate=G,C.spotLights.needsUpdate=G,C.spotLightShadows.needsUpdate=G,C.rectAreaLights.needsUpdate=G,C.hemisphereLights.needsUpdate=G}function Tn(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return X},this.getRenderTarget=function(){return ut},this.setRenderTargetTextures=function(C,G,lt){const nt=ne.get(C);nt.__autoAllocateDepthBuffer=C.resolveDepthBuffer===!1,nt.__autoAllocateDepthBuffer===!1&&(nt.__useRenderToTexture=!1),ne.get(C.texture).__webglTexture=G,ne.get(C.depthTexture).__webglTexture=nt.__autoAllocateDepthBuffer?void 0:lt,nt.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(C,G){const lt=ne.get(C);lt.__webglFramebuffer=G,lt.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(C,G=0,lt=0){ut=C,Y=G,X=lt;let nt=null,st=!1,wt=!1;if(C){const Dt=ne.get(C);if(Dt.__useDefaultFramebuffer!==void 0){Bt.bindFramebuffer(W.FRAMEBUFFER,Dt.__webglFramebuffer),Mt.copy(C.viewport),qt.copy(C.scissor),ee=C.scissorTest,Bt.viewport(Mt),Bt.scissor(qt),Bt.setScissorTest(ee),it=-1;return}else if(Dt.__webglFramebuffer===void 0)le.setupRenderTarget(C);else if(Dt.__hasExternalTextures)le.rebindTextures(C,ne.get(C.texture).__webglTexture,ne.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){const re=C.depthTexture;if(Dt.__boundDepthTexture!==re){if(re!==null&&ne.has(re)&&(C.width!==re.image.width||C.height!==re.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");le.setupDepthRenderbuffer(C)}}const Ft=C.texture;(Ft.isData3DTexture||Ft.isDataArrayTexture||Ft.isCompressedArrayTexture)&&(wt=!0);const Zt=ne.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(Zt[G])?nt=Zt[G][lt]:nt=Zt[G],st=!0):C.samples>0&&le.useMultisampledRTT(C)===!1?nt=ne.get(C).__webglMultisampledFramebuffer:Array.isArray(Zt)?nt=Zt[lt]:nt=Zt,Mt.copy(C.viewport),qt.copy(C.scissor),ee=C.scissorTest}else Mt.copy(yt).multiplyScalar(Tt).floor(),qt.copy(Nt).multiplyScalar(Tt).floor(),ee=xe;if(lt!==0&&(nt=ht),Bt.bindFramebuffer(W.FRAMEBUFFER,nt)&&Bt.drawBuffers(C,nt),Bt.viewport(Mt),Bt.scissor(qt),Bt.setScissorTest(ee),st){const Dt=ne.get(C.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_CUBE_MAP_POSITIVE_X+G,Dt.__webglTexture,lt)}else if(wt){const Dt=G;for(let Ft=0;Ft<C.textures.length;Ft++){const Zt=ne.get(C.textures[Ft]);W.framebufferTextureLayer(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0+Ft,Zt.__webglTexture,lt,Dt)}}else if(C!==null&&lt!==0){const Dt=ne.get(C.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,Dt.__webglTexture,lt)}it=-1};function Ln(C){const G=ne.get(C);return(G.__readFormat!==C.format||G.__readType!==C.type)&&(G.__readFormat=C.format,G.__readType=C.type,G.__formatReadable=je.textureFormatReadable(C.format),G.__typeReadable=je.textureTypeReadable(C.type)),G}this.readRenderTargetPixels=function(C,G,lt,nt,st,wt,Wt,Dt=0){if(!(C&&C.isWebGLRenderTarget)){Fe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ft=ne.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Wt!==void 0&&(Ft=Ft[Wt],Array.isArray(Ft)&&(Ft=Ft[0])),Ft){Bt.bindFramebuffer(W.FRAMEBUFFER,Ft);try{const Zt=C.textures[Dt],re=Zt.format,pe=Zt.type;C.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+Dt);const zt=Ln(Zt);if(zt.__formatReadable===!1){Fe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(zt.__typeReadable===!1){Fe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=C.width-nt&&lt>=0&&lt<=C.height-st&&W.readPixels(G,lt,nt,st,Ct.convert(re),Ct.convert(pe),wt)}finally{const Zt=ut!==null?ne.get(ut).__webglFramebuffer:null;Bt.bindFramebuffer(W.FRAMEBUFFER,Zt)}}},this.readRenderTargetPixelsAsync=async function(C,G,lt,nt,st,wt,Wt,Dt=0){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ft=ne.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Wt!==void 0&&(Ft=Ft[Wt],Array.isArray(Ft)&&(Ft=Ft[0])),Ft)if(G>=0&&G<=C.width-nt&&lt>=0&&lt<=C.height-st){Bt.bindFramebuffer(W.FRAMEBUFFER,Ft);const Zt=C.textures[Dt],re=Zt.format,pe=Zt.type;C.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+Dt);const zt=Ln(Zt);if(zt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(zt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Me=W.createBuffer();W.bindBuffer(W.PIXEL_PACK_BUFFER,Me),W.bufferData(W.PIXEL_PACK_BUFFER,wt.byteLength,W.STREAM_READ),W.readPixels(G,lt,nt,st,Ct.convert(re),Ct.convert(pe),0),W.bindBuffer(W.PIXEL_PACK_BUFFER,null);const ln=ut!==null?ne.get(ut).__webglFramebuffer:null;Bt.bindFramebuffer(W.FRAMEBUFFER,ln);const ke=W.fenceSync(W.SYNC_GPU_COMMANDS_COMPLETE,0);return W.flush(),await hT(W,ke,4),W.bindBuffer(W.PIXEL_PACK_BUFFER,Me),W.getBufferSubData(W.PIXEL_PACK_BUFFER,0,wt),W.bindBuffer(W.PIXEL_PACK_BUFFER,null),W.deleteBuffer(Me),W.deleteSync(ke),wt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(C,G=null,lt=0){const nt=Math.pow(2,-lt),st=Math.floor(C.image.width*nt),wt=Math.floor(C.image.height*nt),Wt=G!==null?G.x:0,Dt=G!==null?G.y:0;le.setTexture2D(C,0),W.copyTexSubImage2D(W.TEXTURE_2D,lt,0,0,Wt,Dt,st,wt),Bt.unbindTexture()},this.copyTextureToTexture=function(C,G,lt=null,nt=null,st=0,wt=0){let Wt,Dt,Ft,Zt,re,pe,zt,Me,ln;const ke=C.isCompressedTexture?C.mipmaps[wt]:C.image;if(lt!==null)Wt=lt.max.x-lt.min.x,Dt=lt.max.y-lt.min.y,Ft=lt.isBox3?lt.max.z-lt.min.z:1,Zt=lt.min.x,re=lt.min.y,pe=lt.isBox3?lt.min.z:0;else{const me=Math.pow(2,-st);Wt=Math.floor(ke.width*me),Dt=Math.floor(ke.height*me),C.isDataArrayTexture?Ft=ke.depth:C.isData3DTexture?Ft=Math.floor(ke.depth*me):Ft=1,Zt=0,re=0,pe=0}nt!==null?(zt=nt.x,Me=nt.y,ln=nt.z):(zt=0,Me=0,ln=0);const Ne=Ct.convert(G.format),un=Ct.convert(G.type);let Kt;G.isData3DTexture?(le.setTexture3D(G,0),Kt=W.TEXTURE_3D):G.isDataArrayTexture||G.isCompressedArrayTexture?(le.setTexture2DArray(G,0),Kt=W.TEXTURE_2D_ARRAY):(le.setTexture2D(G,0),Kt=W.TEXTURE_2D),Bt.activeTexture(W.TEXTURE0),Bt.pixelStorei(W.UNPACK_FLIP_Y_WEBGL,G.flipY),Bt.pixelStorei(W.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),Bt.pixelStorei(W.UNPACK_ALIGNMENT,G.unpackAlignment);const Cn=Bt.getParameter(W.UNPACK_ROW_LENGTH),Ue=Bt.getParameter(W.UNPACK_IMAGE_HEIGHT),fa=Bt.getParameter(W.UNPACK_SKIP_PIXELS),ue=Bt.getParameter(W.UNPACK_SKIP_ROWS),Es=Bt.getParameter(W.UNPACK_SKIP_IMAGES);Bt.pixelStorei(W.UNPACK_ROW_LENGTH,ke.width),Bt.pixelStorei(W.UNPACK_IMAGE_HEIGHT,ke.height),Bt.pixelStorei(W.UNPACK_SKIP_PIXELS,Zt),Bt.pixelStorei(W.UNPACK_SKIP_ROWS,re),Bt.pixelStorei(W.UNPACK_SKIP_IMAGES,pe);const ri=C.isDataArrayTexture||C.isData3DTexture,_i=G.isDataArrayTexture||G.isData3DTexture;if(C.isDepthTexture){const me=ne.get(C),ze=ne.get(G),Kn=ne.get(me.__renderTarget),nn=ne.get(ze.__renderTarget);Bt.bindFramebuffer(W.READ_FRAMEBUFFER,Kn.__webglFramebuffer),Bt.bindFramebuffer(W.DRAW_FRAMEBUFFER,nn.__webglFramebuffer);for(let pn=0;pn<Ft;pn++)ri&&(W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,ne.get(C).__webglTexture,st,pe+pn),W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,ne.get(G).__webglTexture,wt,ln+pn)),W.blitFramebuffer(Zt,re,Zt+Wt,re+Dt,zt,Me,zt+Wt,Me+Dt,W.DEPTH_BUFFER_BIT,W.NEAREST);Bt.bindFramebuffer(W.READ_FRAMEBUFFER,null),Bt.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else if(st!==0||C.isRenderTargetTexture||ne.has(C)){const me=ne.get(C),ze=ne.get(G);Bt.bindFramebuffer(W.READ_FRAMEBUFFER,k),Bt.bindFramebuffer(W.DRAW_FRAMEBUFFER,at);for(let Kn=0;Kn<Ft;Kn++)ri?W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,me.__webglTexture,st,pe+Kn):W.framebufferTexture2D(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,me.__webglTexture,st),_i?W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,ze.__webglTexture,wt,ln+Kn):W.framebufferTexture2D(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,ze.__webglTexture,wt),st!==0?W.blitFramebuffer(Zt,re,Zt+Wt,re+Dt,zt,Me,zt+Wt,Me+Dt,W.COLOR_BUFFER_BIT,W.NEAREST):_i?W.copyTexSubImage3D(Kt,wt,zt,Me,ln+Kn,Zt,re,Wt,Dt):W.copyTexSubImage2D(Kt,wt,zt,Me,Zt,re,Wt,Dt);Bt.bindFramebuffer(W.READ_FRAMEBUFFER,null),Bt.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else _i?C.isDataTexture||C.isData3DTexture?W.texSubImage3D(Kt,wt,zt,Me,ln,Wt,Dt,Ft,Ne,un,ke.data):G.isCompressedArrayTexture?W.compressedTexSubImage3D(Kt,wt,zt,Me,ln,Wt,Dt,Ft,Ne,ke.data):W.texSubImage3D(Kt,wt,zt,Me,ln,Wt,Dt,Ft,Ne,un,ke):C.isDataTexture?W.texSubImage2D(W.TEXTURE_2D,wt,zt,Me,Wt,Dt,Ne,un,ke.data):C.isCompressedTexture?W.compressedTexSubImage2D(W.TEXTURE_2D,wt,zt,Me,ke.width,ke.height,Ne,ke.data):W.texSubImage2D(W.TEXTURE_2D,wt,zt,Me,Wt,Dt,Ne,un,ke);Bt.pixelStorei(W.UNPACK_ROW_LENGTH,Cn),Bt.pixelStorei(W.UNPACK_IMAGE_HEIGHT,Ue),Bt.pixelStorei(W.UNPACK_SKIP_PIXELS,fa),Bt.pixelStorei(W.UNPACK_SKIP_ROWS,ue),Bt.pixelStorei(W.UNPACK_SKIP_IMAGES,Es),wt===0&&G.generateMipmaps===!0&&G.mipmapsAutoUpdate===!0&&W.generateMipmap(Kt),Bt.unbindTexture()},this.initRenderTarget=function(C){ne.get(C).__webglFramebuffer===void 0&&le.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?le.setTextureCube(C,0):C.isData3DTexture?le.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?le.setTexture2DArray(C,0):le.setTexture2D(C,0),Bt.unbindTexture()},this.resetState=function(){Y=0,X=0,ut=null,Bt.reset(),Pt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ki}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const i=this.getContext();i.drawingBufferColorSpace=we._getDrawingBufferColorSpace(e),i.unpackColorSpace=we._getUnpackColorSpace()}}const qC={alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!1,powerPreference:"low-power",failIfMajorPerformanceCaveat:!0},WC={nen:15,kim_loai:30};function YC(o,e,i,r){const u=1e3/e-1;let f=0,h=-1/0,d=!1,m=!0;const p=S=>{m&&(!d&&!r.an()&&S-h>=u&&(h=S,o()),f=r.raf(p))};return i?o():f=r.raf(p),{doiCo:()=>{i&&o()},tamDung:S=>{d=S},huy:()=>{m=!1,r.huyRaf(f)}}}const jC="void main(){gl_Position=vec4(position.xy,0.,1.);}",ZC=`uniform vec2 uRes;uniform float uTime;uniform vec3 uMau0;uniform vec3 uMau1;uniform vec4 uVet[3];
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float b(vec2 p,vec2 c,float k){vec2 d=p-c;return exp(-dot(d,d)*k);}
void main(){vec2 uv=gl_FragCoord.xy/uRes;vec2 a=vec2(uRes.x/uRes.y,1.);vec2 p=uv*a;vec3 c=mix(uMau0,uMau1,uv.y);
 c=mix(c,uVet[0].rgb,uVet[0].a*b(p,vec2(.28+.1*sin(uTime*.11),.78+.06*cos(uTime*.13))*a,3.));
 c=mix(c,uVet[1].rgb,uVet[1].a*b(p,vec2(.82+.08*cos(uTime*.09),.32+.1*sin(uTime*.12))*a,2.6));
 c=mix(c,uVet[2].rgb,uVet[2].a*b(p,vec2(.55+.14*sin(uTime*.07),.08)*a,3.));
 c+=(h(gl_FragCoord.xy)-.5)*.014;gl_FragColor=vec4(c,1.);}`,KC=`uniform vec2 uRes;uniform float uTime;uniform float uDpr;uniform float uMuc;uniform float uGoc;uniform vec3 uTint;
uniform float uQuet;uniform float uBong;uniform vec3 uMauBong;uniform vec3 uMauKinh;
float h(float x){return fract(sin(x*12.9898)*43758.5453);}
float sd(vec2 p,vec2 b,float k){vec2 q=abs(p)-b+k;return length(max(q,0.))+min(max(q.x,q.y),0.)-k;}
void main(){vec2 R=uRes/uDpr;vec2 c=R*.5;vec2 px=gl_FragCoord.xy/uDpr;vec2 p=px-c;
 float o=sd(p,c-6.,30.);float i=sd(p,c-22.,18.);
 float inO=1.-smoothstep(-.7,.7,o);float outI=smoothstep(-.7,.7,i);float band=inO*outI;
 vec2 g=normalize(vec2(sd(p+vec2(1.,0.),c-6.,30.)-sd(p-vec2(1.,0.),c-6.,30.),sd(p+vec2(0.,1.),c-6.,30.)-sd(p-vec2(0.,1.),c-6.,30.))+1e-5);
 float k=clamp(-o/16.,0.,1.);vec2 L=normalize(vec2(-1.,1.2));
 float s=mix(dot(g,L),dot(-g,L),smoothstep(.35,.65,k))*sin(k*3.14159);
 float along=abs(g.x)>abs(g.y)?px.x:px.y;float br=(h(floor(along*.9))-.5)*.07+(h(floor(along*3.1))-.5)*.035;
 float sw=exp(-pow((px.x-px.y*.6)-mod(uTime*160.,R.x+R.y+900.)+450.,2.)/5000.);
 vec3 col=vec3(uGoc+.22*s+br)*uTint+sw*uQuet;
 float sh=(1.-outI)*exp(i/14.)*uBong;
 float gw=(1.-outI)*exp(-pow((px.x+px.y)*.5-mod(uTime*40.,R.x+R.y)+R.y*.2,2.)/60000.)*.07;
 vec3 rgb=band>0.?col:mix(uMauBong,uMauKinh,gw/(sh+gw+1e-4));
 float al=max(band,sh+gw);gl_FragColor=vec4(rgb,al*uMuc);}`,QC={light:{nen:{mau0:[.858,.886,.862],mau1:[.925,.937,.918],vet:[[.97,.976,.962,.6],[.78,.835,.8,.45],[.85,.88,.925,.4]]},kimLoai:{goc:.7,tint:[.97,.99,1.02],quet:.38,bong:.22,mauBong:[.15,.19,.24],mauKinh:[1,1,1]}},dark:{nen:{mau0:[.055,.063,.075],mau1:[.105,.118,.137],vet:[[.16,.18,.22,.55],[.1,.15,.24,.5],[.14,.12,.2,.35]]},kimLoai:{goc:.34,tint:[.95,.98,1.04],quet:.3,bong:.45,mauBong:[0,0,0],mauKinh:[.75,.82,1]}}},JC=()=>typeof WebGL2RenderingContext<"u"||typeof WebGLRenderingContext<"u";function ux({loai:o,nen:e,tamDung:i=!1}){const r=At.useRef(null),[u,f]=At.useState(!1),h=At.useRef(null),d=At.useRef(i);return At.useEffect(()=>{d.current=i,h.current?.tamDung(i)},[i]),At.useEffect(()=>{const m=r.current;if(!m)return;if(!JC()){f(!0);return}let p;try{p=new XC({canvas:m,...qC})}catch{f(!0);return}const S=QC[e],_={uRes:{value:new Pe},uTime:{value:0}};if(o==="nen")Object.assign(_,{uMau0:{value:new ct(...S.nen.mau0)},uMau1:{value:new ct(...S.nen.mau1)},uVet:{value:S.nen.vet.map(T=>new hn(...T))}});else{const T=S.kimLoai;Object.assign(_,{uDpr:{value:1},uMuc:{value:1},uGoc:{value:T.goc},uTint:{value:new ct(...T.tint)},uQuet:{value:T.quet},uBong:{value:T.bong},uMauBong:{value:new ct(...T.mauBong)},uMauKinh:{value:new ct(...T.mauKinh)}})}const v=new Ms({vertexShader:jC,fragmentShader:o==="nen"?ZC:KC,uniforms:_,transparent:o==="kim_loai",depthTest:!1,depthWrite:!1}),M=new El(2,2),b=new DT;b.add(new Ss(M,v));const N=new Jx(-1,1,1,-1,0,1),x=Math.min(window.devicePixelRatio||1,2);p.setPixelRatio(x);const y=()=>{p.setSize(m.clientWidth||window.innerWidth,m.clientHeight||window.innerHeight,!1),p.getDrawingBufferSize(_.uRes.value),_.uDpr&&(_.uDpr.value=x)};y();const U=performance.now(),I=()=>{_.uTime.value=(performance.now()-U)/1e3,p.render(b,N)},L=typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,F=YC(I,WC[o],L,{raf:T=>requestAnimationFrame(T),huyRaf:T=>cancelAnimationFrame(T),an:()=>document.hidden});F.tamDung(d.current),h.current=F;const z=typeof ResizeObserver<"u"?new ResizeObserver(()=>{y(),F.doiCo()}):null;return z?.observe(m),()=>{F.huy(),h.current=null,z?.disconnect(),M.dispose(),v.dispose(),p.dispose()}},[o,e]),u?null:E.jsx("canvas",{ref:r,className:o==="nen"?"lop-nen":"lop-kim-loai","aria-hidden":"true"})}function $C({nen:o,dungNen:e=!1,children:i}){return E.jsxs(E.Fragment,{children:[E.jsx(ux,{loai:"nen",nen:o,tamDung:e}),E.jsx("div",{className:"noi-dung",children:i}),E.jsx(ux,{loai:"kim_loai",nen:o})]})}function t3({mo:o,moc:e,soFileLech:i,onDong:r,onCapNhat:u,children:f}){const h=At.useRef(null);return At.useEffect(()=>{o&&h.current?.focus()},[o]),E.jsx("div",{ref:h,className:"lop-phu-ham",role:"dialog","aria-label":"Hàm zca-js",hidden:!o,tabIndex:-1,onKeyDown:d=>{d.key==="Escape"&&!d.nativeEvent.isComposing&&(d.stopPropagation(),r())},children:E.jsxs("div",{className:"khung-ham noi",children:[E.jsxs("div",{className:"dau-lop-phu",children:[E.jsx("h2",{children:"Hàm zca-js"}),e&&E.jsxs("span",{className:"chip",title:`Mốc port zca-js: ${e.commit}`,children:["zca-js ",e.phien_ban]}),E.jsx("span",{className:"sp"}),E.jsx("button",{type:"button",className:"btn",onClick:u,children:i>0?`Cập nhật zca-js (${i})`:"Cập nhật zca-js"}),E.jsx("button",{type:"button",className:"btn",onClick:r,children:"Đóng"})]}),E.jsx("div",{className:"main",children:f})]})})}const e3={tat:"tắt",mat_chrome:"mất Chrome",chua_dang_nhap:"chưa đăng nhập",thieu_khoa:"chờ tải lại tab Zalo",dang_nghe:"đang nghe",bi_da:"Zalo Web mở ở nơi khác",dang_ket_noi:"đang kết nối Zalo Web",can_kich_hoat:"cần kích hoạt"};function n3(o,e){const i=(r,u,f=null)=>({nhan:r,hanhDong:u,dongPhu:f,dangNghe:!1});return e?i(e==="ngat"?"Đang ngắt…":"Đang kết nối…",null):o?.nghe==="dang_ket_noi"?i("Đang kết nối…",null):!o||!o.chrome||o.nghe==="mat_chrome"?i("Kết nối","ket_noi","Nối Chrome và mở tab Zalo"):o.tab?o.nghe==="bi_da"?i("Kết nối","ket_noi","Zalo Web đang mở ở nơi khác"):o.dang_nhap?o.nghe==="can_kich_hoat"?i("Kích hoạt","dang_nhap","Bấm Kích hoạt trong tab Zalo"):o.nghe==="thieu_khoa"?i("Bắt đầu nhận tin","bat_dau_nghe","Tải lại tab Zalo một lần để nhận tin"):o.nghe==="dang_nghe"?{nhan:"Đang nghe",hanhDong:"ngat",dongPhu:null,dangNghe:!0}:i("Kết nối","ket_noi","Chưa nhận tin — bấm để kết nối"):i("Đăng nhập","dang_nhap","Đưa tab Zalo lên để quét mã"):i("Kết nối","ket_noi","Tab Zalo đã đóng — bấm để mở lại")}function i3({tt:o,dangLam:e,loi:i,soDongSuKien:r,luuSuKien:u,onHanhDong:f}){const h=n3(o,e),d=!!o?.tab&&o.nghe!=="dang_nghe",m=!e&&(h.dangNghe||d),[p,S]=At.useState(!1),_=At.useRef(null),v=At.useRef(null),M=At.useRef(null),b=At.useId();At.useEffect(()=>{m||S(!1)},[m]),At.useEffect(()=>{if(!p)return;v.current?.focus();const L=F=>{F.target instanceof Node&&!M.current?.contains(F.target)&&S(!1)};return document.addEventListener("pointerdown",L),()=>document.removeEventListener("pointerdown",L)},[p]);const N=L=>{_.current=L.currentTarget,S(!0)},x=()=>{S(!1),_.current?.focus()},y=L=>{h.hanhDong==="ngat"?N(L):h.hanhDong&&f(h.hanhDong)},U=h.dangNghe?r===null?"Đang ghi sự kiện vào autozalo.db":`Đã ghi ${r.toLocaleString("vi-VN")} sự kiện vào autozalo.db`:h.dongPhu,I=!!o&&o.chrome&&!o.tab;return E.jsxs(E.Fragment,{children:[E.jsxs("div",{className:"khoi-nut",ref:M,children:[E.jsx("div",{className:"vong-ket-noi",children:E.jsx("button",{type:"button",className:`nut-ket-noi${h.dangNghe?" dang-nghe":""}`,disabled:!h.hanhDong,onClick:y,"aria-label":h.dangNghe?"Đang nghe. Bấm để ngắt và đóng tab Zalo":void 0,title:h.dangNghe?"Ngắt và đóng tab Zalo":void 0,"aria-haspopup":h.dangNghe?"dialog":void 0,children:h.nhan})}),p&&m&&E.jsxs("div",{className:"hoi-ngat noi",role:"alertdialog","aria-labelledby":b,onKeyDown:L=>{L.key==="Escape"&&(L.stopPropagation(),x())},children:[E.jsx("p",{id:b,children:"Ngắt nghe và đóng tab Zalo?"}),E.jsxs("div",{className:"nut-hoi",children:[E.jsx("button",{type:"button",className:"btn nguy",onClick:()=>{S(!1),f("ngat")},children:"Ngắt"}),E.jsx("button",{type:"button",className:"btn",ref:v,onClick:x,children:"Huỷ"})]})]})]}),U&&E.jsx("p",{className:"ghi-chu",children:U}),i&&E.jsx("p",{className:"loi-nho",role:"alert",children:i}),d&&E.jsxs("div",{className:"nut-phu",children:[E.jsx("button",{type:"button",className:"nut-chu",disabled:!!e,onClick:()=>f("dang_nhap"),children:"Mở tab Zalo"}),E.jsx("button",{type:"button",className:"nut-chu",disabled:!!e,onClick:N,children:"Ngắt"})]}),E.jsx("div",{className:"tt-dong",role:"status","aria-live":"polite",children:o?E.jsxs(E.Fragment,{children:[E.jsxs("div",{children:[E.jsx("span",{className:`dot${o.chrome?"":" chua"}`}),E.jsxs("span",{children:["Chrome (cổng ",o.cong,")"]}),E.jsx("b",{children:o.chrome?"đã nối":"chưa nối"})]}),E.jsxs("div",{children:[E.jsx("span",{className:`dot${!I&&o.dang_nhap?"":" chua"}`}),E.jsx("span",{children:"Đăng nhập Zalo"}),E.jsx("b",{children:I?"tab đóng":o.dang_nhap?o.ten??`uid ${o.uid??"?"}`:"chưa"})]}),E.jsxs("div",{children:[E.jsx("span",{className:`dot${o.nghe==="dang_nghe"?"":" chua"}`}),E.jsx("span",{children:"Nhận tin"}),E.jsx("b",{children:I&&o.nghe==="chua_dang_nhap"?"tắt":e3[o.nghe]})]})]}):E.jsx("p",{className:"muted",children:"Đang đọc trạng thái…"})}),u===!1&&E.jsx("p",{className:"canh-bao",children:"Đang tắt lưu sự kiện — mở trong Cài đặt"})]})}function a3({tk:o,loi:e=""}){const i=o?o.tong.tu_ngay?`Tổng ${ni(o.tong.so_tin)} tin nhận từ ${ao(o.tong.tu_ngay)}`:"Chưa có tin nhận":e?`Không đọc được thống kê: ${e}`:"Đang đọc…";return E.jsxs("div",{className:"hai-o-so",children:[E.jsxs("section",{className:"o-the noi","aria-label":"Tin hôm nay",children:[E.jsx("h2",{children:o?`Tin hôm nay · ${ao(o.hom_nay.ngay)}`:"Tin hôm nay"}),E.jsx("b",{className:"so-lon",children:o?ni(o.hom_nay.so_tin):"—"}),E.jsx("small",{children:i})]}),E.jsxs("section",{className:"o-the noi","aria-label":"Hội thoại có tin",children:[E.jsx("h2",{children:"Hội thoại có tin"}),E.jsx("b",{className:"so-lon",children:o?ni(o.tong.hoi_thoai_ca_nhan+o.tong.hoi_thoai_nhom):"—"}),o&&E.jsxs("small",{children:[ni(o.tong.hoi_thoai_ca_nhan)," cá nhân · ",ni(o.tong.hoi_thoai_nhom)," nhóm"]})]})]})}function s3({tk:o}){const e=o?.su_kien??[],i=e.slice(0,5),r=e.slice(5);return E.jsxs("section",{className:"o-ghi noi","aria-label":"Sự kiện đã ghi",children:[E.jsx("h2",{children:"Sự kiện đã ghi"}),o?e.length?E.jsxs("ul",{className:"o-loai","aria-label":"Sự kiện đã ghi theo loại",children:[i.map(u=>E.jsxs("li",{className:"lom",children:[E.jsx("b",{children:ni(u.so)}),E.jsx("span",{title:u.loai,children:u.loai}),u.loai==="message"&&E.jsx("small",{children:"gồm cả tin gửi đi"})]},u.loai)),r.length>0&&E.jsxs("li",{className:"lom",children:[E.jsx("b",{children:ni(r.reduce((u,f)=>u+f.so,0))}),E.jsxs("span",{children:["khác (",r.length," loại)"]})]})]}):E.jsx("p",{className:"muted",children:"Chưa có sự kiện"}):E.jsx("p",{className:"muted",children:"Đang đọc…"}),o&&E.jsxs("p",{className:"chan-o",children:[E.jsxs("span",{children:["autozalo.db · ",o.db.kich_thuoc===null?"—":tE(o.db.kich_thuoc)]}),o.db.ghi_gan_nhat!==null&&E.jsxs("span",{children:["Ghi gần nhất ",eE(o.db.ghi_gan_nhat)]})]})]})}const r3=110;function o3({tk:o,tenNhom:e={}}){const i=o?.theo_ngay??[],r=Math.max(1,...i.map(p=>p.so_tin)),u=o?.nhom??[],f=u.slice(0,3),h=Math.max(1,f[0]?.so_tin??1),d=i[0],m=i[i.length-1];return E.jsxs("section",{className:"o-ngay noi","aria-label":"Tin theo ngày",children:[E.jsxs("div",{className:"dau-o",children:[E.jsx("h2",{children:"Tin theo ngày"}),d&&m&&E.jsxs("small",{children:["tin nhận theo giờ gửi · ",ao(d.ngay),"–",ao(m.ngay)]})]}),o?E.jsx("ol",{className:"bieu-do","aria-label":"Tin nhận theo ngày",children:i.map(p=>E.jsxs("li",{title:`${ao(p.ngay)}: ${ni(p.so_tin)} tin`,children:[E.jsx("span",{className:"so-cot","aria-hidden":"true",children:p.so_tin>0?ni(p.so_tin):""}),E.jsx("span",{className:"cot",style:{height:`${p.so_tin>0?Math.max(3,Math.round(p.so_tin/r*r3)):3}px`}}),E.jsx("span",{className:"ngay-cot","aria-hidden":"true",children:p.ngay.slice(8,10)}),E.jsxs("span",{className:"chi-doc",children:[ao(p.ngay),": ",ni(p.so_tin)," tin"]})]},p.ngay))}):E.jsx("p",{className:"muted",children:"Đang đọc…"}),E.jsxs("div",{className:"dau-o",children:[E.jsx("h2",{children:"Top 3 nhóm"}),u.length>0&&E.jsxs("small",{children:[ni(u.length)," nhóm · ",ni(u.reduce((p,S)=>p+S.so_tin,0))," tin"]})]}),o&&(f.length?E.jsxs("table",{className:"top-nhom","aria-label":"Top 3 nhóm",children:[E.jsx("thead",{children:E.jsxs("tr",{children:[E.jsx("th",{children:"#"}),E.jsx("th",{children:"Nhóm"}),E.jsx("th",{children:"Số tin"}),E.jsx("th",{children:"Tỷ trọng"})]})}),E.jsx("tbody",{children:f.map((p,S)=>{const _=Math.round(p.so_tin/h*100);return E.jsxs("tr",{children:[E.jsx("td",{children:S+1}),E.jsx("td",{title:e[p.thread_id]?p.thread_id:void 0,children:mx(p.thread_id,e)}),E.jsx("td",{children:ni(p.so_tin)}),E.jsxs("td",{className:"ty-trong",children:[E.jsx("span",{className:"thanh-ty-trong",style:{width:`${_}%`}}),E.jsxs("span",{className:"chi-doc",children:[_,"% so với nhóm đầu"]})]})]},p.thread_id)})})]}):E.jsx("p",{className:"muted",children:"Chưa có tin nhóm"}))]})}function cx(o){const e=o.du_lieu,i=e&&typeof e=="object"&&!Array.isArray(e)?e.data?.ts:void 0,r=typeof i=="number"?i:typeof i=="string"&&/^\d+$/.test(i)?Number(i):NaN;return Number.isFinite(r)&&r>0?{ms:r,laGioGhi:!1}:{ms:o.luc,laGioGhi:!0}}function l3(o,e){if(o.thread_id&&o.thread_type?.toLowerCase()==="group")return mx(o.thread_id,e);const i=o.du_lieu;if(i&&typeof i=="object"&&!Array.isArray(i)){const{isSelf:r,data:u}=i,f=u?.dName;if(r!==!0&&typeof f=="string"&&f.trim())return f}return o.thread_id??"—"}const fx="tin_cua_toi",hx=o=>String(o).padStart(2,"0"),Gd=o=>{const e=new Date(o),i=e.toLocaleTimeString("vi-VN",{hour12:!1});return e.toDateString()===new Date().toDateString()?i:`${i} ${hx(e.getDate())}/${hx(e.getMonth()+1)}`};function u3({ds:o,loai:e,uid:i,an:r,onAn:u,tenNhom:f}){const[h,d]=At.useState(null),[m,p]=At.useState(!1),S=At.useRef(null),_=At.useRef(null);At.useEffect(()=>{if(!m)return;const x=y=>{y.target instanceof Node&&!S.current?.contains(y.target)&&p(!1)};return document.addEventListener("pointerdown",x),()=>document.removeEventListener("pointerdown",x)},[m]);const v=new Set(r),M=o.filter(x=>!v.has(x.loai)&&!(v.has(fx)&&i!==null&&x.tu_uid===i)),b=x=>u(v.has(x)?r.filter(y=>y!==x):[...r,x]),N=(x,y)=>E.jsx("button",{type:"button",className:`ev${v.has(x)?"":" on"}`,"aria-pressed":!v.has(x),onClick:()=>b(x),children:y},x);return E.jsxs(E.Fragment,{children:[E.jsxs("div",{className:"dau",children:[E.jsx("h2",{children:"Sự kiện trực tiếp"}),E.jsx("span",{className:"muted",children:M.length===o.length?`${o.length} sự kiện`:`${M.length}/${o.length} sự kiện`}),E.jsx("span",{className:"sp"}),E.jsxs("div",{className:"loc-su-kien",ref:S,onKeyDown:x=>{x.key==="Escape"&&m&&(x.stopPropagation(),p(!1),_.current?.focus())},children:[E.jsxs("button",{type:"button",className:"btn",ref:_,"aria-expanded":m,"aria-haspopup":"dialog",onClick:()=>p(x=>!x),title:r.length?`Đang ẩn ${r.length} mục`:void 0,children:["Lọc",r.length>0&&E.jsx("span",{className:"dem-loc","aria-hidden":"true",children:r.length})]}),m&&E.jsxs("div",{className:"pop-loc noi",role:"dialog","aria-label":"Lọc sự kiện",children:[E.jsx("span",{className:"cac-ev",role:"group","aria-label":"Lọc loại sự kiện",children:e.map(x=>N(x,x))}),N(fx,"Tin của tôi")]})]})]}),E.jsxs("div",{className:"bang",children:[E.jsxs("table",{"aria-label":"Sự kiện",children:[E.jsx("thead",{children:E.jsxs("tr",{children:[E.jsx("th",{style:{width:140},children:"Giờ gửi"}),E.jsx("th",{style:{width:150},children:"Loại"}),E.jsx("th",{style:{width:240},children:"Hội thoại"}),E.jsx("th",{children:"Tóm tắt"})]})}),E.jsx("tbody",{children:M.map((x,y)=>{const U=cx(x),I=l3(x,f);return E.jsxs("tr",{className:"dong-su-kien",onClick:()=>d(x),children:[E.jsx("td",{className:"mono gio",children:U.laGioGhi?E.jsx("i",{title:"giờ ghi",children:Gd(U.ms)}):Gd(U.ms)}),E.jsx("td",{children:E.jsx("code",{children:x.loai})}),E.jsx("td",{className:I===x.thread_id?"mono":void 0,title:x.thread_id?`${x.thread_id} (${x.thread_type??"?"})`:void 0,children:I}),E.jsx("td",{children:x.tom_tat})]},x.so??`${x.luc}-${y}`)})})]}),!M.length&&E.jsx("div",{className:"muted trong",children:"Chưa có sự kiện."})]}),h&&E.jsx("div",{className:"lop mo",onClick:x=>{x.target===x.currentTarget&&d(null)},children:E.jsxs("div",{className:"hop",role:"dialog","aria-modal":"true","aria-label":`Sự kiện ${h.loai}`,children:[E.jsxs("h2",{children:[h.loai," · ",Gd(cx(h).ms)]}),E.jsx("pre",{className:"mono",children:JSON.stringify(h,null,2)}),E.jsx("div",{className:"nut-cuoi",children:E.jsx("button",{type:"button",className:"btn",onClick:()=>d(null),children:"Đóng"})})]})})]})}const cS="autozalo.trangThai",c3=["phoneNumber","phoneNumbers","msg","message"];function f3(){return{v:1,ham:null,form:{},locSuKien:[],cuon:{}}}function h3(){return["127.0.0.1","localhost"].includes(window.location.hostname)}function fS(o){return Object.fromEntries(Object.entries(o).filter(([e])=>!c3.includes(e)))}function dx(o){try{sessionStorage.setItem(cS,JSON.stringify({...o,form:fS(o.form)}))}catch{}}const Vd=o=>!!o&&typeof o=="object"&&!Array.isArray(o);function d3(){try{const o=JSON.parse(sessionStorage.getItem(cS)??"null");if(!Vd(o)||o.v!==1||!(o.ham===null||typeof o.ham=="string"))return null;const{form:e,locSuKien:i,cuon:r}=o;return!Vd(e)||!Object.values(e).every(u=>typeof u=="string")||!Array.isArray(i)||!i.every(u=>typeof u=="string")||!Vd(r)||!Object.values(r).every(u=>typeof u=="number"&&Number.isFinite(u))?null:{v:1,ham:o.ham,form:fS(e),locSuKien:i,cuon:r}}catch{return null}}function kd({id:o,className:e}){return o==="planner"?E.jsx("img",{className:e,src:"./logo-planner.png",alt:"","aria-hidden":"true"}):E.jsx("svg",{className:e,viewBox:"0 0 24 24","aria-hidden":"true",fill:"none",stroke:o==="flowdeck"?"#6366F1":"#0068FF",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round",children:o==="flowdeck"?E.jsxs(E.Fragment,{children:[E.jsx("rect",{x:"2.5",y:"3.5",width:"7",height:"6",rx:"1.8"}),E.jsx("rect",{x:"14.5",y:"3.5",width:"7",height:"6",rx:"1.8"}),E.jsx("rect",{x:"14.5",y:"14.5",width:"7",height:"6",rx:"1.8"}),E.jsx("path",{d:"M9.5 6.5h5"}),E.jsx("path",{d:"M6 9.5v4a4 4 0 0 0 4 4h4.5"})]}):E.jsxs(E.Fragment,{children:[E.jsx("path",{d:"M3.5 7a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H12l-4.5 3.5V17h-1a3 3 0 0 1-3-3z"}),E.jsx("path",{d:"M13 7.2l-2.6 3.6h3.4l-2.6 3.6"})]})})}const p3={assign:o=>window.location.assign(o)},px=[{id:"planner",name:"Product Planner",moTa:"Danh mục · tồn kho · BOM",url:"/"},{id:"flowdeck",name:"FlowDeck",moTa:"Workflow dạng node",url:"/flowdeck/"},{id:"autozalo",name:"AutoZalo",moTa:"Sự kiện Zalo · thống kê",url:"/autozalo/"}];function m3({hienTai:o,truocKhiDi:e}){const[i,r]=At.useState(!1),[u,f]=At.useState(!1),[h,d]=At.useState(""),m=At.useRef(null),p=At.useRef(null),S=At.useId();if(At.useEffect(()=>{if(!i)return;const v=M=>{M.target instanceof Node&&!m.current?.contains(M.target)&&r(!1)};return document.addEventListener("pointerdown",v),m.current?.querySelector('[role="menuitemradio"][aria-checked="true"]')?.focus(),()=>document.removeEventListener("pointerdown",v)},[i]),!h3())return E.jsx("span",{className:"app-switch app-switch--tinh",children:E.jsx(kd,{id:o,className:"app-switch__icon"})});const _=async v=>{if(v.id===o){r(!1);return}if(!u){f(!0),d("");try{await e()}catch(M){d(`Không lưu được thay đổi: ${String(M)}`),f(!1);return}try{await fn.uiSettingsSet({"ui.app":v.id})}catch{}p3.assign(v.url)}};return E.jsxs("div",{className:"app-switch",ref:m,children:[E.jsxs("button",{type:"button",className:"app-switch__nut",ref:p,"aria-haspopup":"menu","aria-expanded":i,"aria-label":`Chuyển ứng dụng (đang ở ${px.find(v=>v.id===o)?.name})`,title:"Chuyển ứng dụng",onClick:()=>r(v=>!v),children:[E.jsx(kd,{id:o,className:"app-switch__icon"}),E.jsx("span",{className:"app-switch__mui","aria-hidden":"true",children:E.jsx("svg",{viewBox:"0 0 24 24",children:E.jsx("path",{d:"M6 9l6 6 6-6"})})})]}),i&&E.jsxs("div",{role:"menu","aria-label":"Chuyển ứng dụng",onKeyDown:v=>{if(v.key==="Escape"&&(r(!1),p.current?.focus(),v.preventDefault()),["ArrowDown","ArrowUp","Home","End"].includes(v.key)){v.preventDefault();const M=Array.from(m.current?.querySelectorAll('[role="menuitemradio"]')??[]),b=M.indexOf(document.activeElement),N=v.key==="Home"?0:v.key==="End"?M.length-1:(b+(v.key==="ArrowDown"?1:-1)+M.length)%M.length;M[N]?.focus()}},children:[px.map(v=>{const M=o===v.id;return E.jsxs("button",{type:"button",role:"menuitemradio","aria-checked":M,disabled:u,"aria-labelledby":`${S}-${v.id}-ten`,"aria-describedby":`${S}-${v.id}-mt`,onClick:()=>{_(v)},children:[E.jsx(kd,{id:v.id,className:"app-switch__icon-nho"}),E.jsxs("span",{className:"app-switch__chu",children:[E.jsx("span",{id:`${S}-${v.id}-ten`,className:"app-switch__ten",children:v.name}),E.jsx("span",{id:`${S}-${v.id}-mt`,className:"app-switch__mo-ta",children:v.moTa})]}),M&&E.jsx("svg",{className:"app-switch__dau",viewBox:"0 0 24 24","aria-hidden":"true",children:E.jsx("path",{d:"M5 12.5l4.5 4.5L19 7.5"})})]},v.id)}),h&&E.jsx("p",{role:"alert",children:h})]})]})}const g3=E.jsx("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:E.jsx("path",{d:"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"})}),_3=E.jsxs("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round","aria-hidden":"true",children:[E.jsx("circle",{cx:"12",cy:"12",r:"4"}),E.jsx("path",{d:"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"})]});function v3({soFileLech:o,truocKhiDi:e,onDongBo:i,onHam:r,onCaiDat:u,nutHamRef:f,nen:h,onDoiNen:d}){return E.jsxs("header",{className:"thanh-tren noi",children:[E.jsx(m3,{hienTai:"autozalo",truocKhiDi:e}),E.jsxs("div",{className:"ten-app",children:[E.jsx("b",{children:"AutoZalo"}),E.jsx("span",{children:"Ghi sự kiện Zalo · thống kê"})]}),E.jsx("span",{className:"sp"}),E.jsx("button",{type:"button",className:"btn",onClick:i,children:"Đồng bộ"}),E.jsx("button",{type:"button",className:"btn",ref:f,onClick:r,title:o>0?`${o} file zca-js lệch so với mốc đã port`:void 0,children:o>0?`Hàm zca-js (${o})`:"Hàm zca-js"}),E.jsx("button",{type:"button",className:"btn",onClick:u,children:"Cài đặt"}),E.jsx("button",{type:"button",className:"btn nut-nen",onClick:d,"aria-label":h==="dark"?"Chuyển sang nền sáng":"Chuyển sang nền tối",title:h==="dark"?"Nền sáng":"Nền tối",children:h==="dark"?_3:g3})]})}const x3=400,S3=2e3;function M3(o,e,i=()=>({})){const r=At.useRef(e),u=At.useRef(i);At.useEffect(()=>{r.current=e,u.current=i}),At.useEffect(()=>{let f=!1,h=!1,d;const m=async()=>{d=void 0,h=!0;try{const S=await sn(o,u.current());f||r.current(S)}catch{}h=!1,f||(d=setTimeout(()=>{m()},document.visibilityState==="visible"?x3:S3))},p=()=>{f||h||document.visibilityState!=="visible"||(clearTimeout(d),m())};return m(),document.addEventListener("visibilitychange",p),()=>{f=!0,clearTimeout(d),document.removeEventListener("visibilitychange",p)}},[o])}const y3=5e3,E3=6e4;function T3(o){const[e,i]=At.useState(null),[r,u]=At.useState(""),f=At.useRef(()=>{}),h=At.useRef(null);At.useEffect(()=>{let m=!0;f.current=()=>{fn.thongKe().then(S=>{m&&(i(S),u(""))},S=>{m&&u(S.message)})},f.current();const p=setInterval(()=>f.current(),E3);return()=>{m=!1,clearInterval(p),h.current!==null&&(clearTimeout(h.current),h.current=null)}},[]);const d=At.useRef(o);return At.useEffect(()=>{d.current!==o&&(d.current=o,h.current===null&&(h.current=setTimeout(()=>{h.current=null,f.current()},y3)))},[o]),{tk:e,loi:r}}const b3=()=>`g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`,A3=500;function Op(o){(o==="dark"||o==="light")&&(document.documentElement.dataset.theme=o)}function R3(){const[o,e]=At.useState(()=>d3()??f3()),[i,r]=At.useState(null),[u,f]=At.useState(""),[h,d]=At.useState({loai:"cho"}),[m,p]=At.useState(0),[S,_]=At.useState(null),[v,M]=At.useState(null),[b,N]=At.useState(""),[x,y]=At.useState([]),[U,I]=At.useState(!1),[L,F]=At.useState(!1),[z,T]=At.useState(!1),[D,J]=At.useState(null),[B,q]=At.useState(!1),[tt,ht]=At.useState(0),{tk:k,loi:at}=T3(tt),[Y,X]=At.useState({}),[ut,it]=At.useState(()=>document.documentElement.dataset.theme==="dark"?"dark":"light"),ft=At.useRef(null),Mt=At.useRef(!1);At.useEffect(()=>{!B&&Mt.current&&(Mt.current=!1,ft.current?.focus())},[B]);const qt=At.useRef(0),ee=At.useRef(null),w=At.useRef(null),[Q,xt]=At.useState({}),[Et,Tt]=At.useState(0),Gt=()=>{xt({}),Tt(kt=>kt+1)};At.useEffect(()=>{dx(o)},[o]);const $t=()=>fn.trangThai().then(kt=>{ee.current=kt.nghe;const ie=kt.chrome&&kt.tab&&kt.dang_nhap&&kt.nghe==="dang_nghe";ie&&w.current===!1&&N(""),w.current=ie,_(kt)},()=>{}),yt=()=>fn.danhMuc().then(kt=>{r(kt),f("")},kt=>f(kt.message));At.useEffect(()=>{yt(),$t(),fn.uiSettings().then(kt=>{const ie=kt.values["ui.theme"];Op(ie),(ie==="dark"||ie==="light")&&it(ie),X(fv(kt.values))},()=>{})},[]),M3("autozalo_poll",kt=>{const ie=kt;ie.events.length&&y(He=>[...[...ie.events].reverse(),...He].slice(0,A3)),ie.events.some(He=>He.loai==="message")&&ht(He=>He+1),qt.current=ie.next,J(ie.dong_bo??null),ie.trang_thai!==ee.current&&(ee.current=ie.trang_thai,$t())},()=>({since:qt.current}));const Nt=i?.ham.find(kt=>kt.ten===o.ham)??null,xe=h.loai==="dang_chay",ge=async kt=>{if(!Nt||xe)return;const{thamSo:ie,loi:He}=gE(Nt.tham_so?vx(Nt.tham_so):[],o.form,Q);if(He){d({loai:"loi",ham:Nt.ten,loi:new Error(He),ms:0});return}const W=b3(),dn=performance.now();d({loai:"dang_chay",ham:Nt.ten,id:W});try{const Ee=await fn.goi({ham:Nt.ten,tham_so:ie,id_goi:W,...kt===void 0?{}:{xac_nhan:kt}});d({loai:"xong",ham:Nt.ten,ketQua:Ee.ket_qua,ms:Math.round(performance.now()-dn)})}catch(Ee){d({loai:"loi",ham:Nt.ten,loi:Ee instanceof Error?Ee:new Error(String(Ee)),ms:Math.round(performance.now()-dn)})}finally{p(Ee=>Ee+1)}},Je=()=>{h.loai==="dang_chay"&&fn.huy(h.id).catch(()=>{})},Oe=async kt=>{if(v)return;M(kt==="ngat"?"ngat":"ket_noi"),N("");const ie={ket_noi:fn.ketNoi,dang_nhap:fn.dangNhap,bat_dau_nghe:fn.batDauNghe,ngat:fn.ngat}[kt];try{await ie()}catch(He){N(He.message)}finally{M(null),$t()}},Ce=S?.cap_nhat?.so_file??0,se=async kt=>{const ie=await fn.uiSettingsSet({"ui.azTenNhom":kt});X("ui.azTenNhom"in ie.values?fv(ie.values):kt)},rn=()=>{Mt.current=!0,q(!1)},$e=()=>{const kt=ut==="dark"?"light":"dark";Op(kt),it(kt),fn.uiSettingsSet({"ui.theme":kt}).catch(()=>{})};return E.jsxs($C,{nen:ut,dungNen:B,children:[E.jsxs("div",{className:"bento",inert:B,children:[E.jsx(v3,{soFileLech:Ce,truocKhiDi:()=>dx(o),onDongBo:()=>T(!0),onHam:()=>q(!0),onCaiDat:()=>I(!0),nutHamRef:ft,nen:ut,onDoiNen:$e}),E.jsxs("div",{className:"o-trai",children:[E.jsx(a3,{tk:k,loi:at}),E.jsx(s3,{tk:k})]}),E.jsx("section",{className:"o-ket-noi noi","aria-label":"Kết nối",children:E.jsx(i3,{tt:S,dangLam:v,loi:b,soDongSuKien:k?.so_dong_su_kien??null,luuSuKien:k?.luu_su_kien??null,onHanhDong:kt=>{Oe(kt)}})}),E.jsx("div",{className:"o-phai",children:E.jsx(o3,{tk:k,tenNhom:Y})}),E.jsx("section",{className:"o-su-kien noi","aria-label":"Sự kiện trực tiếp",children:E.jsx(u3,{ds:x,loai:i?.su_kien.map(kt=>kt.ten)??[],uid:S?.uid??null,an:o.locSuKien,onAn:kt=>e(ie=>({...ie,locSuKien:kt})),tenNhom:Y})})]}),E.jsxs(t3,{mo:B,moc:S?.moc??null,soFileLech:Ce,onDong:rn,onCapNhat:()=>F(!0),children:[E.jsx("aside",{className:"col trai","aria-label":"Danh sách hàm",children:i?E.jsx(ME,{ham:i.ham,chon:o.ham,onChon:kt=>{kt!==o.ham&&Gt(),e(ie=>ie.ham===kt?ie:{...ie,ham:kt,form:{}})},cuon:o.cuon.ds??0,onCuon:kt=>e(ie=>({...ie,cuon:{...ie.cuon,ds:kt}}))}):E.jsx("div",{className:u?"loi":"muted trong",role:u?"alert":void 0,children:u||"Đang tải danh mục…"})}),E.jsx("section",{className:"giua",children:Nt?E.jsx(EE,{ham:Nt,form:o.form,onForm:kt=>{Object.keys(kt).length||Gt(),e(ie=>({...ie,form:kt}))},tep:Q,onTep:(kt,ie)=>xt(He=>{const{[kt]:W,...dn}=He;return ie===null?dn:{...dn,[kt]:ie}}),phienTep:Et,dangChay:xe,onChay:kt=>{ge(kt)},onHuy:Je},Nt.ten):o.ham&&!i?E.jsxs("p",{className:"muted",children:["Đang tải ",o.ham,"…"]}):E.jsx("p",{className:"muted",children:"Chọn một hàm ở cột trái."})}),E.jsx("aside",{className:"col","aria-label":"Kết quả",children:E.jsx(NE,{chay:h,phienNhatKy:m,tienTrinh:D})})]}),U&&E.jsx(lE,{dm:i,cong:S?.cong,onDong:()=>{I(!1),ht(kt=>kt+1)},onDoiKhoa:()=>{yt()},nhom:k?.nhom??[],tenNhom:Y,dangNhap:!!S?.tab&&!!S.dang_nhap,onTenNhom:se}),L&&E.jsx(uE,{onDong:()=>F(!1),onDaKiem:()=>{$t()}}),z&&E.jsx(hE,{onDong:()=>T(!1)})]})}Op(window.__ppSettings?.["ui.theme"]);$y.createRoot(document.getElementById("root")).render(E.jsx(At.StrictMode,{children:E.jsx(R3,{})}));
