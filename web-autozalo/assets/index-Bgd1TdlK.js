(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))s(l);new MutationObserver(l=>{for(const c of l)if(c.type==="childList")for(const h of c.addedNodes)h.tagName==="LINK"&&h.rel==="modulepreload"&&s(h)}).observe(document,{childList:!0,subtree:!0});function i(l){const c={};return l.integrity&&(c.integrity=l.integrity),l.referrerPolicy&&(c.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?c.credentials="include":l.crossOrigin==="anonymous"?c.credentials="omit":c.credentials="same-origin",c}function s(l){if(l.ep)return;l.ep=!0;const c=i(l);fetch(l.href,c)}})();var yd={exports:{}},gl={};var wv;function QE(){if(wv)return gl;wv=1;var r=Symbol.for("react.transitional.element"),e=Symbol.for("react.fragment");function i(s,l,c){var h=null;if(c!==void 0&&(h=""+c),l.key!==void 0&&(h=""+l.key),"key"in l){c={};for(var d in l)d!=="key"&&(c[d]=l[d])}else c=l;return l=c.ref,{$$typeof:r,type:s,key:h,ref:l!==void 0?l:null,props:c}}return gl.Fragment=e,gl.jsx=i,gl.jsxs=i,gl}var Dv;function JE(){return Dv||(Dv=1,yd.exports=QE()),yd.exports}var T=JE(),Md={exports:{}},ce={};var Uv;function $E(){if(Uv)return ce;Uv=1;var r=Symbol.for("react.transitional.element"),e=Symbol.for("react.portal"),i=Symbol.for("react.fragment"),s=Symbol.for("react.strict_mode"),l=Symbol.for("react.profiler"),c=Symbol.for("react.consumer"),h=Symbol.for("react.context"),d=Symbol.for("react.forward_ref"),m=Symbol.for("react.suspense"),p=Symbol.for("react.memo"),S=Symbol.for("react.lazy"),g=Symbol.for("react.activity"),v=Symbol.for("react.view_transition"),M=Symbol.iterator;function b(U){return U===null||typeof U!="object"?null:(U=M&&U[M]||U["@@iterator"],typeof U=="function"?U:null)}var N={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},x=Object.assign,y={};function w(U,Q,xt){this.props=U,this.context=Q,this.refs=y,this.updater=xt||N}w.prototype.isReactComponent={},w.prototype.setState=function(U,Q){if(typeof U!="object"&&typeof U!="function"&&U!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,U,Q,"setState")},w.prototype.forceUpdate=function(U){this.updater.enqueueForceUpdate(this,U,"forceUpdate")};function P(){}P.prototype=w.prototype;function L(U,Q,xt){this.props=U,this.context=Q,this.refs=y,this.updater=xt||N}var z=L.prototype=new P;z.constructor=L,x(z,w.prototype),z.isPureReactComponent=!0;var I=Array.isArray;function E(){}var D={H:null,A:null,T:null,S:null},J=Object.prototype.hasOwnProperty;function F(U,Q,xt){var Et=xt.ref;return{$$typeof:r,type:U,key:Q,ref:Et!==void 0?Et:null,props:xt}}function X(U,Q){return F(U.type,Q,U.props)}function $(U){return typeof U=="object"&&U!==null&&U.$$typeof===r}function lt(U){var Q={"=":"=0",":":"=2"};return"$"+U.replace(/[=:]/g,function(xt){return Q[xt]})}var G=/\/+/g;function et(U,Q){return typeof U=="object"&&U!==null&&U.key!=null?lt(""+U.key):Q.toString(36)}function Y(U){switch(U.status){case"fulfilled":return U.value;case"rejected":throw U.reason;default:switch(typeof U.status=="string"?U.then(E,E):(U.status="pending",U.then(function(Q){U.status==="pending"&&(U.status="fulfilled",U.value=Q)},function(Q){U.status==="pending"&&(U.status="rejected",U.reason=Q)})),U.status){case"fulfilled":return U.value;case"rejected":throw U.reason}}throw U}function q(U,Q,xt,Et,Tt){var Gt=typeof U;(Gt==="undefined"||Gt==="boolean")&&(U=null);var $t=!1;if(U===null)$t=!0;else switch(Gt){case"bigint":case"string":case"number":$t=!0;break;case"object":switch(U.$$typeof){case r:case e:$t=!0;break;case S:return $t=U._init,q($t(U._payload),Q,xt,Et,Tt)}}if($t)return Tt=Tt(U),$t=Et===""?"."+et(U,0):Et,I(Tt)?(xt="",$t!=null&&(xt=$t.replace(G,"$&/")+"/"),q(Tt,Q,xt,"",function(xe){return xe})):Tt!=null&&($(Tt)&&(Tt=X(Tt,xt+(Tt.key==null||U&&U.key===Tt.key?"":(""+Tt.key).replace(G,"$&/")+"/")+$t)),Q.push(Tt)),1;$t=0;var Mt=Et===""?".":Et+":";if(I(U))for(var Nt=0;Nt<U.length;Nt++)Et=U[Nt],Gt=Mt+et(Et,Nt),$t+=q(Et,Q,xt,Gt,Tt);else if(Nt=b(U),typeof Nt=="function")for(U=Nt.call(U),Nt=0;!(Et=U.next()).done;)Et=Et.value,Gt=Mt+et(Et,Nt++),$t+=q(Et,Q,xt,Gt,Tt);else if(Gt==="object"){if(typeof U.then=="function")return q(Y(U),Q,xt,Et,Tt);throw Q=String(U),Error("Objects are not valid as a React child (found: "+(Q==="[object Object]"?"object with keys {"+Object.keys(U).join(", ")+"}":Q)+"). If you meant to render a collection of children, use an array instead.")}return $t}function ct(U,Q,xt){if(U==null)return U;var Et=[],Tt=0;return q(U,Et,"","",function(Gt){return Q.call(xt,Gt,Tt++)}),Et}function at(U){if(U._status===-1){var Q=U._result,xt=Q();xt.then(function(Et){(U._status===0||U._status===-1)&&(U._status=1,U._result=Et,xt.status===void 0&&(xt.status="fulfilled",xt.value=Et))},function(Et){(U._status===0||U._status===-1)&&(U._status=2,U._result=Et,xt.status===void 0&&(xt.status="rejected",xt.reason=Et))}),U._status===-1&&(U._status=0,U._result=xt)}if(U._status===1)return U._result.default;throw U._result}var ht=typeof reportError=="function"?reportError:function(U){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var Q=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof U=="object"&&U!==null&&typeof U.message=="string"?String(U.message):String(U),error:U});if(!window.dispatchEvent(Q))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",U);return}console.error(U)};function yt(U){var Q=D.T,xt={};xt.types=Q!==null?Q.types:null,D.T=xt;try{var Et=U(),Tt=D.S;Tt!==null&&Tt(xt,Et),typeof Et=="object"&&Et!==null&&typeof Et.then=="function"&&Et.then(E,ht)}catch(Gt){ht(Gt)}finally{Q!==null&&xt.types!==null&&(Q.types=xt.types),D.T=Q}}function qt(U){var Q=D.T;if(Q!==null){var xt=Q.types;xt===null?Q.types=[U]:xt.indexOf(U)===-1&&xt.push(U)}else yt(qt.bind(null,U))}var ee={map:ct,forEach:function(U,Q,xt){ct(U,function(){Q.apply(this,arguments)},xt)},count:function(U){var Q=0;return ct(U,function(){Q++}),Q},toArray:function(U){return ct(U,function(Q){return Q})||[]},only:function(U){if(!$(U))throw Error("React.Children.only expected to receive a single React element child.");return U}};return ce.Activity=g,ce.Children=ee,ce.Component=w,ce.Fragment=i,ce.Profiler=l,ce.PureComponent=L,ce.StrictMode=s,ce.Suspense=m,ce.ViewTransition=v,ce.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=D,ce.__COMPILER_RUNTIME={__proto__:null,c:function(U){return D.H.useMemoCache(U)}},ce.addTransitionType=qt,ce.cache=function(U){return function(){return U.apply(null,arguments)}},ce.cacheSignal=function(){return null},ce.cloneElement=function(U,Q,xt){if(U==null)throw Error("The argument must be a React element, but you passed "+U+".");var Et=x({},U.props),Tt=U.key;if(Q!=null)for(Gt in Q.key!==void 0&&(Tt=""+Q.key),Q)!J.call(Q,Gt)||Gt==="key"||Gt==="__self"||Gt==="__source"||Gt==="ref"&&Q.ref===void 0||(Et[Gt]=Q[Gt]);var Gt=arguments.length-2;if(Gt===1)Et.children=xt;else if(1<Gt){for(var $t=Array(Gt),Mt=0;Mt<Gt;Mt++)$t[Mt]=arguments[Mt+2];Et.children=$t}return F(U.type,Tt,Et)},ce.createContext=function(U){return U={$$typeof:h,_currentValue:U,_currentValue2:U,_threadCount:0,Provider:null,Consumer:null},U.Provider=U,U.Consumer={$$typeof:c,_context:U},U},ce.createElement=function(U,Q,xt){var Et,Tt={},Gt=null;if(Q!=null)for(Et in Q.key!==void 0&&(Gt=""+Q.key),Q)J.call(Q,Et)&&Et!=="key"&&Et!=="__self"&&Et!=="__source"&&(Tt[Et]=Q[Et]);var $t=arguments.length-2;if($t===1)Tt.children=xt;else if(1<$t){for(var Mt=Array($t),Nt=0;Nt<$t;Nt++)Mt[Nt]=arguments[Nt+2];Tt.children=Mt}if(U&&U.defaultProps)for(Et in $t=U.defaultProps,$t)Tt[Et]===void 0&&(Tt[Et]=$t[Et]);return F(U,Gt,Tt)},ce.createRef=function(){return{current:null}},ce.forwardRef=function(U){return{$$typeof:d,render:U}},ce.isValidElement=$,ce.lazy=function(U){return{$$typeof:S,_payload:{_status:-1,_result:U},_init:at}},ce.memo=function(U,Q){return{$$typeof:p,type:U,compare:Q===void 0?null:Q}},ce.startTransition=yt,ce.unstable_useCacheRefresh=function(){return D.H.useCacheRefresh()},ce.use=function(U){return D.H.use(U)},ce.useActionState=function(U,Q,xt){return D.H.useActionState(U,Q,xt)},ce.useCallback=function(U,Q){return D.H.useCallback(U,Q)},ce.useContext=function(U){return D.H.useContext(U)},ce.useDebugValue=function(){},ce.useDeferredValue=function(U,Q){return D.H.useDeferredValue(U,Q)},ce.useEffect=function(U,Q){return D.H.useEffect(U,Q)},ce.useEffectEvent=function(U){return D.H.useEffectEvent(U)},ce.useId=function(){return D.H.useId()},ce.useImperativeHandle=function(U,Q,xt){return D.H.useImperativeHandle(U,Q,xt)},ce.useInsertionEffect=function(U,Q){return D.H.useInsertionEffect(U,Q)},ce.useLayoutEffect=function(U,Q){return D.H.useLayoutEffect(U,Q)},ce.useMemo=function(U,Q){return D.H.useMemo(U,Q)},ce.useOptimistic=function(U,Q){return D.H.useOptimistic(U,Q)},ce.useReducer=function(U,Q,xt){return D.H.useReducer(U,Q,xt)},ce.useRef=function(U){return D.H.useRef(U)},ce.useState=function(U){return D.H.useState(U)},ce.useSyncExternalStore=function(U,Q,xt){return D.H.useSyncExternalStore(U,Q,xt)},ce.useTransition=function(){return D.H.useTransition()},ce.version="19.3.1",ce}var Lv;function sm(){return Lv||(Lv=1,Md.exports=$E()),Md.exports}var bt=sm(),Ed={exports:{}},_l={},Td={exports:{}},bd={};var Ov;function tT(){return Ov||(Ov=1,(function(r){function e(Y,q){var ct=Y.length;Y.push(q);t:for(;0<ct;){var at=ct-1>>>1,ht=Y[at];if(0<l(ht,q))Y[at]=q,Y[ct]=ht,ct=at;else break t}}function i(Y){return Y.length===0?null:Y[0]}function s(Y){if(Y.length===0)return null;var q=Y[0],ct=Y.pop();if(ct!==q){Y[0]=ct;t:for(var at=0,ht=Y.length,yt=ht>>>1;at<yt;){var qt=2*(at+1)-1,ee=Y[qt],U=qt+1,Q=Y[U];if(0>l(ee,ct))U<ht&&0>l(Q,ee)?(Y[at]=Q,Y[U]=ct,at=U):(Y[at]=ee,Y[qt]=ct,at=qt);else if(U<ht&&0>l(Q,ct))Y[at]=Q,Y[U]=ct,at=U;else break t}}return q}function l(Y,q){var ct=Y.sortIndex-q.sortIndex;return ct!==0?ct:Y.id-q.id}if(r.unstable_now=void 0,typeof performance=="object"&&typeof performance.now=="function"){var c=performance;r.unstable_now=function(){return c.now()}}else{var h=Date,d=h.now();r.unstable_now=function(){return h.now()-d}}var m=[],p=[],S=1,g=null,v=3,M=!1,b=!1,N=!1,x=!1,y=typeof setTimeout=="function"?setTimeout:null,w=typeof clearTimeout=="function"?clearTimeout:null,P=typeof setImmediate<"u"?setImmediate:null;function L(Y){for(var q=i(p);q!==null;){if(q.callback===null)s(p);else if(q.startTime<=Y)s(p),q.sortIndex=q.expirationTime,e(m,q);else break;q=i(p)}}function z(Y){if(N=!1,L(Y),!b)if(i(m)!==null)b=!0,I||(I=!0,$());else{var q=i(p);q!==null&&et(z,q.startTime-Y)}}var I=!1,E=-1,D=5,J=-1;function F(){return x?!0:!(r.unstable_now()-J<D)}function X(){if(x=!1,I){var Y=r.unstable_now();J=Y;var q=!0;try{t:{b=!1,N&&(N=!1,w(E),E=-1),M=!0;var ct=v;try{e:{for(L(Y),g=i(m);g!==null&&!(g.expirationTime>Y&&F());){var at=g.callback;if(typeof at=="function"){g.callback=null,v=g.priorityLevel;var ht=at(g.expirationTime<=Y);if(Y=r.unstable_now(),typeof ht=="function"){g.callback=ht,L(Y),q=!0;break e}g===i(m)&&s(m),L(Y)}else s(m);g=i(m)}if(g!==null)q=!0;else{var yt=i(p);yt!==null&&et(z,yt.startTime-Y),q=!1}}break t}finally{g=null,v=ct,M=!1}q=void 0}}finally{q?$():I=!1}}}var $;if(typeof P=="function")$=function(){P(X)};else if(typeof MessageChannel<"u"){var lt=new MessageChannel,G=lt.port2;lt.port1.onmessage=X,$=function(){G.postMessage(null)}}else $=function(){y(X,0)};function et(Y,q){E=y(function(){Y(r.unstable_now())},q)}r.unstable_IdlePriority=5,r.unstable_ImmediatePriority=1,r.unstable_LowPriority=4,r.unstable_NormalPriority=3,r.unstable_Profiling=null,r.unstable_UserBlockingPriority=2,r.unstable_cancelCallback=function(Y){Y.callback=null},r.unstable_forceFrameRate=function(Y){0>Y||125<Y?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):D=0<Y?Math.floor(1e3/Y):5},r.unstable_getCurrentPriorityLevel=function(){return v},r.unstable_next=function(Y){switch(v){case 1:case 2:case 3:var q=3;break;default:q=v}var ct=v;v=q;try{return Y()}finally{v=ct}},r.unstable_requestPaint=function(){x=!0},r.unstable_runWithPriority=function(Y,q){switch(Y){case 1:case 2:case 3:case 4:case 5:break;default:Y=3}var ct=v;v=Y;try{return q()}finally{v=ct}},r.unstable_scheduleCallback=function(Y,q,ct){var at=r.unstable_now();switch(typeof ct=="object"&&ct!==null?(ct=ct.delay,ct=typeof ct=="number"&&0<ct?at+ct:at):ct=at,Y){case 1:var ht=-1;break;case 2:ht=250;break;case 5:ht=1073741823;break;case 4:ht=1e4;break;default:ht=5e3}return ht=ct+ht,Y={id:S++,callback:q,priorityLevel:Y,startTime:ct,expirationTime:ht,sortIndex:-1},ct>at?(Y.sortIndex=ct,e(p,Y),i(m)===null&&Y===i(p)&&(N?(w(E),E=-1):N=!0,et(z,ct-at))):(Y.sortIndex=ht,e(m,Y),b||M||(b=!0,I||(I=!0,$()))),Y},r.unstable_shouldYield=F,r.unstable_wrapCallback=function(Y){var q=v;return function(){var ct=v;v=q;try{return Y.apply(this,arguments)}finally{v=ct}}}})(bd)),bd}var Pv;function eT(){return Pv||(Pv=1,Td.exports=tT()),Td.exports}var Ad={exports:{}},Fn={};var Iv;function nT(){if(Iv)return Fn;Iv=1;var r=sm();function e(S){var g="https://react.dev/errors/"+S;if(1<arguments.length){g+="?args[]="+encodeURIComponent(arguments[1]);for(var v=2;v<arguments.length;v++)g+="&args[]="+encodeURIComponent(arguments[v])}return"Minified React error #"+S+"; visit "+g+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function i(){}var s={d:{f:i,r:function(){throw Error(e(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},l=Symbol.for("react.portal"),c=Symbol.for("react.recoverable"),h=Symbol.for("react.optimistic_key");function d(S,g,v){var M=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:l,key:M==null?null:M===h?h:""+M,children:S,containerInfo:g,implementation:v}}var m=r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function p(S,g){if(S==="font")return"";if(typeof g=="string")return g==="use-credentials"?g:""}return Fn.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=s,Fn.browser=function(S){return{$$typeof:c,_reason:S}},Fn.createPortal=function(S,g){var v=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!g||g.nodeType!==1&&g.nodeType!==9&&g.nodeType!==11)throw Error(e(299));return d(S,g,null,v)},Fn.flushSync=function(S){var g=m.T,v=s.p;try{if(m.T=null,s.p=2,S)return S()}finally{m.T=g,s.p=v,s.d.f()}},Fn.preconnect=function(S,g){typeof S=="string"&&(g?(g=g.crossOrigin,g=typeof g=="string"?g==="use-credentials"?g:"":void 0):g=null,s.d.C(S,g))},Fn.prefetchDNS=function(S){typeof S=="string"&&s.d.D(S)},Fn.preinit=function(S,g){if(typeof S=="string"&&g&&typeof g.as=="string"){var v=g.as,M=p(v,g.crossOrigin),b=typeof g.integrity=="string"?g.integrity:void 0,N=typeof g.fetchPriority=="string"?g.fetchPriority:void 0;v==="style"?s.d.S(S,typeof g.precedence=="string"?g.precedence:void 0,{crossOrigin:M,integrity:b,fetchPriority:N}):v==="script"&&s.d.X(S,{crossOrigin:M,integrity:b,fetchPriority:N,nonce:typeof g.nonce=="string"?g.nonce:void 0})}},Fn.preinitModule=function(S,g){if(typeof S=="string")if(typeof g=="object"&&g!==null){if(g.as==null||g.as==="script"){var v=p(g.as,g.crossOrigin);s.d.M(S,{crossOrigin:v,integrity:typeof g.integrity=="string"?g.integrity:void 0,nonce:typeof g.nonce=="string"?g.nonce:void 0,fetchPriority:typeof g.fetchPriority=="string"?g.fetchPriority:void 0})}}else g==null&&s.d.M(S)},Fn.preload=function(S,g){if(typeof S=="string"&&typeof g=="object"&&g!==null&&typeof g.as=="string"){var v=g.as,M=p(v,g.crossOrigin);s.d.L(S,v,{crossOrigin:M,integrity:typeof g.integrity=="string"?g.integrity:void 0,nonce:typeof g.nonce=="string"?g.nonce:void 0,type:typeof g.type=="string"?g.type:void 0,fetchPriority:typeof g.fetchPriority=="string"?g.fetchPriority:void 0,referrerPolicy:typeof g.referrerPolicy=="string"?g.referrerPolicy:void 0,imageSrcSet:typeof g.imageSrcSet=="string"?g.imageSrcSet:void 0,imageSizes:typeof g.imageSizes=="string"?g.imageSizes:void 0,media:typeof g.media=="string"?g.media:void 0})}},Fn.preloadModule=function(S,g){if(typeof S=="string")if(g){var v=p(g.as,g.crossOrigin);s.d.m(S,{as:typeof g.as=="string"&&g.as!=="script"?g.as:void 0,crossOrigin:v,integrity:typeof g.integrity=="string"?g.integrity:void 0,nonce:typeof g.nonce=="string"?g.nonce:void 0,fetchPriority:typeof g.fetchPriority=="string"?g.fetchPriority:void 0})}else s.d.m(S)},Fn.requestFormReset=function(S){s.d.r(S)},Fn.unstable_batchedUpdates=function(S,g){return S(g)},Fn.useFormState=function(S,g,v){return m.H.useFormState(S,g,v)},Fn.useFormStatus=function(){return m.H.useHostTransitionStatus()},Fn.version="19.3.1",Fn}var zv;function iT(){if(zv)return Ad.exports;zv=1;function r(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(r)}catch(e){console.error(e)}}return r(),Ad.exports=nT(),Ad.exports}var Bv;function aT(){if(Bv)return _l;Bv=1;var r=eT(),e=sm(),i=iT();function s(t){var n="https://react.dev/errors/"+t;if(1<arguments.length){n+="?args[]="+encodeURIComponent(arguments[1]);for(var a=2;a<arguments.length;a++)n+="&args[]="+encodeURIComponent(arguments[a])}return"Minified React error #"+t+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function l(t){return!(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)}function c(t){for(var n=t,a=n;a&&!a.alternate;)n=a,(n.flags&4098)!==0&&(t=n.return),a=n.return;for(;n.return;)n=n.return;return n.tag===3?t:null}function h(t){if(t.tag===13){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function d(t){if(t.tag===31){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function m(t){if(c(t)!==t)throw Error(s(188))}function p(t){var n=t.alternate;if(!n){if(n=c(t),n===null)throw Error(s(188));return n!==t?null:t}for(var a=t,o=n;;){var u=a.return;if(u===null)break;var f=u.alternate;if(f===null){if(o=u.return,o!==null){a=o;continue}break}if(u.child===f.child){for(f=u.child;f;){if(f===a)return m(u),t;if(f===o)return m(u),n;f=f.sibling}throw Error(s(188))}if(a.return!==o.return)a=u,o=f;else{for(var _=!1,R=u.child;R;){if(R===a){_=!0,a=u,o=f;break}if(R===o){_=!0,o=u,a=f;break}R=R.sibling}if(!_){for(R=f.child;R;){if(R===a){_=!0,a=f,o=u;break}if(R===o){_=!0,o=f,a=u;break}R=R.sibling}if(!_)throw Error(s(189))}}if(a.alternate!==o)throw Error(s(190))}if(a.tag!==3)throw Error(s(188));return a.stateNode.current===a?t:n}function S(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t;for(t=t.child;t!==null;){if(n=S(t),n!==null)return n;t=t.sibling}return null}function g(t,n,a,o,u,f){for(;t!==null;){if((t.tag===5||t.tag===27||t.tag===6)&&a(t,o,u,f)||(t.tag!==22||t.memoizedState===null)&&(n||t.tag!==5&&t.tag!==27)&&g(t.child,n,a,o,u,f))return!0;t=t.sibling}return!1}function v(t){for(t=t.return;t!==null;){if(t.tag===3||t.tag===5||t.tag===27)return t;t=t.return}return null}function M(t){var n=!1;for(t=t.return;t!==null&&(t.tag===4&&(n=!0),!(t.tag===3||t.tag===5||t.tag===27));)t=t.return;return n}function b(t){var n=[null,null],a=v(t);return a===null||N(n,t,a.child,{foundSelf:!1}),n}function N(t,n,a,o){for(;a!==null;){if(a===n)o.foundSelf=!0;else if(a.tag===5||a.tag===27||a.tag===6){if(o.foundSelf)return t[1]=a,!0;t[0]=a}else if((a.tag!==22||a.memoizedState===null)&&N(t,n,a.child,o))return!0;a=a.sibling}return!1}function x(t){switch(t.tag){case 5:case 27:case 6:return t.stateNode;case 3:return t.stateNode.containerInfo;default:throw Error(s(559))}}var y=null,w=null;function P(t,n,a){return t===a?!0:t===n?(y=t,!0):!1}function L(t,n,a){return t===a?(w=t,!1):t===n?(w!==null&&(y=t),!0):!1}function z(t){if(t===null)return null;do t=t===null?null:t.return;while(t&&t.tag!==5&&t.tag!==27&&t.tag!==3);return t||null}function I(t,n,a){for(var o=0,u=t;u;u=a(u))o++;u=0;for(var f=n;f;f=a(f))u++;for(;0<o-u;)t=a(t),o--;for(;0<u-o;)n=a(n),u--;for(;o--;){if(t===n||n!==null&&t===n.alternate)return t;t=a(t),n=a(n)}return null}var E=Object.assign,D=Symbol.for("react.element"),J=Symbol.for("react.transitional.element"),F=Symbol.for("react.portal"),X=Symbol.for("react.fragment"),$=Symbol.for("react.strict_mode"),lt=Symbol.for("react.profiler"),G=Symbol.for("react.consumer"),et=Symbol.for("react.context"),Y=Symbol.for("react.forward_ref"),q=Symbol.for("react.suspense"),ct=Symbol.for("react.suspense_list"),at=Symbol.for("react.memo"),ht=Symbol.for("react.lazy"),yt=Symbol.for("react.activity"),qt=Symbol.for("react.legacy_hidden"),ee=Symbol.for("react.memo_cache_sentinel"),U=Symbol.for("react.view_transition"),Q=Symbol.for("react.recoverable"),xt=Symbol.iterator;function Et(t){return t===null||typeof t!="object"?null:(t=xt&&t[xt]||t["@@iterator"],typeof t=="function"?t:null)}var Tt=Symbol.for("react.client.reference");function Gt(t){if(t==null)return null;if(typeof t=="function")return t.$$typeof===Tt?null:t.displayName||t.name||null;if(typeof t=="string")return t;switch(t){case X:return"Fragment";case lt:return"Profiler";case $:return"StrictMode";case q:return"Suspense";case ct:return"SuspenseList";case yt:return"Activity";case U:return"ViewTransition"}if(typeof t=="object")switch(t.$$typeof){case F:return"Portal";case et:return t.displayName||"Context";case G:return(t._context.displayName||"Context")+".Consumer";case Y:var n=t.render;return t=t.displayName,t||(t=n.displayName||n.name||"",t=t!==""?"ForwardRef("+t+")":"ForwardRef"),t;case at:return n=t.displayName||null,n!==null?n:Gt(t.type)||"Memo";case ht:n=t._payload,t=t._init;try{return Gt(t(n))}catch{}}return null}var $t=Array.isArray,Mt=e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Nt=i.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,xe={pending:!1,data:null,method:null,action:null},ge=[],Je=-1;function Oe(t){return{current:t}}function Ce(t){0>Je||(t.current=ge[Je],ge[Je]=null,Je--)}function se(t,n){Je++,ge[Je]=t.current,t.current=n}var rn=Oe(null),$e=Oe(null),kt=Oe(null),ie=Oe(null);function He(t,n){switch(se(kt,n),se($e,t),se(rn,null),n.nodeType){case 9:case 11:t=(t=n.documentElement)&&(t=t.namespaceURI)?F_(t):0;break;default:if(t=n.tagName,n=n.namespaceURI)n=F_(n),t=H_(n,t);else switch(t){case"svg":t=1;break;case"math":t=2;break;default:t=0}}Ce(rn),se(rn,t)}function W(){Ce(rn),Ce($e),Ce(kt)}function dn(t){var n=t.memoizedState;n!==null&&(Yr._currentValue=n.memoizedState,se(ie,t)),n=rn.current;var a=H_(n,t.type);n!==a&&(se($e,t),se(rn,a))}function Ee(t){$e.current===t&&(Ce(rn),Ce($e)),ie.current===t&&(Ce(ie),Yr._currentValue=xe)}var je,Bt;function Ke(t){if(je===void 0)try{throw Error()}catch(a){var n=a.stack.trim().match(/\n( *(at )?)/);je=n&&n[1]||"",Bt=-1<a.stack.indexOf(`
    at`)?" (<anonymous>)":-1<a.stack.indexOf("@")?"@unknown:0:0":""}return`
`+je+t+Bt}var ne=!1;function le(t,n){if(!t||ne)return"";ne=!0;var a=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var o={DetermineComponentFrameRoot:function(){try{if(n){var vt=function(){throw Error()};if(Object.defineProperty(vt.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(vt,[])}catch(Ht){var j=Ht}Reflect.construct(t,[],vt)}else{try{vt.call()}catch(Ht){j=Ht}vt=!1;try{var rt=Object.getOwnPropertyDescriptor(t.prototype,"props");Object.defineProperty(t.prototype,"props",{configurable:!0,set:function(){throw Error()}}),vt=!0,new t}finally{vt&&(rt!==void 0?Object.defineProperty(t.prototype,"props",rt):delete t.prototype.props)}}}else{try{throw Error()}catch(Ht){j=Ht}(vt=t())&&typeof vt.catch=="function"&&vt.catch(function(){})}}catch(Ht){if(Ht&&j&&typeof Ht.stack=="string")return[Ht.stack,j.stack]}return[null,null]}};o.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var u=Object.getOwnPropertyDescriptor(o.DetermineComponentFrameRoot,"name");u&&u.configurable&&Object.defineProperty(o.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var f=o.DetermineComponentFrameRoot(),_=f[0],R=f[1];if(_&&R){var B=_.split(`
`),Z=R.split(`
`);for(u=o=0;o<B.length&&!B[o].includes("DetermineComponentFrameRoot");)o++;for(;u<Z.length&&!Z[u].includes("DetermineComponentFrameRoot");)u++;if(o===B.length||u===Z.length)for(o=B.length-1,u=Z.length-1;1<=o&&0<=u&&B[o]!==Z[u];)u--;for(;1<=o&&0<=u;o--,u--)if(B[o]!==Z[u]){if(o!==1||u!==1)do if(o--,u--,0>u||B[o]!==Z[u]){var ot=`
`+B[o].replace(" at new "," at ");return t.displayName&&ot.includes("<anonymous>")&&(ot=ot.replace("<anonymous>",t.displayName)),ot}while(1<=o&&0<=u);break}}}finally{ne=!1,Error.prepareStackTrace=a}return(a=t?t.displayName||t.name:"")?Ke(a):""}function O(t,n){switch(t.tag){case 26:case 27:case 5:return Ke(t.type);case 16:return Ke("Lazy");case 13:return t.child!==n&&n!==null?Ke("Suspense Fallback"):Ke("Suspense");case 19:return Ke("SuspenseList");case 0:case 15:return le(t.type,!1);case 11:return le(t.type.render,!1);case 1:return le(t.type,!0);case 31:return Ke("Activity");case 30:return Ke("ViewTransition");default:return""}}function A(t){try{var n="",a=null;do n+=O(t,a),a=t,t=t.return;while(t);return n}catch(o){return`
Error generating stack: `+o.message+`
`+o.stack}}var nt=Object.prototype.hasOwnProperty,Rt=r.unstable_scheduleCallback,St=r.unstable_cancelCallback,Ut=r.unstable_shouldYield,It=r.unstable_requestPaint,dt=r.unstable_now,gt=r.unstable_getCurrentPriorityLevel,Lt=r.unstable_ImmediatePriority,H=r.unstable_UserBlockingPriority,mt=r.unstable_NormalPriority,pt=r.unstable_LowPriority,Ot=r.unstable_IdlePriority,Ct=r.log,Pt=r.unstable_setDisableYieldValue,Jt=null,ae=null;function At(t){if(typeof Ct=="function"&&Pt(t),ae&&typeof ae.setStrictMode=="function")try{ae.setStrictMode(Jt,t)}catch{}}var Yt=Math.clz32?Math.clz32:Ie,de=Math.log,Vt=Math.LN2;function Ie(t){return t>>>=0,t===0?32:31-(de(t)/Vt|0)|0}var on=256,si=262144,As=4194304;function Ui(t){var n=t&42;if(n!==0)return n;switch(t&-t){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return t&-t;case 262144:case 524288:case 1048576:case 2097152:return t&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return t&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return t}}function rr(t,n,a){var o=t.pendingLanes;if(o===0)return 0;var u=0,f=t.suspendedLanes,_=t.pingedLanes;t=t.warmLanes;var R=o&134217727;return R!==0?(o=R&~f,o!==0?u=Ui(o):(_&=R,_!==0?u=Ui(_):a||(a=R&~t,a!==0&&(u=Ui(a))))):(R=o&~f,R!==0?u=Ui(R):_!==0?u=Ui(_):a||(a=o&~t,a!==0&&(u=Ui(a)))),u===0?0:n!==0&&n!==u&&(n&f)===0&&(f=u&-u,a=n&-n,f>=a||f===32&&(a&4194048)!==0)?n:u}function Ba(t,n){return(t.pendingLanes&~(t.suspendedLanes&~t.pingedLanes)&n)===0}function Eo(t,n){(n&8)!==0&&(n|=n&32);var a=t.entangledLanes;if(a!==0)for(t=t.entanglements,a&=n;0<a;){var o=31-Yt(a),u=1<<o;n|=t[o],a&=~u}return n}function fa(t,n){switch(t){case 1:case 2:case 4:case 8:case 64:return n+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function or(){var t=As;return As<<=1,(As&62914560)===0&&(As=4194304),t}function lr(t){for(var n=[],a=0;31>a;a++)n.push(t);return n}function Fa(t,n){t.pendingLanes|=n,n!==268435456&&(t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0)}function ur(t,n,a,o,u,f){var _=t.pendingLanes;t.pendingLanes=a,t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0,t.expiredLanes&=a,t.entangledLanes&=a,t.errorRecoveryDisabledLanes&=a,t.shellSuspendCounter=0;var R=t.entanglements,B=t.expirationTimes,Z=t.hiddenUpdates;for(a=_&~a;0<a;){var ot=31-Yt(a),vt=1<<ot;R[ot]=0,B[ot]=-1;var j=Z[ot];if(j!==null)for(Z[ot]=null,ot=0;ot<j.length;ot++){var rt=j[ot];rt!==null&&(rt.lane&=-536870913)}a&=~vt}o!==0&&To(t,o,0),f!==0&&u===0&&t.tag!==0&&(t.suspendedLanes|=f&~(_&~n))}function To(t,n,a){t.pendingLanes|=n,t.suspendedLanes&=~n;var o=31-Yt(n);t.entangledLanes|=n,t.entanglements[o]=t.entanglements[o]|1073741824|a&261930}function bo(t,n){var a=t.entangledLanes|=n;for(t=t.entanglements;a;){var o=31-Yt(a),u=1<<o;u&n|t[o]&n&&(t[o]|=n),a&=~u}}function Ha(t,n){var a=n&-n;return a=(a&42)!==0?1:Ao(a),(a&(t.suspendedLanes|n))!==0?0:a}function Ao(t){switch(t){case 2:t=1;break;case 8:t=4;break;case 32:t=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:t=128;break;case 268435456:t=134217728;break;default:t=0}return t}function cr(t){return t&=-t,2<t?8<t?(t&134217727)!==0?32:268435456:8:2}function Ro(){var t=Nt.p;return t!==0?t:(t=window.event,t===void 0?32:Ev(t.type))}function Bl(t,n){var a=Nt.p;try{return Nt.p=t,n()}finally{Nt.p=a}}var Li=Math.random().toString(36).slice(2),Tn="__reactFiber$"+Li,Ln="__reactProps$"+Li,C="__reactContainer$"+Li,V="__reactEvents$"+Li,ut="__reactListeners$"+Li,it="__reactHandles$"+Li,st="__reactResources$"+Li,wt="__reactMarker$"+Li,Wt="__reactLoad$"+Li;function Dt(t){delete t[Tn],delete t[Ln],delete t[ut],delete t[it]}function Ft(t){var n;if(n=t[Tn])return n;for(var a=t.parentNode;a;){if(n=a[C]||a[Tn]){if(a=n.alternate,n.child!==null||a!==null&&a.child!==null)for(t=iv(t);t!==null;){if(a=t[Tn])return a;t=iv(t)}return n}t=a,a=t.parentNode}return null}function Kt(t){if(t=t[Tn]||t[C]){var n=t.tag;if(n===5||n===6||n===13||n===31||n===26||n===27||n===3)return t}return null}function re(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t.stateNode;throw Error(s(33))}function pe(t){var n=t[st];return n||(n=t[st]={hoistableStyles:new Map,hoistableScripts:new Map}),n}function zt(t){t[wt]=!0}function ye(t){t[Wt]=void 0}var ln=new Set,ke={};function Ne(t,n){un(t,n),un(t+"Capture",n)}function un(t,n){for(ke[t]=n,t=0;t<n.length;t++)ln.add(n[t])}var Zt=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),Cn={},Ue={};function ha(t){return nt.call(Ue,t)?!0:nt.call(Cn,t)?!1:Zt.test(t)?Ue[t]=!0:(Cn[t]=!0,!1)}var ue=!1;function Rs(){var t=ue;return ue=!1,t}function ri(t,n,a){if(ha(n))if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":t.removeAttribute(n);return;case"boolean":var o=n.toLowerCase().slice(0,5);if(o!=="data-"&&o!=="aria-"){t.removeAttribute(n);return}}t.setAttribute(n,a)}}function _i(t,n,a){if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(n);return}t.setAttribute(n,a)}}function me(t,n,a,o){if(o===null)t.removeAttribute(a);else{switch(typeof o){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(a);return}t.setAttributeNS(n,a,o)}}function ze(t){switch(typeof t){case"bigint":case"boolean":case"number":case"string":case"undefined":return t;case"object":return t;default:return""}}function Zn(t){var n=t.type;return(t=t.nodeName)&&t.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function nn(t,n,a){var o=Object.getOwnPropertyDescriptor(t.constructor.prototype,n);if(!t.hasOwnProperty(n)&&typeof o<"u"&&typeof o.get=="function"&&typeof o.set=="function"){var u=o.get,f=o.set;return Object.defineProperty(t,n,{configurable:!0,get:function(){return u.call(this)},set:function(_){a=""+_,f.call(this,_)}}),Object.defineProperty(t,n,{enumerable:o.enumerable}),{getValue:function(){return a},setValue:function(_){a=""+_},stopTracking:function(){t._valueTracker=null,delete t[n]}}}}function pn(t){if(!t._valueTracker){var n=Zn(t)?"checked":"value";t._valueTracker=nn(t,n,""+t[n])}}function vi(t){if(!t)return!1;var n=t._valueTracker;if(!n)return!0;var a=n.getValue(),o="";return t&&(o=Zn(t)?t.checked?"true":"false":t.value),t=o,t!==a?(n.setValue(t),!0):!1}var Fl=/[\n"\\]/g;function xi(t){return t.replace(Fl,function(n){return"\\"+n.charCodeAt(0).toString(16)+" "})}function Qc(t,n,a,o,u,f,_,R){t.name="",_!=null&&typeof _!="function"&&typeof _!="symbol"&&typeof _!="boolean"?t.type=_:t.removeAttribute("type"),n!=null?_==="number"?(n===0&&t.value===""||t.value!=n)&&(t.value=""+ze(n)):t.value!==""+ze(n)&&(t.value=""+ze(n)):_!=="submit"&&_!=="reset"||t.removeAttribute("value"),n!=null?_==="number"&&t.value==n?Jc(t,ze(t.value)):Jc(t,ze(n)):a!=null?Jc(t,ze(a)):o!=null&&t.removeAttribute("value"),u==null&&f!=null&&(t.defaultChecked=!!f),u!=null&&(t.checked=u&&typeof u!="function"&&typeof u!="symbol"),R!=null&&typeof R!="function"&&typeof R!="symbol"&&typeof R!="boolean"?t.name=""+ze(R):t.removeAttribute("name")}function Cm(t,n,a,o,u,f,_,R){if(f!=null&&typeof f!="function"&&typeof f!="symbol"&&typeof f!="boolean"&&(t.type=f),n!=null||a!=null){if(!(f!=="submit"&&f!=="reset"||n!=null)){pn(t);return}a=a!=null?""+ze(a):"",n=n!=null?""+ze(n):a,R||n===t.value||(t.value=n),t.defaultValue=n}o=o??u,o=typeof o!="function"&&typeof o!="symbol"&&!!o,t.checked=R?t.checked:!!o,t.defaultChecked=!!o,_!=null&&typeof _!="function"&&typeof _!="symbol"&&typeof _!="boolean"&&(t.name=_),pn(t)}function Jc(t,n){t.defaultValue!==""+n&&(t.defaultValue=""+n)}function fr(t,n,a,o){if(t=t.options,n){n={};for(var u=0;u<a.length;u++)n["$"+a[u]]=!0;for(a=0;a<t.length;a++)u=n.hasOwnProperty("$"+t[a].value),t[a].selected!==u&&(t[a].selected=u),u&&o&&(t[a].defaultSelected=!0)}else{for(a=""+ze(a),n=null,u=0;u<t.length;u++){if(t[u].value===a){t[u].selected=!0,o&&(t[u].defaultSelected=!0);return}n!==null||t[u].disabled||(n=t[u])}n!==null&&(n.selected=!0)}}function Nm(t,n,a){if(n!=null&&(n=""+ze(n),n!==t.value&&(t.value=n),a==null)){t.defaultValue!==n&&(t.defaultValue=n);return}t.defaultValue=a!=null?""+ze(a):""}function wm(t,n,a,o){if(n==null){if(o!=null){if(a!=null)throw Error(s(92));if($t(o)){if(1<o.length)throw Error(s(93));o=o[0]}a=o}a==null&&(a=""),n=a}a=ze(n),t.defaultValue=a,o=t.textContent,o===a&&o!==""&&o!==null&&(t.value=o),pn(t)}function hr(t,n){if(n){var a=t.firstChild;if(a&&a===t.lastChild&&a.nodeType===3){a.nodeValue=n;return}}t.textContent=n}var xy=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function Dm(t,n,a){var o=n.indexOf("--")===0;a==null||typeof a=="boolean"||a===""?o?t.setProperty(n,""):n==="float"?t.cssFloat="":t[n]="":o?t.setProperty(n,a):typeof a!="number"||a===0||xy.has(n)?n==="float"?t.cssFloat=a:t[n]=(""+a).trim():t[n]=a+"px"}function Um(t,n,a){if(n!=null&&typeof n!="object")throw Error(s(62));if(t=t.style,a!=null){for(var o in a)!a.hasOwnProperty(o)||n!=null&&n.hasOwnProperty(o)||(o.indexOf("--")===0?t.setProperty(o,""):o==="float"?t.cssFloat="":t[o]="",ue=!0);for(var u in n)o=n[u],n.hasOwnProperty(u)&&a[u]!==o&&(Dm(t,u,o),ue=!0)}else for(var f in n)n.hasOwnProperty(f)&&Dm(t,f,n[f])}function $c(t){if(t.indexOf("-")===-1)return!1;switch(t){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var Sy=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),yy=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function Hl(t){return yy.test(""+t)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":t}function qi(){}var tf=null;function ef(t){return t=t.target||t.srcElement||window,t.correspondingUseElement&&(t=t.correspondingUseElement),t.nodeType===3?t.parentNode:t}var dr=null,pr=null;function Lm(t){var n=Kt(t);if(n&&(t=n.stateNode)){var a=t[Ln]||null;t:switch(t=n.stateNode,n.type){case"input":if(Qc(t,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name),n=a.name,a.type==="radio"&&n!=null){for(a=t;a.parentNode;)a=a.parentNode;for(a=a.querySelectorAll('input[name="'+xi(""+n)+'"][type="radio"]'),n=0;n<a.length;n++){var o=a[n];if(o!==t&&o.form===t.form){var u=o[Ln]||null;if(!u)throw Error(s(90));Qc(o,u.value,u.defaultValue,u.defaultValue,u.checked,u.defaultChecked,u.type,u.name)}}for(n=0;n<a.length;n++)o=a[n],o.form===t.form&&vi(o)}break t;case"textarea":Nm(t,a.value,a.defaultValue);break t;case"select":n=a.value,n!=null&&fr(t,!!a.multiple,n,!1)}}}var nf=!1;function Om(t,n,a){if(nf)return t(n,a);nf=!0;try{var o=t(n);return o}finally{if(nf=!1,(dr!==null||pr!==null)&&(Hu(),dr&&(n=dr,t=pr,pr=dr=null,Lm(n),t)))for(n=0;n<t.length;n++)Lm(t[n])}}function Co(t,n){var a=t.stateNode;if(a===null)return null;var o=a[Ln]||null;if(o===null)return null;a=o[n];t:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(o=!o.disabled)||(t=t.type,o=!(t==="button"||t==="input"||t==="select"||t==="textarea")),t=!o;break t;default:t=!1}if(t)return null;if(a&&typeof a!="function")throw Error(s(231,n,typeof a));return a}var da=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),af=!1;if(da)try{var No={};Object.defineProperty(No,"passive",{get:function(){af=!0}}),window.addEventListener("test",No,No),window.removeEventListener("test",No,No)}catch{af=!1}var Ga=null,sf=null,Gl=null;function Pm(){if(Gl)return Gl;var t,n=sf,a=n.length,o,u="value"in Ga?Ga.value:Ga.textContent,f=u.length;for(t=0;t<a&&n[t]===u[t];t++);var _=a-t;for(o=1;o<=_&&n[a-o]===u[f-o];o++);return Gl=u.slice(t,1<o?1-o:void 0)}function Vl(t){var n=t.keyCode;return"charCode"in t?(t=t.charCode,t===0&&n===13&&(t=13)):t=n,t===10&&(t=13),32<=t||t===13?t:0}function kl(){return!0}function Im(){return!1}function Xn(t){function n(a,o,u,f,_){this._reactName=a,this._targetInst=u,this.type=o,this.nativeEvent=f,this.target=_,this.currentTarget=null;for(var R in t)t.hasOwnProperty(R)&&(a=t[R],this[R]=a?a(f):f[R]);return this.isDefaultPrevented=(f.defaultPrevented!=null?f.defaultPrevented:f.returnValue===!1)?kl:Im,this.isPropagationStopped=Im,this}return E(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=kl)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=kl)},persist:function(){},isPersistent:kl}),n}var Va={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(t){return t.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Xl=Xn(Va),wo=E({},Va,{view:0,detail:0}),My=Xn(wo),rf,of,Do,ql=E({},wo,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:uf,button:0,buttons:0,relatedTarget:function(t){return t.relatedTarget===void 0?t.fromElement===t.srcElement?t.toElement:t.fromElement:t.relatedTarget},movementX:function(t){return"movementX"in t?t.movementX:(t!==Do&&(Do&&t.type==="mousemove"?(rf=t.screenX-Do.screenX,of=t.screenY-Do.screenY):of=rf=0,Do=t),rf)},movementY:function(t){return"movementY"in t?t.movementY:of}}),zm=Xn(ql),Ey=E({},ql,{dataTransfer:0}),Ty=Xn(Ey),by=E({},wo,{relatedTarget:0}),lf=Xn(by),Ay=E({},Va,{animationName:0,elapsedTime:0,pseudoElement:0}),Ry=Xn(Ay),Cy=E({},Va,{clipboardData:function(t){return"clipboardData"in t?t.clipboardData:window.clipboardData}}),Ny=Xn(Cy),wy=E({},Va,{data:0}),Bm=Xn(wy),Dy={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Uy={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Ly={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function Oy(t){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(t):(t=Ly[t])?!!n[t]:!1}function uf(){return Oy}var Py=E({},wo,{key:function(t){if(t.key){var n=Dy[t.key]||t.key;if(n!=="Unidentified")return n}return t.type==="keypress"?(t=Vl(t),t===13?"Enter":String.fromCharCode(t)):t.type==="keydown"||t.type==="keyup"?Uy[t.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:uf,charCode:function(t){return t.type==="keypress"?Vl(t):0},keyCode:function(t){return t.type==="keydown"||t.type==="keyup"?t.keyCode:0},which:function(t){return t.type==="keypress"?Vl(t):t.type==="keydown"||t.type==="keyup"?t.keyCode:0}}),Iy=Xn(Py),zy=E({},ql,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Fm=Xn(zy),By=E({},Va,{submitter:0}),Fy=Xn(By),Hy=E({},wo,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:uf}),Gy=Xn(Hy),Vy=E({},Va,{propertyName:0,elapsedTime:0,pseudoElement:0}),ky=Xn(Vy),Xy=E({},ql,{deltaX:function(t){return"deltaX"in t?t.deltaX:"wheelDeltaX"in t?-t.wheelDeltaX:0},deltaY:function(t){return"deltaY"in t?t.deltaY:"wheelDeltaY"in t?-t.wheelDeltaY:"wheelDelta"in t?-t.wheelDelta:0},deltaZ:0,deltaMode:0}),qy=Xn(Xy),Wy=E({},Va,{newState:0,oldState:0,source:0}),Yy=Xn(Wy),jy=[9,13,27,32],cf=da&&"CompositionEvent"in window,Uo=null;da&&"documentMode"in document&&(Uo=document.documentMode);var Ky=da&&"TextEvent"in window&&!Uo,Hm=da&&(!cf||Uo&&8<Uo&&11>=Uo),Gm=" ",Vm=!1;function km(t,n){switch(t){case"keyup":return jy.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Xm(t){return t=t.detail,typeof t=="object"&&"data"in t?t.data:null}var mr=!1;function Zy(t,n){switch(t){case"compositionend":return Xm(n);case"keypress":return n.which!==32?null:(Vm=!0,Gm);case"textInput":return t=n.data,t===Gm&&Vm?null:t;default:return null}}function Qy(t,n){if(mr)return t==="compositionend"||!cf&&km(t,n)?(t=Pm(),Gl=sf=Ga=null,mr=!1,t):null;switch(t){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Hm&&n.locale!=="ko"?null:n.data;default:return null}}var Jy={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function qm(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n==="input"?!!Jy[t.type]:n==="textarea"}function Wm(t,n,a,o){dr?pr?pr.push(o):pr=[o]:dr=o,n=Wu(n,"onChange"),0<n.length&&(a=new Xl("onChange","change",null,a,o),t.push({event:a,listeners:n}))}var Lo=null,Oo=null;function $y(t){L_(t,0)}function Wl(t){var n=re(t);if(vi(n))return t}function Ym(t,n){if(t==="change")return n}var jm=!1;if(da){var ff;if(da){var hf="oninput"in document;if(!hf){var Km=document.createElement("div");Km.setAttribute("oninput","return;"),hf=typeof Km.oninput=="function"}ff=hf}else ff=!1;jm=ff&&(!document.documentMode||9<document.documentMode)}function Zm(){Lo&&(Lo.detachEvent("onpropertychange",Qm),Oo=Lo=null)}function Qm(t){if(t.propertyName==="value"&&Wl(Oo)){var n=[];Wm(n,Oo,t,ef(t)),Om($y,n)}}function tM(t,n,a){t==="focusin"?(Zm(),Lo=n,Oo=a,Lo.attachEvent("onpropertychange",Qm)):t==="focusout"&&Zm()}function eM(t){if(t==="selectionchange"||t==="keyup"||t==="keydown")return Wl(Oo)}function nM(t,n){if(t==="click")return Wl(n)}function iM(t,n){if(t==="input"||t==="change")return Wl(n)}function aM(t,n){return t===n&&(t!==0||1/t===1/n)||t!==t&&n!==n}var oi=typeof Object.is=="function"?Object.is:aM;function Po(t,n){if(oi(t,n))return!0;if(typeof t!="object"||t===null||typeof n!="object"||n===null)return!1;var a=Object.keys(t),o=Object.keys(n);if(a.length!==o.length)return!1;for(o=0;o<a.length;o++){var u=a[o];if(!nt.call(n,u)||!oi(t[u],n[u]))return!1}return!0}function df(t){if(t=t||(typeof document<"u"?document:void 0),typeof t>"u")return null;try{return t.activeElement||t.body}catch{return t.body}}function Jm(t){for(;t&&t.firstChild;)t=t.firstChild;return t}function $m(t,n){var a=Jm(t);t=0;for(var o;a;){if(a.nodeType===3){if(o=t+a.textContent.length,t<=n&&o>=n)return{node:a,offset:n-t};t=o}t:{for(;a;){if(a.nextSibling){a=a.nextSibling;break t}a=a.parentNode}a=void 0}a=Jm(a)}}function tg(t,n){return t&&n?t===n?!0:t&&t.nodeType===3?!1:n&&n.nodeType===3?tg(t,n.parentNode):"contains"in t?t.contains(n):t.compareDocumentPosition?!!(t.compareDocumentPosition(n)&16):!1:!1}function eg(t){t=t!=null&&t.ownerDocument!=null&&t.ownerDocument.defaultView!=null?t.ownerDocument.defaultView:window;for(var n=df(t.document);n instanceof t.HTMLIFrameElement;){try{var a=typeof n.contentWindow.location.href=="string"}catch{a=!1}if(a)t=n.contentWindow;else break;n=df(t.document)}return n}function pf(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n&&(n==="input"&&(t.type==="text"||t.type==="search"||t.type==="tel"||t.type==="url"||t.type==="password")||n==="textarea"||t.contentEditable==="true")}var sM=da&&"documentMode"in document&&11>=document.documentMode,gr=null,mf=null,Io=null,gf=!1;function ng(t,n,a){var o=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;gf||gr==null||gr!==df(o)||(o=gr,"selectionStart"in o&&pf(o)?o={start:o.selectionStart,end:o.selectionEnd}:(o=(o.ownerDocument&&o.ownerDocument.defaultView||window).getSelection(),o={anchorNode:o.anchorNode,anchorOffset:o.anchorOffset,focusNode:o.focusNode,focusOffset:o.focusOffset}),Io&&Po(Io,o)||(Io=o,o=Wu(mf,"onSelect"),0<o.length&&(n=new Xl("onSelect","select",null,n,a),t.push({event:n,listeners:o}),n.target=gr)))}function Cs(t,n){var a={};return a[t.toLowerCase()]=n.toLowerCase(),a["Webkit"+t]="webkit"+n,a["Moz"+t]="moz"+n,a}var _r={animationend:Cs("Animation","AnimationEnd"),animationiteration:Cs("Animation","AnimationIteration"),animationstart:Cs("Animation","AnimationStart"),transitionrun:Cs("Transition","TransitionRun"),transitionstart:Cs("Transition","TransitionStart"),transitioncancel:Cs("Transition","TransitionCancel"),transitionend:Cs("Transition","TransitionEnd")},_f={},ig={};da&&(ig=document.createElement("div").style,"AnimationEvent"in window||(delete _r.animationend.animation,delete _r.animationiteration.animation,delete _r.animationstart.animation),"TransitionEvent"in window||delete _r.transitionend.transition);function Ns(t){if(_f[t])return _f[t];if(!_r[t])return t;var n=_r[t],a;for(a in n)if(n.hasOwnProperty(a)&&a in ig)return _f[t]=n[a];return t}var ag=Ns("animationend"),sg=Ns("animationiteration"),rg=Ns("animationstart"),rM=Ns("transitionrun"),oM=Ns("transitionstart"),lM=Ns("transitioncancel"),og=Ns("transitionend"),lg=new Map,vf="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");vf.push("scrollEnd");function Oi(t,n){lg.set(t,n),Ne(n,[t])}var uM=0;function pa(t,n){if(t.name!=null&&t.name!=="auto")return t.name;if(n.autoName!==null)return n.autoName;t=Bi.identifierPrefix;var a=uM++;return t="_"+t+"t_"+a.toString(32)+"_",n.autoName=t}function ug(t){if(t==null||typeof t=="string")return t;var n=null,a=zr;if(a!==null)for(var o=0;o<a.length;o++){var u=t[a[o]];if(u!=null){if(u==="none")return"none";n=n==null?u:n+(" "+u)}}return n??t.default}function ma(t,n){return t=ug(t),n=ug(n),n==null?t==="auto"?null:t:n==="auto"?null:n}var Yl=typeof reportError=="function"?reportError:function(t){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var n=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof t=="object"&&t!==null&&typeof t.message=="string"?String(t.message):String(t),error:t});if(!window.dispatchEvent(n))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",t);return}console.error(t)},Si=[],vr=0,xf=0;function jl(){for(var t=vr,n=xf=vr=0;n<t;){var a=Si[n];Si[n++]=null;var o=Si[n];Si[n++]=null;var u=Si[n];Si[n++]=null;var f=Si[n];if(Si[n++]=null,o!==null&&u!==null){var _=o.pending;_===null?u.next=u:(u.next=_.next,_.next=u),o.pending=u}f!==0&&cg(a,u,f)}}function Kl(t,n,a,o){Si[vr++]=t,Si[vr++]=n,Si[vr++]=a,Si[vr++]=o,xf|=o,t.lanes|=o,t=t.alternate,t!==null&&(t.lanes|=o)}function Sf(t,n,a,o){return Kl(t,n,a,o),Zl(t)}function ws(t,n){return Kl(t,null,null,n),Zl(t)}function cg(t,n,a){t.lanes|=a;var o=t.alternate;o!==null&&(o.lanes|=a);for(var u=!1,f=t.return;f!==null;)f.childLanes|=a,o=f.alternate,o!==null&&(o.childLanes|=a),f.tag===22&&(t=f.stateNode,t===null||t._visibility&1||(u=!0)),t=f,f=f.return;return t.tag===3?(f=t.stateNode,u&&n!==null&&(u=31-Yt(a),t=f.hiddenUpdates,o=t[u],o===null?t[u]=[n]:o.push(n),n.lane=a|536870912),f):null}function Zl(t){if(50<al)throw al=0,Fu=null,Error(s(185));for(var n=t.return;n!==null;)t=n,n=t.return;return t.tag===3?t.stateNode:null}var xr={};function cM(t,n,a,o){this.tag=t,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=o,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Qn(t,n,a,o){return new cM(t,n,a,o)}function yf(t){return t=t.prototype,!(!t||!t.isReactComponent)}function ga(t,n){var a=t.alternate;return a===null?(a=Qn(t.tag,n,t.key,t.mode),a.elementType=t.elementType,a.type=t.type,a.stateNode=t.stateNode,a.alternate=t,t.alternate=a):(a.pendingProps=n,a.type=t.type,a.flags=0,a.subtreeFlags=0,a.deletions=null),a.flags=t.flags&1206910976,a.childLanes=t.childLanes,a.lanes=t.lanes,a.child=t.child,a.memoizedProps=t.memoizedProps,a.memoizedState=t.memoizedState,a.updateQueue=t.updateQueue,n=t.dependencies,a.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},a.sibling=t.sibling,a.index=t.index,a.ref=t.ref,a.refCleanup=t.refCleanup,a}function fg(t,n){t.flags&=1206910978;var a=t.alternate;return a===null?(t.childLanes=0,t.lanes=n,t.child=null,t.subtreeFlags=0,t.memoizedProps=null,t.memoizedState=null,t.updateQueue=null,t.dependencies=null,t.stateNode=null):(t.childLanes=a.childLanes,t.lanes=a.lanes,t.child=a.child,t.subtreeFlags=0,t.deletions=null,t.memoizedProps=a.memoizedProps,t.memoizedState=a.memoizedState,t.updateQueue=a.updateQueue,t.type=a.type,n=a.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext}),t}function Ql(t,n,a,o,u,f){var _=0;if(o=t,typeof o=="function")yf(o)&&(_=1);else if(typeof o=="string")_=BE(t,a,rn.current)?26:t==="html"||t==="head"||t==="body"?27:5;else t:switch(o){case yt:return t=Qn(31,a,n,u),t.elementType=yt,t.lanes=f,t;case X:return Ds(a.children,u,f,n);case $:_=8,u|=24;break;case lt:return t=Qn(12,a,n,u|2),t.elementType=lt,t.lanes=f,t;case q:return t=Qn(13,a,n,u),t.elementType=q,t.lanes=f,t;case ct:return t=Qn(19,a,n,u),t.elementType=ct,t.lanes=f,t;case qt:case U:return t=u|32,t=Qn(30,a,n,t),t.elementType=U,t.lanes=f,t.stateNode={autoName:null,paired:null,clones:null,ref:null},t;default:if(typeof o=="object"&&o!==null)switch(o.$$typeof){case et:_=10;break t;case G:_=9;break t;case Y:_=11;break t;case at:_=14;break t;case ht:_=16,o=null;break t}_=29,a=Error(s(130,t===null?"null":typeof t,"")),o=null}return n=Qn(_,a,n,u),n.elementType=t,n.type=o,n.lanes=f,n}function Ds(t,n,a,o){return t=Qn(7,t,o,n),t.lanes=a,t}function Mf(t,n,a){return t=Qn(6,t,null,n),t.lanes=a,t}function hg(t){var n=Qn(18,null,null,0);return n.stateNode=t,n}function Ef(t,n,a){return n=Qn(4,t.children!==null?t.children:[],t.key,n),n.lanes=a,n.stateNode={containerInfo:t.containerInfo,pendingChildren:null,implementation:t.implementation},n}var dg=new WeakMap;function yi(t,n){if(typeof t=="object"&&t!==null){var a=dg.get(t);return a!==void 0?a:(n={value:t,source:n,stack:A(n)},dg.set(t,n),n)}return{value:t,source:n,stack:A(n)}}var Sr=[],yr=0,Jl=null,zo=0,Mi=[],Ei=0,ka=null,Wi=1,Yi="";function _a(t,n){Sr[yr++]=zo,Sr[yr++]=Jl,Jl=t,zo=n}function pg(t,n,a){Mi[Ei++]=Wi,Mi[Ei++]=Yi,Mi[Ei++]=ka,ka=t;var o=Wi;t=Yi;var u=32-Yt(o)-1;o&=~(1<<u),a+=1;var f=32-Yt(n)+u;if(30<f){var _=u-u%5;f=(o&(1<<_)-1).toString(32),o>>=_,u-=_,Wi=1<<32-Yt(n)+u|a<<u|o,Yi=f+t}else Wi=1<<f|a<<u|o,Yi=t}function $l(t){t.return!==null&&(_a(t,1),pg(t,1,0))}function Tf(t){for(;t===Jl;)Jl=Sr[--yr],Sr[yr]=null,zo=Sr[--yr],Sr[yr]=null;for(;t===ka;)ka=Mi[--Ei],Mi[Ei]=null,Yi=Mi[--Ei],Mi[Ei]=null,Wi=Mi[--Ei],Mi[Ei]=null}function mg(t,n){Mi[Ei++]=Wi,Mi[Ei++]=Yi,Mi[Ei++]=ka,Wi=n.id,Yi=n.overflow,ka=t}var Nn=null,tn=null,Me=!1,Xa=null,Ti=!1,bf=Error(s(519));function qa(t){var n=Error(s(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw Bo(yi(n,t)),bf}function gg(t){var n=t.stateNode,a=t.type,o=t.memoizedProps;switch(n[Tn]=t,n[Ln]=o,a){case"dialog":be("cancel",n),be("close",n);break;case"iframe":case"object":case"embed":be("load",n);break;case"video":case"audio":for(a=0;a<rl.length;a++)be(rl[a],n);break;case"source":be("error",n);break;case"img":case"image":case"link":be("error",n),be("load",n);break;case"details":be("toggle",n);break;case"input":be("invalid",n),Cm(n,o.value,o.defaultValue,o.checked,o.defaultChecked,o.type,o.name,!0);break;case"select":be("invalid",n);break;case"textarea":be("invalid",n),wm(n,o.value,o.defaultValue,o.children)}a=o.children,typeof a!="string"&&typeof a!="number"&&typeof a!="bigint"||n.textContent===""+a||o.suppressHydrationWarning===!0||z_(n.textContent,a)?(o.popover!=null&&(be("beforetoggle",n),be("toggle",n)),o.onScroll!=null&&be("scroll",n),o.onScrollEnd!=null&&be("scrollend",n),o.onClick!=null&&(n.onclick=qi),n=!0):n=!1,n||qa(t,!0)}function tu(t){for(Nn=t.return;Nn;)switch(Nn.tag){case 5:case 31:case 13:Ti=!1;return;case 27:case 3:Ti=!0;return;default:Nn=Nn.return}}function Mr(t){if(t!==Nn)return!1;if(!Me)return tu(t),Me=!0,!1;var n=t.tag,a;if((a=n!==3&&n!==27)&&((a=n===5)&&(a=t.type,a=!(a!=="form"&&a!=="button")||ed(t.type,t.memoizedProps)),a=!a),a&&tn&&qa(t),tu(t),n===13){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(317));tn=nv(t)}else if(n===31){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(317));tn=nv(t)}else n===27?(n=tn,os(t.type)?(t=cd,cd=null,tn=t):tn=n):tn=Nn?Ai(t.stateNode.nextSibling):null;return!0}function Us(){tn=Nn=null,Me=!1}function Af(){var t=Xa;return t!==null&&(ti===null?ti=t:ti.push.apply(ti,t),Xa=null),t}function Bo(t){Xa===null?Xa=[t]:Xa.push(t)}var Rf=Oe(null),Ls=null,va=null;function Wa(t,n,a){se(Rf,n._currentValue),n._currentValue=a}function xa(t){t._currentValue=Rf.current,Ce(Rf)}function eu(t,n,a){for(;t!==null;){var o=t.alternate;if((t.childLanes&n)!==n?(t.childLanes|=n,o!==null&&(o.childLanes|=n)):o!==null&&(o.childLanes&n)!==n&&(o.childLanes|=n),t===a)break;t=t.return}}function Cf(t,n,a,o){var u=t.child;for(u!==null&&(u.return=t);u!==null;){var f=u.dependencies;if(f!==null){var _=u.child;f=f.firstContext;t:for(;f!==null;){var R=f;f=u;for(var B=0;B<n.length;B++)if(R.context===n[B]){f.lanes|=a,R=f.alternate,R!==null&&(R.lanes|=a),eu(f.return,a,t),o||(_=null);break t}f=R.next}}else if(u.tag===18){if(_=u.return,_===null)throw Error(s(341));_.lanes|=a,f=_.alternate,f!==null&&(f.lanes|=a),eu(_,a,t),_=null}else u.tag===13&&u.memoizedState!==null&&u.memoizedState.dehydrated===null?(u.lanes|=a,_=u.alternate,_!==null&&(_.lanes|=a),eu(u.return,a,t),_=u.child,_=_!==null?_.sibling:null):_=u.child;if(_!==null)_.return=u;else for(_=u;_!==null;){if(_===t){_=null;break}if(u=_.sibling,u!==null){u.return=_.return,_=u;break}_=_.return}u=_}}function Os(t,n,a,o){t=null;for(var u=n,f=!1;u!==null;){if(!f){if((u.flags&524288)!==0)f=!0;else if((u.flags&262144)!==0)break}if(u.tag===10){var _=u.alternate;if(_===null)throw Error(s(387));if(_=_.memoizedProps,_!==null){var R=u.type;oi(u.pendingProps.value,_.value)||(t!==null?t.push(R):t=[R])}}else if(u===ie.current){if(_=u.alternate,_===null)throw Error(s(387));_.memoizedState.memoizedState!==u.memoizedState.memoizedState&&(t!==null?t.push(Yr):t=[Yr])}u=u.return}return t!==null&&Cf(n,t,a,o),n.flags|=262144,t!==null}function nu(t){for(t=t.firstContext;t!==null;){if(!oi(t.context._currentValue,t.memoizedValue))return!0;t=t.next}return!1}function Ps(t){Ls=t,va=null,t=t.dependencies,t!==null&&(t.firstContext=null)}function On(t){return _g(Ls,t)}function iu(t,n){return Ls===null&&Ps(t),_g(t,n)}function _g(t,n){var a=n._currentValue;if(n={context:n,memoizedValue:a,next:null},va===null){if(t===null)throw Error(s(308));va=n,t.dependencies={lanes:0,firstContext:n},t.flags|=524288}else va=va.next=n;return a}var fM=typeof AbortController<"u"?AbortController:function(){var t=[],n=this.signal={aborted:!1,addEventListener:function(a,o){t.push(o)}};this.abort=function(){n.aborted=!0,t.forEach(function(a){return a()})}},hM=r.unstable_scheduleCallback,dM=r.unstable_NormalPriority,xn={$$typeof:et,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function Nf(){return{controller:new fM,data:new Map,refCount:0}}function Fo(t){t.refCount--,t.refCount===0&&hM(dM,function(){t.controller.abort()})}function vg(t,n){if((t.pendingLanes&4194048)!==0){var a=t.transitionTypes;for(a===null&&(a=t.transitionTypes=[]),t=0;t<n.length;t++){var o=n[t];a.indexOf(o)===-1&&a.push(o)}}}var Ho=null;function pM(t){var n=t.transitionTypes;return t.transitionTypes=null,n}var Go=null,wf=0,Is=0,Er=null;function mM(t,n){if(Go===null){var a=Go=[];wf=0,Is=Wh(),Er={status:"pending",value:void 0,then:function(o){a.push(o)}}}return wf++,n.then(xg,xg),n}function xg(){if(--wf===0&&(Ho=null,Go!==null)){Er!==null&&(Er.status="fulfilled");var t=Go;Go=null,Is=0,Er=null;for(var n=0;n<t.length;n++)(0,t[n])()}}function gM(t,n){var a=[],o={status:"pending",value:null,reason:null,then:function(u){a.push(u)}};return t.then(function(){o.status="fulfilled",o.value=n;for(var u=0;u<a.length;u++)(0,a[u])(n)},function(u){for(o.status="rejected",o.reason=u,u=0;u<a.length;u++)(0,a[u])(void 0)}),o}var Sg=Mt.S;Mt.S=function(t,n){if(h_=dt(),typeof n=="object"&&n!==null&&typeof n.then=="function"&&mM(t,n),Ho!==null)for(var a=Gr;a!==null;)vg(a,Ho),a=a.next;if(a=t.types,a!==null){for(var o=Gr;o!==null;)vg(o,a),o=o.next;if(Is!==0){o=Ho,o===null&&(o=Ho=[]);for(var u=0;u<a.length;u++){var f=a[u];o.indexOf(f)===-1&&o.push(f)}}}Sg!==null&&Sg(t,n)};var zs=Oe(null);function Df(){var t=zs.current;return t!==null?t:Qe.pooledCache}function au(t,n){n===null?se(zs,zs.current):se(zs,n.pool)}function yg(){var t=Df();return t===null?null:{parent:xn._currentValue,pool:t}}var Tr=Error(s(460)),Uf=Error(s(474)),su=Error(s(542)),ru={then:function(){}};function Mg(t){return t=t.status,t==="fulfilled"||t==="rejected"}function Eg(t,n,a){switch(a=t[a],a===void 0?t.push(n):a!==n&&(n.then(qi,qi),n=a),n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,bg(t),t===void 0&&!("reason"in n)?Error(s(600)):t;default:if(typeof n.status=="string")n.then(qi,qi);else{if(t=Qe,t!==null&&100<t.shellSuspendCounter)throw Error(s(482));t=n,t.status="pending",t.then(function(o){if(n.status==="pending"){var u=n;u.status="fulfilled",u.value=o}},function(o){if(n.status==="pending"){var u=n;u.status="rejected",u.reason=o}})}switch(n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,bg(t),t}throw Fs=n,Tr}}function Bs(t){try{var n=t._init;return n(t._payload)}catch(a){throw a!==null&&typeof a=="object"&&typeof a.then=="function"?(Fs=a,Tr):a}}var Fs=null;function Tg(){if(Fs===null)throw Error(s(459));var t=Fs;return Fs=null,t}function bg(t){if(t===Tr||t===su)throw Error(s(483))}var br=null,Vo=0;function ou(t){var n=Vo;return Vo+=1,br===null&&(br=[]),Eg(br,t,n)}function Ya(t,n){n=n.props.ref,t.ref=n!==void 0?n:null}function lu(t,n){throw n.$$typeof===D?Error(s(525)):(t=Object.prototype.toString.call(n),Error(s(31,t==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":t)))}function Ag(t){function n(K,k){if(t){var tt=K.deletions;tt===null?(K.deletions=[k],K.flags|=16):tt.push(k)}}function a(K,k){if(!t)return null;for(;k!==null;)n(K,k),k=k.sibling;return null}function o(K){for(var k=new Map;K!==null;)K.key===null?k.set(K.index,K):k.set(K.key,K),K=K.sibling;return k}function u(K,k){return K=ga(K,k),K.index=0,K.sibling=null,K}function f(K,k,tt){return K.index=tt,t?(tt=K.alternate,tt!==null?(tt=tt.index,tt<k?(K.flags|=2,k):tt):(K.flags|=134217730,k)):(K.flags|=1048576,k)}function _(K){return t&&K.alternate===null&&(K.flags|=134217730),K}function R(K,k,tt,_t){return k===null||k.tag!==6?(k=Mf(tt,K.mode,_t),k.return=K,k):(k=u(k,tt),k.return=K,k)}function B(K,k,tt,_t){var jt=tt.type;return jt===X?(K=ot(K,k,tt.props.children,_t,tt.key),Ya(K,tt),K):k!==null&&(k.elementType===jt||typeof jt=="object"&&jt!==null&&jt.$$typeof===ht&&Bs(jt)===k.type)?(k=u(k,tt.props),Ya(k,tt),k.return=K,k):(k=Ql(tt.type,tt.key,tt.props,null,K.mode,_t),Ya(k,tt),k.return=K,k)}function Z(K,k,tt,_t){return k===null||k.tag!==4||k.stateNode.containerInfo!==tt.containerInfo||k.stateNode.implementation!==tt.implementation?(k=Ef(tt,K.mode,_t),k.return=K,k):(k=u(k,tt.children||[]),k.return=K,k)}function ot(K,k,tt,_t,jt){return k===null||k.tag!==7?(k=Ds(tt,K.mode,_t,jt),k.return=K,k):(k=u(k,tt),k.return=K,k)}function vt(K,k,tt){if(typeof k=="string"&&k!==""||typeof k=="number"||typeof k=="bigint")return k=Mf(""+k,K.mode,tt),k.return=K,k;if(typeof k=="object"&&k!==null){switch(k.$$typeof){case J:return tt=Ql(k.type,k.key,k.props,null,K.mode,tt),Ya(tt,k),tt.return=K,tt;case F:return k=Ef(k,K.mode,tt),k.return=K,k;case ht:return k=Bs(k),vt(K,k,tt)}if($t(k)||Et(k))return k=Ds(k,K.mode,tt,null),k.return=K,k;if(typeof k.then=="function")return vt(K,ou(k),tt);if(k.$$typeof===et)return vt(K,iu(K,k),tt);lu(K,k)}return null}function j(K,k,tt,_t){var jt=k!==null?k.key:null;if(typeof tt=="string"&&tt!==""||typeof tt=="number"||typeof tt=="bigint")return jt!==null?null:R(K,k,""+tt,_t);if(typeof tt=="object"&&tt!==null){switch(tt.$$typeof){case J:return tt.key===jt?B(K,k,tt,_t):null;case F:return tt.key===jt?Z(K,k,tt,_t):null;case ht:return tt=Bs(tt),j(K,k,tt,_t)}if($t(tt)||Et(tt))return jt!==null?null:ot(K,k,tt,_t,null);if(typeof tt.then=="function")return j(K,k,ou(tt),_t);if(tt.$$typeof===et)return j(K,k,iu(K,tt),_t);lu(K,tt)}return null}function rt(K,k,tt,_t,jt){if(typeof _t=="string"&&_t!==""||typeof _t=="number"||typeof _t=="bigint")return K=K.get(tt)||null,R(k,K,""+_t,jt);if(typeof _t=="object"&&_t!==null){switch(_t.$$typeof){case J:return K=K.get(_t.key===null?tt:_t.key)||null,B(k,K,_t,jt);case F:return K=K.get(_t.key===null?tt:_t.key)||null,Z(k,K,_t,jt);case ht:return _t=Bs(_t),rt(K,k,tt,_t,jt)}if($t(_t)||Et(_t))return K=K.get(tt)||null,ot(k,K,_t,jt,null);if(typeof _t.then=="function")return rt(K,k,tt,ou(_t),jt);if(_t.$$typeof===et)return rt(K,k,tt,iu(k,_t),jt);lu(k,_t)}return null}function Ht(K,k,tt,_t){for(var jt=null,Re=null,te=k,oe=k=0,Mn=null;te!==null&&oe<tt.length;oe++){te.index>oe?(Mn=te,te=null):Mn=te.sibling;var Le=j(K,te,tt[oe],_t);if(Le===null){te===null&&(te=Mn);break}t&&te&&Le.alternate===null&&n(K,te),k=f(Le,k,oe),Re===null?jt=Le:Re.sibling=Le,Re=Le,te=Mn}if(oe===tt.length)return a(K,te),Me&&_a(K,oe),jt;if(te===null){for(;oe<tt.length;oe++)te=vt(K,tt[oe],_t),te!==null&&(k=f(te,k,oe),Re===null?jt=te:Re.sibling=te,Re=te);return Me&&_a(K,oe),jt}for(te=o(te);oe<tt.length;oe++)Mn=rt(te,K,oe,tt[oe],_t),Mn!==null&&(t&&(Le=Mn.alternate,Le!==null&&te.delete(Le.key===null?oe:Le.key)),k=f(Mn,k,oe),Re===null?jt=Mn:Re.sibling=Mn,Re=Mn);return t&&te.forEach(function(hs){return n(K,hs)}),Me&&_a(K,oe),jt}function Qt(K,k,tt,_t){if(tt==null)throw Error(s(151));for(var jt=null,Re=null,te=k,oe=k=0,Mn=null,Le=tt.next();te!==null&&!Le.done;oe++,Le=tt.next()){te.index>oe?(Mn=te,te=null):Mn=te.sibling;var hs=j(K,te,Le.value,_t);if(hs===null){te===null&&(te=Mn);break}t&&te&&hs.alternate===null&&n(K,te),k=f(hs,k,oe),Re===null?jt=hs:Re.sibling=hs,Re=hs,te=Mn}if(Le.done)return a(K,te),Me&&_a(K,oe),jt;if(te===null){for(;!Le.done;oe++,Le=tt.next())Le=vt(K,Le.value,_t),Le!==null&&(k=f(Le,k,oe),Re===null?jt=Le:Re.sibling=Le,Re=Le);return Me&&_a(K,oe),jt}for(te=o(te);!Le.done;oe++,Le=tt.next())Le=rt(te,K,oe,Le.value,_t),Le!==null&&(t&&(Mn=Le.alternate,Mn!==null&&te.delete(Mn.key===null?oe:Mn.key)),k=f(Le,k,oe),Re===null?jt=Le:Re.sibling=Le,Re=Le);return t&&te.forEach(function(ZE){return n(K,ZE)}),Me&&_a(K,oe),jt}function ve(K,k,tt,_t){if(typeof tt=="object"&&tt!==null&&tt.type===X&&tt.key===null&&tt.props.ref===void 0&&(tt=tt.props.children),typeof tt=="object"&&tt!==null){switch(tt.$$typeof){case J:t:{for(var jt=tt.key;k!==null;){if(k.key===jt){if(jt=tt.type,jt===X){if(k.tag===7){a(K,k.sibling),_t=u(k,tt.props.children),Ya(_t,tt),_t.return=K,K=_t;break t}}else if(k.elementType===jt||typeof jt=="object"&&jt!==null&&jt.$$typeof===ht&&Bs(jt)===k.type){a(K,k.sibling),_t=u(k,tt.props),Ya(_t,tt),_t.return=K,K=_t;break t}a(K,k);break}else n(K,k);k=k.sibling}tt.type===X?(_t=Ds(tt.props.children,K.mode,_t,tt.key),Ya(_t,tt),_t.return=K,K=_t):(_t=Ql(tt.type,tt.key,tt.props,null,K.mode,_t),Ya(_t,tt),_t.return=K,K=_t)}return _(K);case F:t:{for(jt=tt.key;k!==null;){if(k.key===jt)if(k.tag===4&&k.stateNode.containerInfo===tt.containerInfo&&k.stateNode.implementation===tt.implementation){a(K,k.sibling),_t=u(k,tt.children||[]),_t.return=K,K=_t;break t}else{a(K,k);break}else n(K,k);k=k.sibling}_t=Ef(tt,K.mode,_t),_t.return=K,K=_t}return _(K);case ht:return tt=Bs(tt),ve(K,k,tt,_t)}if($t(tt))return Ht(K,k,tt,_t);if(Et(tt)){if(jt=Et(tt),typeof jt!="function")throw Error(s(150));return tt=jt.call(tt),Qt(K,k,tt,_t)}if(typeof tt.then=="function")return ve(K,k,ou(tt),_t);if(tt.$$typeof===et)return ve(K,k,iu(K,tt),_t);lu(K,tt)}return typeof tt=="string"&&tt!==""||typeof tt=="number"||typeof tt=="bigint"?(tt=""+tt,k!==null&&k.tag===6?(a(K,k.sibling),_t=u(k,tt),_t.return=K,K=_t):(a(K,k),_t=Mf(tt,K.mode,_t),_t.return=K,K=_t),_(K)):a(K,k)}return function(K,k,tt,_t){try{Vo=0;var jt=ve(K,k,tt,_t);return br=null,jt}catch(te){if(te===Tr||te===su)throw te;var Re=Qn(29,te,null,K.mode);return Re.lanes=_t,Re.return=K,Re}}}var Hs=Ag(!0),Rg=Ag(!1),ja=!1;function Lf(t){t.updateQueue={baseState:t.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function Of(t,n){t=t.updateQueue,n.updateQueue===t&&(n.updateQueue={baseState:t.baseState,firstBaseUpdate:t.firstBaseUpdate,lastBaseUpdate:t.lastBaseUpdate,shared:t.shared,callbacks:null})}function Ka(t){return{lane:t,tag:0,payload:null,callback:null,next:null}}function Za(t,n,a){var o=t.updateQueue;if(o===null)return null;if(o=o.shared,(Be&2)!==0){var u=o.pending;return u===null?n.next=n:(n.next=u.next,u.next=n),o.pending=n,n=Zl(t),cg(t,null,a),n}return Kl(t,o,n,a),Zl(t)}function ko(t,n,a){if(n=n.updateQueue,n!==null&&(n=n.shared,(a&4194048)!==0)){var o=n.lanes;o&=t.pendingLanes,a|=o,n.lanes=a,bo(t,a)}}function Pf(t,n){var a=t.updateQueue,o=t.alternate;if(o!==null&&(o=o.updateQueue,a===o)){var u=null,f=null;if(a=a.firstBaseUpdate,a!==null){do{var _={lane:a.lane,tag:a.tag,payload:a.payload,callback:null,next:null};f===null?u=f=_:f=f.next=_,a=a.next}while(a!==null);f===null?u=f=n:f=f.next=n}else u=f=n;a={baseState:o.baseState,firstBaseUpdate:u,lastBaseUpdate:f,shared:o.shared,callbacks:o.callbacks},t.updateQueue=a;return}t=a.lastBaseUpdate,t===null?a.firstBaseUpdate=n:t.next=n,a.lastBaseUpdate=n}var If=!1;function Xo(){if(If){var t=Er;if(t!==null)throw t}}function qo(t,n,a,o){If=!1;var u=t.updateQueue;ja=!1;var f=u.firstBaseUpdate,_=u.lastBaseUpdate,R=u.shared.pending;if(R!==null){u.shared.pending=null;var B=R,Z=B.next;B.next=null,_===null?f=Z:_.next=Z,_=B;var ot=t.alternate;ot!==null&&(ot=ot.updateQueue,R=ot.lastBaseUpdate,R!==_&&(R===null?ot.firstBaseUpdate=Z:R.next=Z,ot.lastBaseUpdate=B))}if(f!==null){var vt=u.baseState;_=0,ot=Z=B=null,R=f;do{var j=R.lane&-536870913,rt=j!==R.lane;if(rt?(Ae&j)===j:(o&j)===j){j!==0&&j===Is&&(If=!0),ot!==null&&(ot=ot.next={lane:0,tag:R.tag,payload:R.payload,callback:null,next:null});t:{var Ht=t,Qt=R;j=n;var ve=a;switch(Qt.tag){case 1:if(Ht=Qt.payload,typeof Ht=="function"){vt=Ht.call(ve,vt,j);break t}vt=Ht;break t;case 3:Ht.flags=Ht.flags&-65537|128;case 0:if(Ht=Qt.payload,j=typeof Ht=="function"?Ht.call(ve,vt,j):Ht,j==null)break t;vt=E({},vt,j);break t;case 2:ja=!0}}j=R.callback,j!==null&&(t.flags|=64,rt&&(t.flags|=8192),rt=u.callbacks,rt===null?u.callbacks=[j]:rt.push(j))}else rt={lane:j,tag:R.tag,payload:R.payload,callback:R.callback,next:null},ot===null?(Z=ot=rt,B=vt):ot=ot.next=rt,_|=j;if(R=R.next,R===null){if(R=u.shared.pending,R===null)break;rt=R,R=rt.next,rt.next=null,u.lastBaseUpdate=rt,u.shared.pending=null}}while(!0);ot===null&&(B=vt),u.baseState=B,u.firstBaseUpdate=Z,u.lastBaseUpdate=ot,f===null&&(u.shared.lanes=0),is|=_,t.lanes=_,t.memoizedState=vt}}function Cg(t,n){if(typeof t!="function")throw Error(s(191,t));t.call(n)}function Ng(t,n){var a=t.callbacks;if(a!==null)for(t.callbacks=null,t=0;t<a.length;t++)Cg(a[t],n)}var Qa=Oe(null),uu=Oe(0);function wg(t,n){t=Ta,se(uu,t),se(Qa,n),Ta=t|n.baseLanes}function zf(){se(uu,Ta),se(Qa,Qa.current)}function Bf(){Ta=uu.current,Ce(Qa),Ce(uu)}var Pn=Oe(null),Gn=null;function Ja(t){var n=t.alternate;se(In,In.current&1),se(Pn,t),Gn===null&&(n===null||Qa.current!==null||n.memoizedState!==null)&&(Gn=t)}function Ff(t){se(In,In.current),se(Pn,t),Gn===null&&(Gn=t)}function Dg(t){t.tag===22?(se(In,In.current),se(Pn,t),Gn===null&&(Gn=t)):$a()}function $a(){se(In,In.current),se(Pn,Pn.current)}function li(t){Ce(Pn),Gn===t&&(Gn=null),Ce(In)}var In=Oe(0);function Wo(t,n){se(Pn,Pn.current),se(In,n)}function Hf(t){Ce(In),Ce(Pn),Gn===t&&(Gn=null)}function cu(t){for(var n=t;n!==null;){if(n.tag===13){var a=n.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||ld(a)||ud(a)))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!=="independent"){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}var Sa=0,_e=null,Ze=null,Sn=null,fu=!1,Ar=!1,Gs=!1,hu=0,Yo=0,Rr=null,_M=0;function mn(){throw Error(s(321))}function Gf(t,n){if(n===null)return!1;for(var a=0;a<n.length&&a<t.length;a++)if(!oi(t[a],n[a]))return!1;return!0}function Vf(t,n,a,o,u,f){return Sa=f,_e=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,Mt.H=t===null||t.memoizedState===null?p0:m0,Gs=!1,f=a(o,u),Gs=!1,Ar&&(f=Lg(n,a,o,u)),Ug(t),f}function Ug(t){Mt.H=xu;var n=Ze!==null&&Ze.next!==null;if(Sa=0,Sn=Ze=_e=null,fu=!1,Yo=0,Rr=null,n)throw Error(s(300));t===null||yn||(t=t.dependencies,t!==null&&nu(t)&&(yn=!0))}function Lg(t,n,a,o){_e=t;var u=0;do{if(Ar&&(Rr=null),Yo=0,Ar=!1,25<=u)throw Error(s(301));if(u+=1,Sn=Ze=null,t.updateQueue!=null){var f=t.updateQueue;f.lastEffect=null,f.events=null,f.stores=null,f.memoCache!=null&&(f.memoCache.index=0)}Mt.H=bM,f=n(a,o)}while(Ar);return f}function vM(){var t=Mt.H,n=t.useState()[0];return n=typeof n.then=="function"?jo(n):n,t=t.useState()[0],(Ze!==null?Ze.memoizedState:null)!==t&&(_e.flags|=1024),n}function kf(){var t=hu!==0;return hu=0,t}function Xf(t,n,a){n.updateQueue=t.updateQueue,n.flags&=-2053,t.lanes&=~a}function qf(t){if(fu){for(t=t.memoizedState;t!==null;){var n=t.queue;n!==null&&(n.pending=null),t=t.next}fu=!1}Sa=0,Sn=Ze=_e=null,Ar=!1,Yo=hu=0,Rr=null}function qn(){var t={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Sn===null?_e.memoizedState=Sn=t:Sn=Sn.next=t,Sn}function _n(){if(Ze===null){var t=_e.alternate;t=t!==null?t.memoizedState:null}else t=Ze.next;var n=Sn===null?_e.memoizedState:Sn.next;if(n!==null)Sn=n,Ze=t;else{if(t===null)throw _e.alternate===null?Error(s(467)):Error(s(310));Ze=t,t={memoizedState:Ze.memoizedState,baseState:Ze.baseState,baseQueue:Ze.baseQueue,queue:Ze.queue,next:null},Sn===null?_e.memoizedState=Sn=t:Sn=Sn.next=t}return Sn}function du(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function jo(t){var n=Yo;return Yo+=1,Rr===null&&(Rr=[]),t=Eg(Rr,t,n),n=_e,(Sn===null?n.memoizedState:Sn.next)===null&&(n=n.alternate,Mt.H=n===null||n.memoizedState===null?p0:m0),t}function pu(t){if(t!==null&&typeof t=="object"){if(typeof t.then=="function")return jo(t);if(t.$$typeof===Q)return;if(t.$$typeof===et)return On(t)}throw Error(s(438,String(t)))}function Wf(t){var n=null,a=_e.updateQueue;if(a!==null&&(n=a.memoCache),n==null){var o=_e.alternate;o!==null&&(o=o.updateQueue,o!==null&&(o=o.memoCache,o!=null&&(n={data:o.data.map(function(u){return u.slice()}),index:0})))}if(n==null&&(n={data:[],index:0}),a===null&&(a=du(),_e.updateQueue=a),a.memoCache=n,a=n.data[n.index],a===void 0)for(a=n.data[n.index]=Array(t),o=0;o<t;o++)a[o]=ee;return n.index++,a}function ya(t,n){return typeof n=="function"?n(t):n}function mu(t){var n=_n();return Yf(n,Ze,t)}function Yf(t,n,a){var o=t.queue;if(o===null)throw Error(s(311));o.lastRenderedReducer=a;var u=t.baseQueue,f=o.pending;if(f!==null){if(u!==null){var _=u.next;u.next=f.next,f.next=_}n.baseQueue=u=f,o.pending=null}if(f=t.baseState,u===null)t.memoizedState=f;else{n=u.next;var R=_=null,B=null,Z=n,ot=!1;do{var vt=Z.lane&-536870913;if(vt!==Z.lane?(Ae&vt)===vt:(Sa&vt)===vt){var j=Z.revertLane;if(j===0)B!==null&&(B=B.next={lane:0,revertLane:0,gesture:null,action:Z.action,hasEagerState:Z.hasEagerState,eagerState:Z.eagerState,next:null}),vt===Is&&(ot=!0);else if((Sa&j)===j){Z=Z.next,j===Is&&(ot=!0);continue}else vt={lane:0,revertLane:Z.revertLane,gesture:null,action:Z.action,hasEagerState:Z.hasEagerState,eagerState:Z.eagerState,next:null},B===null?(R=B=vt,_=f):B=B.next=vt,_e.lanes|=j,is|=j;vt=Z.action,Gs&&a(f,vt),f=Z.hasEagerState?Z.eagerState:a(f,vt)}else j={lane:vt,revertLane:Z.revertLane,gesture:Z.gesture,action:Z.action,hasEagerState:Z.hasEagerState,eagerState:Z.eagerState,next:null},B===null?(R=B=j,_=f):B=B.next=j,_e.lanes|=vt,is|=vt;Z=Z.next}while(Z!==null&&Z!==n);if(B===null?_=f:B.next=R,!oi(f,t.memoizedState)&&(yn=!0,ot&&(a=Er,a!==null)))throw a;t.memoizedState=f,t.baseState=_,t.baseQueue=B,o.lastRenderedState=f}return u===null&&(o.lanes=0),[t.memoizedState,o.dispatch]}function jf(t){var n=_n(),a=n.queue;if(a===null)throw Error(s(311));a.lastRenderedReducer=t;var o=a.dispatch,u=a.pending,f=n.memoizedState;if(u!==null){a.pending=null;var _=u=u.next;do f=t(f,_.action),_=_.next;while(_!==u);oi(f,n.memoizedState)||(yn=!0),n.memoizedState=f,n.baseQueue===null&&(n.baseState=f),a.lastRenderedState=f}return[f,o]}function Og(t,n,a){var o=_e,u=_n(),f=Me;if(f){if(a===void 0)throw Error(s(407));a=a()}else a=n();var _=!oi((Ze||u).memoizedState,a);if(_&&(u.memoizedState=a,yn=!0),u=u.queue,Qf(zg.bind(null,o,u,t),[t]),t=u.getSnapshot!==n||_||Sn!==null&&(Sn.memoizedState.tag&1)!==0,Cr(t?9:8,{destroy:void 0},Ig.bind(null,o,u,a,n),null),t){if(o.flags|=2048,Qe===null)throw Error(s(349));f||(Sa&127)!==0||Pg(o,n,a)}return a}function Pg(t,n,a){t.flags|=16384,t={getSnapshot:n,value:a},n=_e.updateQueue,n===null?(n=du(),_e.updateQueue=n,n.stores=[t]):(a=n.stores,a===null?n.stores=[t]:a.push(t))}function Ig(t,n,a,o){n.value=a,n.getSnapshot=o,Bg(n)&&Fg(t)}function zg(t,n,a){return a(function(){Bg(n)&&Fg(t)})}function Bg(t){var n=t.getSnapshot;t=t.value;try{var a=n();return!oi(t,a)}catch{return!0}}function Fg(t){var n=ws(t,2);n!==null&&ei(n,t,2)}function Kf(t){var n=qn();if(typeof t=="function"){var a=t;if(t=a(),Gs){At(!0);try{a()}finally{At(!1)}}}return n.memoizedState=n.baseState=t,n.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:ya,lastRenderedState:t},n}function Hg(t,n,a,o){return t.baseState=a,Yf(t,Ze,typeof o=="function"?o:ya)}function xM(t,n,a,o,u){if(vu(t))throw Error(s(485));if(t=n.action,t!==null){var f={payload:u,action:t,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(_){f.listeners.push(_)}};Mt.T!==null?a(!0):f.isTransition=!1,o(f),a=n.pending,a===null?(f.next=n.pending=f,Gg(n,f)):(f.next=a.next,n.pending=a.next=f)}}function Gg(t,n){var a=n.action,o=n.payload,u=t.state;if(n.isTransition){var f=Mt.T,_={};_.types=f!==null?f.types:null,Mt.T=_;try{var R=a(u,o),B=Mt.S;B!==null&&B(_,R),Vg(t,n,R)}catch(Z){Zf(t,n,Z)}finally{f!==null&&_.types!==null&&(f.types=_.types),Mt.T=f}}else try{f=a(u,o),Vg(t,n,f)}catch(Z){Zf(t,n,Z)}}function Vg(t,n,a){a!==null&&typeof a=="object"&&typeof a.then=="function"?a.then(function(o){kg(t,n,o)},function(o){return Zf(t,n,o)}):kg(t,n,a)}function kg(t,n,a){n.status="fulfilled",n.value=a,Xg(n),t.state=a,n=t.pending,n!==null&&(a=n.next,a===n?t.pending=null:(a=a.next,n.next=a,Gg(t,a)))}function Zf(t,n,a){var o=t.pending;if(t.pending=null,o!==null){o=o.next;do n.status="rejected",n.reason=a,Xg(n),n=n.next;while(n!==o)}t.action=null}function Xg(t){t=t.listeners;for(var n=0;n<t.length;n++)(0,t[n])()}function qg(t,n){return n}function Wg(t,n){if(Me){var a=Qe.formState;if(a!==null){t:{var o=_e;if(Me){if(tn){e:{for(var u=tn,f=Ti;u.nodeType!==8;){if(!f){u=null;break e}if(u=Ai(u.nextSibling),u===null){u=null;break e}}f=u.data,u=f==="F!"||f==="F"?u:null}if(u){tn=Ai(u.nextSibling),o=u.data==="F!";break t}}qa(o)}o=!1}o&&(n=a[0])}}return a=qn(),a.memoizedState=a.baseState=n,o={pending:null,lanes:0,dispatch:null,lastRenderedReducer:qg,lastRenderedState:n},a.queue=o,a=f0.bind(null,_e,o),o.dispatch=a,o=Kf(!1),f=nh.bind(null,_e,!1,o.queue),o=qn(),u={state:n,dispatch:null,action:t,pending:null},o.queue=u,a=xM.bind(null,_e,u,f,a),u.dispatch=a,o.memoizedState=t,[n,a,!1]}function Yg(t){var n=_n();return jg(n,Ze,t)}function jg(t,n,a){if(n=Yf(t,n,qg)[0],t=mu(ya)[0],typeof n=="object"&&n!==null&&typeof n.then=="function")try{var o=jo(n)}catch(_){throw _===Tr?su:_}else o=n;n=_n();var u=n.queue,f=u.dispatch;return a!==n.memoizedState&&(_e.flags|=2048,Cr(9,{destroy:void 0},SM.bind(null,u,a),null)),[o,f,t]}function SM(t,n){t.action=n}function Kg(t){var n=_n(),a=Ze;if(a!==null)return jg(n,a,t);_n(),n=n.memoizedState,a=_n();var o=a.queue.dispatch;return a.memoizedState=t,[n,o,!1]}function Cr(t,n,a,o){return t={tag:t,create:a,deps:o,inst:n,next:null},n=_e.updateQueue,n===null&&(n=du(),_e.updateQueue=n),a=n.lastEffect,a===null?n.lastEffect=t.next=t:(o=a.next,a.next=t,t.next=o,n.lastEffect=t),t}function Zg(){return _n().memoizedState}function gu(t,n,a,o){var u=qn();_e.flags|=t,u.memoizedState=Cr(1|n,{destroy:void 0},a,o===void 0?null:o)}function _u(t,n,a,o){var u=_n();o=o===void 0?null:o;var f=u.memoizedState.inst;Ze!==null&&o!==null&&Gf(o,Ze.memoizedState.deps)?u.memoizedState=Cr(n,f,a,o):(_e.flags|=t,u.memoizedState=Cr(1|n,f,a,o))}function Qg(t,n){gu(8390656,8,t,n)}function Qf(t,n){_u(2048,8,t,n)}function yM(t){_e.flags|=4;var n=_e.updateQueue;if(n===null)n=du(),_e.updateQueue=n,n.events=[t];else{var a=n.events;a===null?n.events=[t]:a.push(t)}}function Jg(t){var n=_n().memoizedState;return yM({ref:n,nextImpl:t}),function(){if((Be&2)!==0)throw Error(s(440));return n.impl.apply(void 0,arguments)}}function $g(t,n){return _u(4,2,t,n)}function t0(t,n){return _u(4,4,t,n)}function e0(t,n){if(typeof n=="function"){t=t();var a=n(t);return function(){typeof a=="function"?a():n(null)}}if(n!=null)return t=t(),n.current=t,function(){n.current=null}}function n0(t,n,a){a=a!=null?a.concat([t]):null,_u(4,4,e0.bind(null,n,t),a)}function Jf(){}function i0(t,n){var a=_n();n=n===void 0?null:n;var o=a.memoizedState;return n!==null&&Gf(n,o[1])?o[0]:(a.memoizedState=[t,n],t)}function a0(t,n){var a=_n();n=n===void 0?null:n;var o=a.memoizedState;if(n!==null&&Gf(n,o[1]))return o[0];if(o=t(),Gs){At(!0);try{t()}finally{At(!1)}}return a.memoizedState=[o,n],o}function $f(t,n,a){return a===void 0||(Sa&1073741824)!==0&&(Ae&261930)===0?t.memoizedState=n:(t.memoizedState=a,t=p_(),_e.lanes|=t,is|=t,a)}function s0(t,n,a,o){return oi(a,n)?a:Qa.current!==null?(t=$f(t,a,o),oi(t,n)||(yn=!0),t):(Sa&106)===0||(Sa&1073741824)!==0&&(Ae&261930)===0?(yn=!0,t.memoizedState=a):(t=p_(),_e.lanes|=t,is|=t,n)}function r0(t,n,a,o,u){var f=Nt.p;Nt.p=f!==0&&8>f?f:8;var _=Mt.T,R={};R.types=_!==null?_.types:null,Mt.T=R,nh(t,!1,n,a);try{var B=u(),Z=Mt.S;if(Z!==null&&Z(R,B),B!==null&&typeof B=="object"&&typeof B.then=="function"){var ot=gM(B,o);Ko(t,n,ot,hi(t))}else Ko(t,n,o,hi(t))}catch(vt){Ko(t,n,{then:function(){},status:"rejected",reason:vt},hi())}finally{Nt.p=f,_!==null&&R.types!==null&&(_.types=R.types),Mt.T=_}}function MM(){}function th(t,n,a,o){if(t.tag!==5)throw Error(s(476));var u=o0(t).queue;r0(t,u,n,xe,a===null?MM:function(){return l0(t),a(o)})}function o0(t){var n=t.memoizedState;if(n!==null)return n;n={memoizedState:xe,baseState:xe,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:ya,lastRenderedState:xe},next:null};var a={};return n.next={memoizedState:a,baseState:a,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:ya,lastRenderedState:a},next:null},t.memoizedState=n,t=t.alternate,t!==null&&(t.memoizedState=n),n}function l0(t){var n=o0(t);n.next===null&&(n=t.alternate.memoizedState),Ko(t,n.next.queue,{},hi())}function eh(){return On(Yr)}function u0(){return _n().memoizedState}function c0(){return _n().memoizedState}function EM(t){for(var n=t.return;n!==null;){switch(n.tag){case 24:case 3:var a=hi();t=Ka(a);var o=Za(n,t,a);o!==null&&(ei(o,n,a),ko(o,n,a)),n={cache:Nf()},t.payload=n;return}n=n.return}}function TM(t,n,a){var o=hi();a={lane:o,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},vu(t)?h0(n,a):(a=Sf(t,n,a,o),a!==null&&(ei(a,t,o),d0(a,n,o)))}function f0(t,n,a){var o=hi();Ko(t,n,a,o)}function Ko(t,n,a,o){var u={lane:o,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};if(vu(t))h0(n,u);else{var f=t.alternate;if(t.lanes===0&&(f===null||f.lanes===0)&&(f=n.lastRenderedReducer,f!==null))try{var _=n.lastRenderedState,R=f(_,a);if(u.hasEagerState=!0,u.eagerState=R,oi(R,_))return Kl(t,n,u,0),Qe===null&&jl(),!1}catch{}if(a=Sf(t,n,u,o),a!==null)return ei(a,t,o),d0(a,n,o),!0}return!1}function nh(t,n,a,o){if(o={lane:2,revertLane:Wh(),gesture:null,action:o,hasEagerState:!1,eagerState:null,next:null},vu(t)){if(n)throw Error(s(479))}else n=Sf(t,a,o,2),n!==null&&ei(n,t,2)}function vu(t){var n=t.alternate;return t===_e||n!==null&&n===_e}function h0(t,n){Ar=fu=!0;var a=t.pending;a===null?n.next=n:(n.next=a.next,a.next=n),t.pending=n}function d0(t,n,a){if((a&4194048)!==0){var o=n.lanes;o&=t.pendingLanes,a|=o,n.lanes=a,bo(t,a)}}var xu={readContext:On,use:pu,useCallback:mn,useContext:mn,useEffect:mn,useImperativeHandle:mn,useLayoutEffect:mn,useInsertionEffect:mn,useMemo:mn,useReducer:mn,useRef:mn,useState:mn,useDebugValue:mn,useDeferredValue:mn,useTransition:mn,useSyncExternalStore:mn,useId:mn,useHostTransitionStatus:mn,useFormState:mn,useActionState:mn,useOptimistic:mn,useMemoCache:mn,useCacheRefresh:mn,useEffectEvent:mn},p0={readContext:On,use:pu,useCallback:function(t,n){return qn().memoizedState=[t,n===void 0?null:n],t},useContext:On,useEffect:Qg,useImperativeHandle:function(t,n,a){a=a!=null?a.concat([t]):null,gu(4194308,4,e0.bind(null,n,t),a)},useLayoutEffect:function(t,n){return gu(4194308,4,t,n)},useInsertionEffect:function(t,n){gu(4,2,t,n)},useMemo:function(t,n){var a=qn();n=n===void 0?null:n;var o=t();if(Gs){At(!0);try{t()}finally{At(!1)}}return a.memoizedState=[o,n],o},useReducer:function(t,n,a){var o=qn();if(a!==void 0){var u=a(n);if(Gs){At(!0);try{a(n)}finally{At(!1)}}}else u=n;return o.memoizedState=o.baseState=u,t={pending:null,lanes:0,dispatch:null,lastRenderedReducer:t,lastRenderedState:u},o.queue=t,t=t.dispatch=TM.bind(null,_e,t),[o.memoizedState,t]},useRef:function(t){var n=qn();return t={current:t},n.memoizedState=t},useState:function(t){t=Kf(t);var n=t.queue,a=f0.bind(null,_e,n);return n.dispatch=a,[t.memoizedState,a]},useDebugValue:Jf,useDeferredValue:function(t,n){var a=qn();return $f(a,t,n)},useTransition:function(){var t=Kf(!1);return t=r0.bind(null,_e,t.queue,!0,!1),qn().memoizedState=t,[!1,t]},useSyncExternalStore:function(t,n,a){var o=_e,u=qn();if(Me){if(a===void 0)throw Error(s(407));a=a()}else{if(a=n(),Qe===null)throw Error(s(349));(Ae&127)!==0||Pg(o,n,a)}u.memoizedState=a;var f={value:a,getSnapshot:n};return u.queue=f,Qg(zg.bind(null,o,f,t),[t]),o.flags|=2048,Cr(9,{destroy:void 0},Ig.bind(null,o,f,a,n),null),a},useId:function(){var t=qn(),n=Qe.identifierPrefix;if(Me){var a=Yi,o=Wi;a=(o&~(1<<32-Yt(o)-1)).toString(32)+a,n="_"+n+"R_"+a,a=hu++,0<a&&(n+="H"+a.toString(32)),n+="_"}else a=_M++,n="_"+n+"r_"+a.toString(32)+"_";return t.memoizedState=n},useHostTransitionStatus:eh,useFormState:Wg,useActionState:Wg,useOptimistic:function(t){var n=qn();n.memoizedState=n.baseState=t;var a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return n.queue=a,n=nh.bind(null,_e,!0,a),a.dispatch=n,[t,n]},useMemoCache:Wf,useCacheRefresh:function(){return qn().memoizedState=EM.bind(null,_e)},useEffectEvent:function(t){var n=qn(),a={impl:t};return n.memoizedState=a,function(){if((Be&2)!==0)throw Error(s(440));return a.impl.apply(void 0,arguments)}}},m0={readContext:On,use:pu,useCallback:i0,useContext:On,useEffect:Qf,useImperativeHandle:n0,useInsertionEffect:$g,useLayoutEffect:t0,useMemo:a0,useReducer:mu,useRef:Zg,useState:function(){return mu(ya)},useDebugValue:Jf,useDeferredValue:function(t,n){var a=_n();return s0(a,Ze.memoizedState,t,n)},useTransition:function(){var t=mu(ya)[0],n=_n().memoizedState;return[typeof t=="boolean"?t:jo(t),n]},useSyncExternalStore:Og,useId:u0,useHostTransitionStatus:eh,useFormState:Yg,useActionState:Yg,useOptimistic:function(t,n){var a=_n();return Hg(a,Ze,t,n)},useMemoCache:Wf,useCacheRefresh:c0,useEffectEvent:Jg},bM={readContext:On,use:pu,useCallback:i0,useContext:On,useEffect:Qf,useImperativeHandle:n0,useInsertionEffect:$g,useLayoutEffect:t0,useMemo:a0,useReducer:jf,useRef:Zg,useState:function(){return jf(ya)},useDebugValue:Jf,useDeferredValue:function(t,n){var a=_n();return Ze===null?$f(a,t,n):s0(a,Ze.memoizedState,t,n)},useTransition:function(){var t=jf(ya)[0],n=_n().memoizedState;return[typeof t=="boolean"?t:jo(t),n]},useSyncExternalStore:Og,useId:u0,useHostTransitionStatus:eh,useFormState:Kg,useActionState:Kg,useOptimistic:function(t,n){var a=_n();return Ze!==null?Hg(a,Ze,t,n):(a.baseState=t,[t,a.queue.dispatch])},useMemoCache:Wf,useCacheRefresh:c0,useEffectEvent:Jg};function ih(t,n,a,o){n=t.memoizedState,a=a(o,n),a=a==null?n:E({},n,a),t.memoizedState=a,t.lanes===0&&(t.updateQueue.baseState=a)}var ah={enqueueSetState:function(t,n,a){t=t._reactInternals;var o=hi(),u=Ka(o);u.payload=n,a!=null&&(u.callback=a),n=Za(t,u,o),n!==null&&(ei(n,t,o),ko(n,t,o))},enqueueReplaceState:function(t,n,a){t=t._reactInternals;var o=hi(),u=Ka(o);u.tag=1,u.payload=n,a!=null&&(u.callback=a),n=Za(t,u,o),n!==null&&(ei(n,t,o),ko(n,t,o))},enqueueForceUpdate:function(t,n){t=t._reactInternals;var a=hi(),o=Ka(a);o.tag=2,n!=null&&(o.callback=n),n=Za(t,o,a),n!==null&&(ei(n,t,a),ko(n,t,a))}};function g0(t,n,a,o,u,f,_){return t=t.stateNode,typeof t.shouldComponentUpdate=="function"?t.shouldComponentUpdate(o,f,_):n.prototype&&n.prototype.isPureReactComponent?!Po(a,o)||!Po(u,f):!0}function _0(t,n,a,o){t=n.state,typeof n.componentWillReceiveProps=="function"&&n.componentWillReceiveProps(a,o),typeof n.UNSAFE_componentWillReceiveProps=="function"&&n.UNSAFE_componentWillReceiveProps(a,o),n.state!==t&&ah.enqueueReplaceState(n,n.state,null)}function Vs(t,n){var a=n;if("ref"in n){a={};for(var o in n)o!=="ref"&&(a[o]=n[o])}if(t=t.defaultProps){a===n&&(a=E({},a));for(var u in t)a[u]===void 0&&(a[u]=t[u])}return a}function v0(t){Yl(t)}function x0(t){console.error(t)}function S0(t){Yl(t)}function Su(t,n){try{var a=t.onUncaughtError;a(n.value,{componentStack:n.stack})}catch(o){setTimeout(function(){throw o})}}function y0(t,n,a){try{var o=t.onCaughtError;o(a.value,{componentStack:a.stack,errorBoundary:n.tag===1?n.stateNode:null})}catch(u){setTimeout(function(){throw u})}}function sh(t,n,a){return a=Ka(a),a.tag=3,a.payload={element:null},a.callback=function(){Su(t,n)},a}function M0(t){return t=Ka(t),t.tag=3,t}function E0(t,n,a,o){var u=a.type.getDerivedStateFromError;if(typeof u=="function"){var f=o.value;t.payload=function(){return u(f)},t.callback=function(){y0(n,a,o)}}var _=a.stateNode;_!==null&&typeof _.componentDidCatch=="function"&&(t.callback=function(){y0(n,a,o),typeof u!="function"&&(as===null?as=new Set([this]):as.add(this));var R=o.stack;this.componentDidCatch(o.value,{componentStack:R!==null?R:""})})}function AM(t,n,a,o,u){if(a.flags|=32768,o!==null&&typeof o=="object"&&typeof o.then=="function"){if(n=a.alternate,n!==null&&Os(n,a,u,!0),a=Pn.current,a!==null){switch(a.tag){case 31:case 13:case 19:return Gn===null?Gu():a.alternate===null&&gn===0&&(gn=3),a.flags&=-257,a.flags|=65536,a.lanes=u,o===ru?a.flags|=16384:(n=a.updateQueue,n===null?a.updateQueue=new Set([o]):n.add(o),kh(t,o,u)),!1;case 22:return a.flags|=65536,o===ru?a.flags|=16384:(n=a.updateQueue,n===null?(n={transitions:null,markerInstances:null,retryQueue:new Set([o])},a.updateQueue=n):(a=n.retryQueue,a===null?n.retryQueue=new Set([o]):a.add(o)),kh(t,o,u)),!1}throw Error(s(435,a.tag))}return kh(t,o,u),Gu(),!1}if(Me)return n=Pn.current,n!==null?((n.flags&65536)===0&&(n.flags|=256),n.flags|=65536,n.lanes=u,o!==bf&&(t=Error(s(422),{cause:o}),Bo(yi(t,a)))):(o!==bf&&(n=Error(s(423),{cause:o}),Bo(yi(n,a))),t=t.current.alternate,t.flags|=65536,u&=-u,t.lanes|=u,o=yi(o,a),u=sh(t.stateNode,o,u),Pf(t,u),gn!==4&&(gn=2)),!1;var f=Error(s(520),{cause:o});if(f=yi(f,a),il===null?il=[f]:il.push(f),gn!==4&&(gn=2),n===null)return!0;o=yi(o,a),a=n;do{switch(a.tag){case 3:return a.flags|=65536,t=u&-u,a.lanes|=t,t=sh(a.stateNode,o,t),Pf(a,t),!1;case 1:if(n=a.type,f=a.stateNode,(a.flags&128)===0&&(typeof n.getDerivedStateFromError=="function"||f!==null&&typeof f.componentDidCatch=="function"&&(as===null||!as.has(f))))return a.flags|=65536,u&=-u,a.lanes|=u,u=M0(u),E0(u,t,a,o),Pf(a,u),!1;break;case 22:if(a.memoizedState!==null)return a.flags|=65536,!1}a=a.return}while(a!==null);return!1}var rh=Error(s(461)),yn=!1;function bn(t,n,a,o){n.child=t===null?Rg(n,null,a,o):Hs(n,t.child,a,o)}function T0(t,n,a,o,u){a=a.render;var f=n.ref;if("ref"in o){var _={};for(var R in o)R!=="ref"&&(_[R]=o[R])}else _=o;return Ps(n),o=Vf(t,n,a,_,f,u),R=kf(),t!==null&&!yn?(Xf(t,n,u),Ma(t,n,u)):(Me&&R&&$l(n),n.flags|=1,bn(t,n,o,u),n.child)}function b0(t,n,a,o,u){if(t===null){var f=a.type;return typeof f=="function"&&!yf(f)&&f.defaultProps===void 0&&a.compare===null?(n.tag=15,n.type=f,A0(t,n,f,o,u)):(t=Ql(a.type,null,o,n,n.mode,u),t.ref=n.ref,t.return=n,n.child=t)}if(f=t.child,!ph(t,u)){var _=f.memoizedProps;if(a=a.compare,a=a!==null?a:Po,a(_,o)&&t.ref===n.ref)return Ma(t,n,u)}return n.flags|=1,t=ga(f,o),t.ref=n.ref,t.return=n,n.child=t}function A0(t,n,a,o,u){if(t!==null){var f=t.memoizedProps;if(Po(f,o)&&t.ref===n.ref)if(yn=!1,n.pendingProps=o=f,ph(t,u))(t.flags&131072)!==0&&(yn=!0);else return n.lanes=t.lanes,Ma(t,n,u)}return oh(t,n,a,o,u)}function R0(t,n,a,o){var u=o.children,f=t!==null?t.memoizedState:null;if(t===null&&n.stateNode===null&&(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),o.mode==="hidden"){if((n.flags&128)!==0){if(f=f!==null?f.baseLanes|a:a,t!==null){for(o=n.child=t.child,u=0;o!==null;)u=u|o.lanes|o.childLanes,o=o.sibling;o=u&~f}else o=0,n.child=null;return C0(t,n,f,a,o)}if((a&536870912)!==0)n.memoizedState={baseLanes:0,cachePool:null},t!==null&&au(n,f!==null?f.cachePool:null),f!==null?wg(n,f):zf(),Dg(n);else return o=n.lanes=536870912,C0(t,n,f!==null?f.baseLanes|a:a,a,o)}else f!==null?(au(n,f.cachePool),wg(n,f),$a(),n.memoizedState=null):(t!==null&&au(n,null),zf(),$a());return bn(t,n,u,a),n.child}function Zo(t,n){return t!==null&&t.tag===22||n.stateNode!==null||(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),n.sibling}function C0(t,n,a,o,u){var f=Df();return f=f===null?null:{parent:xn._currentValue,pool:f},n.memoizedState={baseLanes:a,cachePool:f},t!==null&&au(n,null),zf(),Dg(n),t!==null&&Os(t,n,o,!0),n.childLanes=u,null}function yu(t,n){return n=Mu({mode:n.mode,children:n.children},t.mode),n.ref=t.ref,t.child=n,n.return=t,n}function N0(t,n,a){return Hs(n,t.child,null,a),t=yu(n,n.pendingProps),t.flags|=2,li(n),n.memoizedState=null,t}function RM(t,n,a){var o=n.pendingProps,u=(n.flags&128)!==0;if(n.flags&=-129,t===null){if(Me){if(o.mode==="hidden")return t=yu(n,o),n.lanes=536870912,t.memoizedState={baseLanes:0,cachePool:null},Zo(null,t);if(Ff(n),(t=tn)?(t=ev(t,Ti),t=t!==null&&t.data==="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:ka!==null?{id:Wi,overflow:Yi}:null,retryLane:536870912,hydrationErrors:null},a=hg(t),a.return=n,n.child=a,Nn=n,tn=null)):t=null,t===null)throw qa(n);return n.lanes=536870912,null}return yu(n,o)}var f=t.memoizedState;if(f!==null){var _=f.dehydrated;if(Ff(n),u)if(n.flags&256)n.flags&=-257,n=N0(t,n,a);else if(n.memoizedState!==null)n.child=t.child,n.flags|=128,n=null;else throw Error(s(558));else if(yn||Os(t,n,a,!1),u=(a&t.childLanes)!==0,yn||u){if(Qa.current===null){if(o=Qe,o!==null&&(_=Ha(o,a),_!==0&&_!==f.retryLane))throw f.retryLane=_,ws(t,_),ei(o,t,_),rh;Gu()}n=N0(t,n,a)}else t=f.treeContext,tn=Ai(_.nextSibling),Nn=n,Me=!0,Xa=null,Ti=!1,t!==null&&mg(n,t),n=yu(n,o),n.flags|=134221824;return n}return t=ga(t.child,{mode:o.mode,children:o.children}),t.ref=n.ref,n.child=t,t.return=n,t}function Nr(t,n){var a=n.ref;if(a===null)t!==null&&t.ref!==null&&(n.flags|=4194816);else{if(typeof a!="function"&&typeof a!="object")throw Error(s(284));(t===null||t.ref!==a)&&(n.flags|=4194816)}}function oh(t,n,a,o,u){return Ps(n),a=Vf(t,n,a,o,void 0,u),o=kf(),t!==null&&!yn?(Xf(t,n,u),Ma(t,n,u)):(Me&&o&&$l(n),n.flags|=1,bn(t,n,a,u),n.child)}function w0(t,n,a,o,u,f){return Ps(n),n.updateQueue=null,a=Lg(n,o,a,u),Ug(t),o=kf(),t!==null&&!yn?(Xf(t,n,f),Ma(t,n,f)):(Me&&o&&$l(n),n.flags|=1,bn(t,n,a,f),n.child)}function D0(t,n,a,o,u){if(Ps(n),n.stateNode===null){var f=xr,_=a.contextType;typeof _=="object"&&_!==null&&(f=On(_)),f=new a(o,f),n.memoizedState=f.state!==null&&f.state!==void 0?f.state:null,f.updater=ah,n.stateNode=f,f._reactInternals=n,f=n.stateNode,f.props=o,f.state=n.memoizedState,f.refs={},Lf(n),_=a.contextType,f.context=typeof _=="object"&&_!==null?On(_):xr,f.state=n.memoizedState,_=a.getDerivedStateFromProps,typeof _=="function"&&(ih(n,a,_,o),f.state=n.memoizedState),typeof a.getDerivedStateFromProps=="function"||typeof f.getSnapshotBeforeUpdate=="function"||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(_=f.state,typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount(),_!==f.state&&ah.enqueueReplaceState(f,f.state,null),qo(n,o,f,u),Xo(),f.state=n.memoizedState),typeof f.componentDidMount=="function"&&(n.flags|=4194308),o=!0}else if(t===null){f=n.stateNode;var R=n.memoizedProps,B=Vs(a,R);f.props=B;var Z=f.context,ot=a.contextType;_=xr,typeof ot=="object"&&ot!==null&&(_=On(ot));var vt=a.getDerivedStateFromProps;ot=typeof vt=="function"||typeof f.getSnapshotBeforeUpdate=="function",R=n.pendingProps!==R,ot||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(R||Z!==_)&&_0(n,f,o,_),ja=!1;var j=n.memoizedState;f.state=j,qo(n,o,f,u),Xo(),Z=n.memoizedState,R||j!==Z||ja?(typeof vt=="function"&&(ih(n,a,vt,o),Z=n.memoizedState),(B=ja||g0(n,a,B,o,j,Z,_))?(ot||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount()),typeof f.componentDidMount=="function"&&(n.flags|=4194308)):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),n.memoizedProps=o,n.memoizedState=Z),f.props=o,f.state=Z,f.context=_,o=B):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),o=!1)}else{f=n.stateNode,Of(t,n),_=n.memoizedProps,ot=Vs(a,_),f.props=ot,vt=n.pendingProps,j=f.context,Z=a.contextType,B=xr,typeof Z=="object"&&Z!==null&&(B=On(Z)),R=a.getDerivedStateFromProps,(Z=typeof R=="function"||typeof f.getSnapshotBeforeUpdate=="function")||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(_!==vt||j!==B)&&_0(n,f,o,B),ja=!1,j=n.memoizedState,f.state=j,qo(n,o,f,u),Xo();var rt=n.memoizedState;_!==vt||j!==rt||ja||t!==null&&t.dependencies!==null&&nu(t.dependencies)?(typeof R=="function"&&(ih(n,a,R,o),rt=n.memoizedState),(ot=ja||g0(n,a,ot,o,j,rt,B)||t!==null&&t.dependencies!==null&&nu(t.dependencies))?(Z||typeof f.UNSAFE_componentWillUpdate!="function"&&typeof f.componentWillUpdate!="function"||(typeof f.componentWillUpdate=="function"&&f.componentWillUpdate(o,rt,B),typeof f.UNSAFE_componentWillUpdate=="function"&&f.UNSAFE_componentWillUpdate(o,rt,B)),typeof f.componentDidUpdate=="function"&&(n.flags|=4),typeof f.getSnapshotBeforeUpdate=="function"&&(n.flags|=1024)):(typeof f.componentDidUpdate!="function"||_===t.memoizedProps&&j===t.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||_===t.memoizedProps&&j===t.memoizedState||(n.flags|=1024),n.memoizedProps=o,n.memoizedState=rt),f.props=o,f.state=rt,f.context=B,o=ot):(typeof f.componentDidUpdate!="function"||_===t.memoizedProps&&j===t.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||_===t.memoizedProps&&j===t.memoizedState||(n.flags|=1024),o=!1)}return f=o,Nr(t,n),o=(n.flags&128)!==0,f||o?(f=n.stateNode,a=o&&typeof a.getDerivedStateFromError!="function"?null:f.render(),n.flags|=1,t!==null&&o?(n.child=Hs(n,t.child,null,u),n.child=Hs(n,null,a,u)):bn(t,n,a,u),n.memoizedState=f.state,t=n.child):t=Ma(t,n,u),t}function U0(t,n,a,o){return Us(),n.flags|=256,bn(t,n,a,o),n.child}var lh={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function uh(t){return{baseLanes:t,cachePool:yg()}}function ch(t,n,a){return t=t!==null?t.childLanes&~a:0,n&&(t|=fi),t}function L0(t,n,a){var o=n.pendingProps,u=!1,f=(n.flags&128)!==0,_;if((_=f)||(_=t!==null&&t.memoizedState===null?!1:(In.current&2)!==0),_&&(u=!0,n.flags&=-129),_=(n.flags&32)!==0,n.flags&=-33,t===null){if(Me){if(u?Ja(n):$a(),(t=tn)?(t=ev(t,Ti),t=t!==null&&t.data!=="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:ka!==null?{id:Wi,overflow:Yi}:null,retryLane:536870912,hydrationErrors:null},a=hg(t),a.return=n,n.child=a,Nn=n,tn=null)):t=null,t===null)throw qa(n);return ud(t)?n.lanes=32:n.lanes=536870912,null}return f=o.children,o=o.fallback,u?($a(),u=n.mode,f=Mu({mode:"hidden",children:f},u),o=Ds(o,u,a,null),f.return=n,o.return=n,f.sibling=o,n.child=f,o=n.child,o.memoizedState=uh(a),o.childLanes=ch(t,_,a),n.memoizedState=lh,Zo(null,o)):(Ja(n),fh(n,f))}var R=t.memoizedState;if(R!==null){var B=R.dehydrated;if(B!==null)return CM(t,n,f,_,o,B,R,a)}return u?($a(),u=o.fallback,f=n.mode,R=t.child,B=R.sibling,o=ga(R,{mode:"hidden",children:o.children}),o.subtreeFlags=R.subtreeFlags&1206910976,B!==null?u=ga(B,u):(u=Ds(u,f,a,null),u.flags|=2),u.return=n,o.return=n,o.sibling=u,n.child=o,Zo(null,o),o=n.child,u=t.child.memoizedState,u===null?u=uh(a):(f=u.cachePool,f!==null?(R=xn._currentValue,f=f.parent!==R?{parent:R,pool:R}:f):f=yg(),u={baseLanes:u.baseLanes|a,cachePool:f}),o.memoizedState=u,o.childLanes=ch(t,_,a),n.memoizedState=lh,Zo(t.child,o)):(Ja(n),a=t.child,t=a.sibling,a=ga(a,{mode:"visible",children:o.children}),a.return=n,a.sibling=null,t!==null&&(_=n.deletions,_===null?(n.deletions=[t],n.flags|=16):_.push(t)),n.child=a,n.memoizedState=null,a)}function fh(t,n){return n=Mu({mode:"visible",children:n},t.mode),n.return=t,t.child=n}function Mu(t,n){return t=Qn(22,t,null,n),t.lanes=0,t}function Eu(t,n,a){return Hs(n,t.child,null,a),t=fh(n,n.pendingProps.children),t.flags|=2,n.memoizedState=null,t}function CM(t,n,a,o,u,f,_,R){if(a)return n.flags&256?(Ja(n),n.flags&=-257,Eu(t,n,R)):n.memoizedState!==null?($a(),n.child=t.child,n.flags|=128,null):($a(),f=u.fallback,_=n.mode,u=Mu({mode:"visible",children:u.children},_),f=Ds(f,_,R,null),f.flags|=2,u.return=n,f.return=n,u.sibling=f,n.child=u,Hs(n,t.child,null,R),u=n.child,u.memoizedState=uh(R),u.childLanes=ch(t,o,R),n.memoizedState=lh,Zo(null,u));if(Ja(n),ud(f)){if(o=f.nextSibling&&f.nextSibling.dataset,o)var B=o.dgst;return o=B,o!==""&&(u=Error(s(419)),u.stack="",u.digest=o,Bo({value:u,source:null,stack:null})),Eu(t,n,R)}if(yn||Os(t,n,R,!1),o=(R&t.childLanes)!==0,yn||o){if(Qa.current!==null)return Eu(t,n,R);if(o=Qe,o!==null&&(u=Ha(o,R),u!==0&&u!==_.retryLane))throw _.retryLane=u,ws(t,u),ei(o,t,u),rh;return ld(f)||Gu(),Eu(t,n,R)}return ld(f)?(n.flags|=192,n.child=t.child,null):(t=_.treeContext,tn=Ai(f.nextSibling),Nn=n,Me=!0,Xa=null,Ti=!1,t!==null&&mg(n,t),n=fh(n,u.children),n.flags|=134221824,n)}function O0(t,n,a){t.lanes|=n;var o=t.alternate;o!==null&&(o.lanes|=n),eu(t.return,n,a)}function P0(t){for(var n=null;t!==null;){var a=t.alternate;a!==null&&cu(a)===null&&(n=t),t=t.sibling}return n}function Tu(t,n,a,o,u,f){var _=t.memoizedState;_===null?t.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:o,tail:a,tailMode:u,treeForkCount:f}:(_.isBackwards=n,_.rendering=null,_.renderingStartTime=0,_.last=o,_.tail=a,_.tailMode=u,_.treeForkCount=f)}function hh(t){var n=t.child;for(t.child=null;n!==null;){var a=n.sibling;n.sibling=t.child,t.child=n,n=a}}function dh(t,n,a){var o=n.pendingProps,u=o.revealOrder,f=o.tail;o=o.children;var _=In.current;if(n.flags&128)return Wo(n,_),null;var R=(_&2)!==0;if(R?(_=_&1|2,n.flags|=128):_&=1,Wo(n,_),u==="backwards"&&t!==null?(hh(t),bn(t,n,o,a),hh(t)):bn(t,n,o,a),o=Me?zo:0,!R&&t!==null&&(t.flags&128)!==0)t:for(t=n.child;t!==null;){if(t.tag===13)t.memoizedState!==null&&O0(t,a,n);else if(t.tag===19)O0(t,a,n);else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break t;for(;t.sibling===null;){if(t.return===null||t.return===n)break t;t=t.return}t.sibling.return=t.return,t=t.sibling}switch(u){case"backwards":a=P0(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null,hh(n)),Tu(n,!0,u,null,f,o);break;case"unstable_legacy-backwards":for(a=null,u=n.child,n.child=null;u!==null;){if(t=u.alternate,t!==null&&cu(t)===null){n.child=u;break}t=u.sibling,u.sibling=a,a=u,u=t}Tu(n,!0,a,null,f,o);break;case"together":Tu(n,!1,null,null,void 0,o);break;case"independent":n.memoizedState=null;break;default:a=P0(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null),Tu(n,!1,u,a,f,o)}return n.child}function I0(t,n,a){var o=n.pendingProps;return Wa(n,n.type,o.value),bn(t,n,o.children,a),n.child}function Ma(t,n,a){if(t!==null&&(n.dependencies=t.dependencies),is|=n.lanes,(a&n.childLanes)===0)if(t!==null){if(Os(t,n,a,!1),(a&n.childLanes)===0)return null}else return null;if(t!==null&&n.child!==t.child)throw Error(s(153));if(n.child!==null){for(t=n.child,a=ga(t,t.pendingProps),n.child=a,a.return=n;t.sibling!==null;)t=t.sibling,a=a.sibling=ga(t,t.pendingProps),a.return=n;a.sibling=null}return n.child}function ph(t,n){return(t.lanes&n)!==0?!0:(t=t.dependencies,!!(t!==null&&nu(t)))}function NM(t,n,a){switch(n.tag){case 3:He(n,n.stateNode.containerInfo),Wa(n,xn,t.memoizedState.cache),Us();break;case 27:case 5:dn(n);break;case 4:He(n,n.stateNode.containerInfo);break;case 10:Wa(n,n.type,n.memoizedProps.value);break;case 31:if(n.memoizedState!==null)return n.flags|=128,Ff(n),null;break;case 13:var o=n.memoizedState;if(o!==null){if(o.dehydrated!==null)return Ja(n),n.flags|=128,null;o=Os(t,n,a,!1);var u=n.child.childLanes;return o||(a&u)!==0?L0(t,n,a):(Ja(n),t=Ma(t,n,a),t!==null?t.sibling:null)}Ja(n);break;case 19:if(n.flags&128)return dh(t,n,a);if(u=(t.flags&128)!==0,o=(a&n.childLanes)!==0,o||(Os(t,n,a,!1),o=(a&n.childLanes)!==0),u){if(o)return dh(t,n,a);n.flags|=128}if(u=n.memoizedState,u!==null&&(u.rendering=null,u.tail=null,u.lastEffect=null),Wo(n,In.current),o)break;return null;case 22:return n.lanes=0,R0(t,n,a,n.pendingProps);case 24:Wa(n,xn,t.memoizedState.cache)}return Ma(t,n,a)}function z0(t,n,a){if(t!==null)if(t.memoizedProps!==n.pendingProps)yn=!0;else{if(!ph(t,a)&&(n.flags&128)===0)return yn=!1,NM(t,n,a);yn=(t.flags&131072)!==0}else yn=!1,Me&&(n.flags&1048576)!==0&&pg(n,zo,n.index);switch(n.lanes=0,n.tag){case 16:t:{var o=n.pendingProps;if(t=Bs(n.elementType),n.type=t,typeof t=="function")yf(t)?(o=Vs(t,o),n.tag=1,n=D0(null,n,t,o,a)):(n.tag=0,n=oh(null,n,t,o,a));else{if(t!=null){var u=t.$$typeof;if(u===Y){n.tag=11,n=T0(null,n,t,o,a);break t}else if(u===at){n.tag=14,n=b0(null,n,t,o,a);break t}else if(u===et){n.tag=10,n.type=t,n=I0(null,n,a);break t}}throw n=Gt(t)||t,Error(s(306,n,""))}}return n;case 0:return oh(t,n,n.type,n.pendingProps,a);case 1:return o=n.type,u=Vs(o,n.pendingProps),D0(t,n,o,u,a);case 3:t:{if(He(n,n.stateNode.containerInfo),t===null)throw Error(s(387));o=n.pendingProps;var f=n.memoizedState;u=f.element,Of(t,n),qo(n,o,null,a);var _=n.memoizedState;if(o=_.cache,Wa(n,xn,o),o!==f.cache&&Cf(n,[xn],a,!0),Xo(),o=_.element,f.isDehydrated)if(f={element:o,isDehydrated:!1,cache:_.cache},n.updateQueue.baseState=f,n.memoizedState=f,n.flags&256){n=U0(t,n,o,a);break t}else if(o!==u){u=yi(Error(s(424)),n),Bo(u),n=U0(t,n,o,a);break t}else for(t=n.stateNode.containerInfo,t.nodeType===9?t=t.body:t=t.nodeName==="HTML"?t.ownerDocument.body:t,tn=Ai(t.firstChild),Nn=n,Me=!0,Xa=null,Ti=!0,a=Rg(n,null,o,a),n.child=a;a;)a.flags=a.flags&-3|134221824,a=a.sibling;else{if(Us(),o===u){n=Ma(t,n,a);break t}bn(t,n,o,a)}n=n.child}return n;case 26:return Nr(t,n),t===null?(a=lv(n.type,null,n.pendingProps,null))?n.memoizedState=a:Me||(n.stateNode=G_(n.type,n.pendingProps,kt.current,n)):n.memoizedState=lv(n.type,t.memoizedProps,n.pendingProps,t.memoizedState),null;case 27:return dn(n),t===null&&Me&&(o=n.stateNode=av(n.type,n.pendingProps,kt.current),Nn=n,Ti=!0,u=tn,os(n.type)?(cd=u,tn=Ai(o.firstChild)):tn=u),bn(t,n,n.pendingProps.children,a),Nr(t,n),t===null&&(n.flags|=4194304),n.child;case 5:return t===null&&Me&&((u=o=tn)&&(o=EE(o,n.type,n.pendingProps,Ti),o!==null?(n.stateNode=o,Nn=n,tn=Ai(o.firstChild),Ti=!1,u=!0):u=!1),u||qa(n)),dn(n),u=n.type,f=n.pendingProps,_=t!==null?t.memoizedProps:null,o=f.children,ed(u,f)?o=null:_!==null&&ed(u,_)&&(n.flags|=32),n.memoizedState!==null&&(u=Vf(t,n,vM,null,null,a),Yr._currentValue=u),Nr(t,n),bn(t,n,o,a),n.child;case 6:return t===null&&Me&&((t=a=tn)&&(a=TE(a,n.pendingProps,Ti),a!==null?(n.stateNode=a,Nn=n,tn=null,t=!0):t=!1),t||qa(n)),null;case 13:return L0(t,n,a);case 4:return He(n,n.stateNode.containerInfo),o=n.pendingProps,t===null?n.child=Hs(n,null,o,a):bn(t,n,o,a),n.child;case 11:return T0(t,n,n.type,n.pendingProps,a);case 7:return o=n.pendingProps,Nr(t,n),bn(t,n,o,a),n.child;case 8:return bn(t,n,n.pendingProps.children,a),n.child;case 12:return bn(t,n,n.pendingProps.children,a),n.child;case 10:return I0(t,n,a);case 9:return u=n.type._context,o=n.pendingProps.children,Ps(n),u=On(u),o=o(u),n.flags|=1,bn(t,n,o,a),n.child;case 14:return b0(t,n,n.type,n.pendingProps,a);case 15:return A0(t,n,n.type,n.pendingProps,a);case 19:return dh(t,n,a);case 31:return RM(t,n,a);case 22:return R0(t,n,a,n.pendingProps);case 24:return Ps(n),o=On(xn),t===null?(u=Df(),u===null&&(u=Qe,f=Nf(),u.pooledCache=f,f.refCount++,f!==null&&(u.pooledCacheLanes|=a),u=f),n.memoizedState={parent:o,cache:u},Lf(n),Wa(n,xn,u)):((t.lanes&a)!==0&&(Of(t,n),qo(n,null,null,a),Xo()),u=t.memoizedState,f=n.memoizedState,u.parent!==o?(u={parent:o,cache:o},n.memoizedState=u,n.lanes===0&&(n.memoizedState=n.updateQueue.baseState=u),Wa(n,xn,o)):(o=f.cache,Wa(n,xn,o),o!==u.cache&&Cf(n,[xn],a,!0))),bn(t,n,n.pendingProps.children,a),n.child;case 30:return n.stateNode===null&&(n.stateNode={autoName:null,paired:null,clones:null,ref:null}),o=n.pendingProps,o.name!=null&&o.name!=="auto"?n.flags|=t===null?18882560:18874368:Me&&$l(n),t!==null&&t.memoizedProps.name!==o.name?n.flags|=4194816:Nr(t,n),bn(t,n,o.children,a),n.child;case 29:throw n.pendingProps}throw Error(s(156,n.tag))}function Ea(t){t.flags|=4}function mh(t,n,a,o,u){var f;if((f=(t.mode&32)!==0)&&(f=a===null?hv(n,o):hv(n,o)&&(o.src!==a.src||o.srcSet!==a.srcSet)),f){if(t.flags|=16777216,(u&335544128)===u)if(t.stateNode.complete)t.flags|=8192;else if(v_())t.flags|=8192;else throw Fs=ru,Uf}else t.flags&=-16777217}function B0(t,n){if(n.type!=="stylesheet"||(n.state.loading&4)!==0)t.flags&=-16777217;else if(t.flags|=16777216,!dv(n))if(v_())t.flags|=8192;else throw Fs=ru,Uf}function bu(t,n){n!==null&&(t.flags|=4),t.flags&16384&&(n=t.tag!==22?or():536870912,t.lanes|=n,Or|=n)}function Qo(t,n){if(!Me)switch(t.tailMode){case"visible":break;case"collapsed":for(var a=t.tail,o=null;a!==null;)a.alternate!==null&&(o=a),a=a.sibling;o===null?n||t.tail===null?t.tail=null:t.tail.sibling=null:o.sibling=null;break;default:for(n=t.tail,a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?t.tail=null:a.sibling=null}}function en(t){var n=t.alternate!==null&&t.alternate.child===t.child,a=0,o=0;if(n)for(var u=t.child;u!==null;)a|=u.lanes|u.childLanes,o|=u.subtreeFlags&1206910976,o|=u.flags&1206910976,u.return=t,u=u.sibling;else for(u=t.child;u!==null;)a|=u.lanes|u.childLanes,o|=u.subtreeFlags,o|=u.flags,u.return=t,u=u.sibling;return t.subtreeFlags|=o,t.childLanes=a,n}function wM(t,n,a){var o=n.pendingProps;switch(Tf(n),n.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return en(n),null;case 1:return en(n),null;case 3:return a=n.stateNode,o=null,t!==null&&(o=t.memoizedState.cache),n.memoizedState.cache!==o&&(n.flags|=2048),xa(xn),W(),a.pendingContext&&(a.context=a.pendingContext,a.pendingContext=null),(t===null||t.child===null)&&(Mr(n)?Ea(n):t===null||t.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,Af())),en(n),null;case 26:var u=n.type,f=n.memoizedState;return t===null?(Ea(n),f!==null?(en(n),B0(n,f)):(en(n),mh(n,u,null,o,a))):f?f!==t.memoizedState?(Ea(n),en(n),B0(n,f)):(en(n),n.flags&=-16777217):(t=t.memoizedProps,t!==o&&Ea(n),en(n),mh(n,u,t,o,a)),null;case 27:if(Ee(n),a=kt.current,u=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==o&&Ea(n);else{if(!o){if(n.stateNode===null)throw Error(s(166));return en(n),n.subtreeFlags&=-33554433,null}t=rn.current,Mr(n)?gg(n):(t=av(u,o,a),n.stateNode=t,Ea(n))}return en(n),n.subtreeFlags&=-33554433,null;case 5:if(Ee(n),u=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==o&&Ea(n);else{if(!o){if(n.stateNode===null)throw Error(s(166));return en(n),n.subtreeFlags&=-33554433,null}if(f=rn.current,Mr(n))gg(n);else{var _=ll(kt.current);switch(f){case 1:f=_.createElementNS("http://www.w3.org/2000/svg",u);break;case 2:f=_.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;default:switch(u){case"svg":f=_.createElementNS("http://www.w3.org/2000/svg",u);break;case"math":f=_.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;case"script":f=_.createElement("div"),f.innerHTML="<script><\/script>",f=f.removeChild(f.firstChild);break;case"select":f=typeof o.is=="string"?_.createElement("select",{is:o.is}):_.createElement("select"),o.multiple?f.multiple=!0:o.size&&(f.size=o.size);break;default:f=typeof o.is=="string"?_.createElement(u,{is:o.is}):_.createElement(u)}}f[Tn]=n,f[Ln]=o;t:for(_=n.child;_!==null;){if(_.tag===5||_.tag===6)f.appendChild(_.stateNode);else if(_.tag!==4&&_.tag!==27&&_.child!==null){_.child.return=_,_=_.child;continue}if(_===n)break t;for(;_.sibling===null;){if(_.return===null||_.return===n)break t;_=_.return}_.sibling.return=_.return,_=_.sibling}n.stateNode=f;t:switch(Bn(f,u,o),u){case"button":case"input":case"select":case"textarea":o=!!o.autoFocus;break t;case"img":o=!0;break t;default:o=!1}o&&Ea(n)}}return en(n),n.subtreeFlags&=-33554433,mh(n,n.type,t===null?null:t.memoizedProps,n.pendingProps,a),null;case 6:if(t&&n.stateNode!=null)t.memoizedProps!==o&&Ea(n);else{if(typeof o!="string"&&n.stateNode===null)throw Error(s(166));if(t=kt.current,Mr(n)){if(t=n.stateNode,a=n.memoizedProps,o=null,u=Nn,u!==null)switch(u.tag){case 27:case 5:o=u.memoizedProps}t[Tn]=n,t=!!(t.nodeValue===a||o!==null&&o.suppressHydrationWarning===!0||z_(t.nodeValue,a)),t||qa(n,!0)}else t=ll(t).createTextNode(o),t[Tn]=n,n.stateNode=t}return en(n),null;case 31:if(a=n.memoizedState,t===null||t.memoizedState!==null){if(o=Mr(n),a!==null){if(t===null){if(!o)throw Error(s(318));if(t=n.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(s(557));t[Tn]=n}else Us(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;en(n),t=!1}else a=Af(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=a),t=!0;if(!t)return n.flags&256?(li(n),n):(li(n),null);if((n.flags&128)!==0)throw Error(s(558))}return en(n),null;case 13:if(o=n.memoizedState,t===null||t.memoizedState!==null&&t.memoizedState.dehydrated!==null){if(u=Mr(n),o!==null&&o.dehydrated!==null){if(t===null){if(!u)throw Error(s(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(s(317));u[Tn]=n}else Us(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;en(n),u=!1}else u=Af(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=u),u=!0;if(!u)return n.flags&256?(li(n),n):(li(n),null)}return li(n),(n.flags&128)!==0?(n.lanes=a,n):(a=o!==null,t=t!==null&&t.memoizedState!==null,a&&(o=n.child,u=null,o.alternate!==null&&o.alternate.memoizedState!==null&&o.alternate.memoizedState.cachePool!==null&&(u=o.alternate.memoizedState.cachePool.pool),f=null,o.memoizedState!==null&&o.memoizedState.cachePool!==null&&(f=o.memoizedState.cachePool.pool),f!==u&&(o.flags|=2048)),a!==t&&a&&(n.child.flags|=8192),bu(n,n.updateQueue),en(n),null);case 4:return W(),t===null&&Zh(n.stateNode.containerInfo),n.flags|=67108864,en(n),null;case 10:return xa(n.type),en(n),null;case 19:if(Hf(n),o=n.memoizedState,o===null)return en(n),null;if(u=(n.flags&128)!==0,f=o.rendering,f===null)if(u)Qo(o,!1);else{if(gn!==0||t!==null&&(t.flags&128)!==0)for(t=n.child;t!==null;){if(f=cu(t),f!==null){for(n.flags|=128,Qo(o,!1),t=f.updateQueue,n.updateQueue=t,bu(n,t),n.subtreeFlags=0,t=a,a=n.child;a!==null;)fg(a,t),a=a.sibling;return Wo(n,In.current&1|2),Me&&_a(n,o.treeForkCount),n.child}t=t.sibling}o.tail!==null&&dt()>zu&&(n.flags|=128,u=!0,Qo(o,!1),n.lanes=4194304)}else{if(!u)if(t=cu(f),t!==null){if(n.flags|=128,u=!0,t=t.updateQueue,n.updateQueue=t,bu(n,t),Qo(o,!0),o.tail===null&&o.tailMode!=="collapsed"&&o.tailMode!=="visible"&&!f.alternate&&!Me)return en(n),null}else 2*dt()-o.renderingStartTime>zu&&a!==536870912&&(n.flags|=128,u=!0,Qo(o,!1),n.lanes=4194304);o.isBackwards?(f.sibling=n.child,n.child=f):(t=o.last,t!==null?t.sibling=f:n.child=f,o.last=f)}if(o.tail!==null){t=o.tail;t:{for(a=t;a!==null;){if(a.alternate!==null){a=!1;break t}a=a.sibling}a=!0}return o.rendering=t,o.tail=t.sibling,o.renderingStartTime=dt(),t.sibling=null,f=In.current,f=u?f&1|2:f&1,o.tailMode==="visible"||o.tailMode==="collapsed"||!a||Me?Wo(n,f):(a=f,se(Pn,n),se(In,a),Gn===null&&(Gn=n)),Me&&_a(n,o.treeForkCount),t}return en(n),null;case 22:case 23:return li(n),Bf(),o=n.memoizedState!==null,t!==null?t.memoizedState!==null!==o&&(n.flags|=8192):o&&(n.flags|=8192),o?(a&536870912)!==0&&(n.flags&128)===0&&(en(n),n.subtreeFlags&6&&(n.flags|=8192)):en(n),a=n.updateQueue,a!==null&&bu(n,a.retryQueue),a=null,t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),o=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(o=n.memoizedState.cachePool.pool),o!==a&&(n.flags|=2048),t!==null&&Ce(zs),null;case 24:return a=null,t!==null&&(a=t.memoizedState.cache),n.memoizedState.cache!==a&&(n.flags|=2048),xa(xn),en(n),null;case 25:return null;case 30:return n.flags|=33554432,en(n),null}throw Error(s(156,n.tag))}function DM(t,n){switch(Tf(n),n.tag){case 1:return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 3:return xa(xn),W(),t=n.flags,(t&65536)!==0&&(t&128)===0?(n.flags=t&-65537|128,n):null;case 26:case 27:case 5:return Ee(n),null;case 31:if(n.memoizedState!==null){if(li(n),n.alternate===null)throw Error(s(340));Us()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 13:if(li(n),t=n.memoizedState,t!==null&&t.dehydrated!==null){if(n.alternate===null)throw Error(s(340));Us()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 19:return Hf(n),t=n.flags,t&65536?(n.flags=t&-65537|128,t=n.memoizedState,t!==null&&(t.rendering=null,t.tail=null),n.flags|=4,n):null;case 4:return W(),null;case 10:return xa(n.type),null;case 22:case 23:return li(n),Bf(),t!==null&&Ce(zs),t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 24:return xa(xn),null;case 25:return null;default:return null}}function F0(t,n){switch(Tf(n),n.tag){case 3:xa(xn),W();break;case 26:case 27:case 5:Ee(n);break;case 4:W();break;case 31:n.memoizedState!==null&&li(n);break;case 13:li(n);break;case 19:Hf(n);break;case 10:xa(n.type);break;case 22:case 23:li(n),Bf(),t!==null&&Ce(zs);break;case 24:xa(xn)}}function Jo(t,n){try{var a=n.updateQueue,o=a!==null?a.lastEffect:null;if(o!==null){var u=o.next;a=u;do{if((a.tag&t)===t){o=void 0;var f=a.create,_=a.inst;o=f(),_.destroy=o}a=a.next}while(a!==u)}}catch(R){qe(n,n.return,R)}}function ts(t,n,a){try{var o=n.updateQueue,u=o!==null?o.lastEffect:null;if(u!==null){var f=u.next;o=f;do{if((o.tag&t)===t){var _=o.inst,R=_.destroy;if(R!==void 0){_.destroy=void 0,u=n;var B=a,Z=R;try{Z()}catch(ot){qe(u,B,ot)}}}o=o.next}while(o!==f)}}catch(ot){qe(n,n.return,ot)}}function H0(t){var n=t.updateQueue;if(n!==null){var a=t.stateNode;try{Ng(n,a)}catch(o){qe(t,t.return,o)}}}function G0(t,n,a){a.props=Vs(t.type,t.memoizedProps),a.state=t.memoizedState;try{a.componentWillUnmount()}catch(o){qe(t,n,o)}}function ji(t,n){try{var a=t.ref;if(a!==null){switch(t.tag){case 26:case 27:case 5:var o=t.stateNode;break;case 30:var u=t.stateNode,f=pa(t.memoizedProps,u);(u.ref===null||u.ref.name!==f)&&(u.ref=j_(f)),o=u.ref;break;case 7:if(t.stateNode===null){var _=new di(t);g(t.child,!1,yE,_,void 0,void 0),t.stateNode=_}o=t.stateNode;break;default:o=t.stateNode}typeof a=="function"?t.refCleanup=a(o):a.current=o}}catch(R){qe(t,n,R)}}function zn(t,n){var a=t.ref,o=t.refCleanup;if(a!==null)if(typeof o=="function")try{o()}catch(u){qe(t,n,u)}finally{t.refCleanup=null,t=t.alternate,t!=null&&(t.refCleanup=null)}else if(typeof a=="function")try{a(null)}catch(u){qe(t,n,u)}else a.current=null}function Au(t,n){if((t.tag===5||t.tag===27||t.tag===6)&&t.alternate===null&&n!==null)for(var a=0;a<n.length;a++)tv(t.stateNode,n[a])}function V0(t){for(var n=t.return;n!==null&&(_h(n)&&tv(t.stateNode,n.stateNode),!gh(n));)n=n.return}function $o(t){for(var n=t.return;n!==null&&(_h(n)&&ME(t.stateNode,n.stateNode),!gh(n));)n=n.return}function gh(t){return t.tag===5||t.tag===3||t.tag===27}function _h(t){return t&&t.tag===7&&t.stateNode!==null}function vh(t){var n=t.type,a=t.memoizedProps,o=t.stateNode;try{t:switch(n){case"button":case"input":case"select":case"textarea":a.autoFocus&&o.focus();break t;case"img":a.src?o.src=a.src:a.srcSet&&(o.srcset=a.srcSet)}}catch(u){qe(t,t.return,u)}}function xh(t,n,a){try{var o=t.stateNode;iE(o,t.type,a,n),o[Ln]=n}catch(u){qe(t,t.return,u)}}function k0(t){return t.tag===5||t.tag===3||t.tag===26||t.tag===27&&os(t.type)||t.tag===4}function Sh(t){t:for(;;){for(;t.sibling===null;){if(t.return===null||k0(t.return))return null;t=t.return}for(t.sibling.return=t.return,t=t.sibling;t.tag!==5&&t.tag!==6&&t.tag!==18;){if(t.tag===27&&os(t.type)||t.flags&2||t.child===null||t.tag===4)continue t;t.child.return=t,t=t.child}if(!(t.flags&2))return t.stateNode}}function yh(t,n,a,o){var u=t.tag;if(u===5||u===6)u=t.stateNode,n?(a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a).insertBefore(u,n):(n=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,n.appendChild(u),a=a._reactRootContainer,a!=null||n.onclick!==null||(n.onclick=qi)),Au(t,o),ue=!0;else if(u!==4&&(u===27&&(Au(t,o),o=null,os(t.type)&&(a=t.stateNode,n=null)),t=t.child,t!==null))for(yh(t,n,a,o),t=t.sibling;t!==null;)yh(t,n,a,o),t=t.sibling}function Ru(t,n,a,o){var u=t.tag;if(u===5||u===6)u=t.stateNode,n?a.insertBefore(u,n):a.appendChild(u),Au(t,o),ue=!0;else if(u!==4&&(u===27&&(Au(t,o),o=null,os(t.type)&&(a=t.stateNode)),t=t.child,t!==null))for(Ru(t,n,a,o),t=t.sibling;t!==null;)Ru(t,n,a,o),t=t.sibling}function X0(t){var n=t.stateNode,a=t.memoizedProps;try{for(var o=t.type,u=n.attributes;u.length;)n.removeAttributeNode(u[0]);Bn(n,o,a),n[Tn]=t,n[Ln]=a}catch(f){qe(t,t.return,f)}}var Cu=!1,ui=null;function q0(t){(t.tag===30||(t.subtreeFlags&33554432)!==0)&&(Cu=!0)}var Ki=null;function W0(){var t=Ki;return Ki=null,t}var Jn=0;function wr(t,n,a,o,u){return Jn=0,Y0(t.child,n,a,o,u)}function Y0(t,n,a,o,u){for(var f=!1;t!==null;){if(t.tag===5){var _=t.stateNode;if(o!==null){var R=ad(_);o.push(R),R.view&&(f=!0)}else f||ad(_).view&&(f=!0);Cu=!0,W_(_,Jn===0?n:n+"_"+Jn,a),Jn++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&u||Y0(t.child,n,a,o,u)&&(f=!0));t=t.sibling}return f}function Zi(t,n){for(;t!==null;)t.tag===5?Y_(t.stateNode,t.memoizedProps):(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&n||Zi(t.child,n)),t=t.sibling}function Nu(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if((t.tag!==22||t.memoizedState===null)&&(Nu(t),t.tag===30&&(t.flags&18874368)!==0&&t.stateNode.paired)){var n=t.memoizedProps;if(n.name==null||n.name==="auto")throw Error(s(544));var a=n.name;n=ma(n.default,n.share),n!=="none"&&(wr(t,a,n,null,!1)||Zi(t.child,!1))}t=t.sibling}}function Mh(t,n){if(t.tag===30){var a=t.stateNode,o=t.memoizedProps,u=pa(o,a),f=ma(o.default,a.paired?o.share:o.enter);f!=="none"?wr(t,u,f,null,!1)?(Nu(t),a.paired||n||Br(t,o.onEnter)):Zi(t.child,!1):Nu(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)Mh(t,n),t=t.sibling;else Nu(t)}function Eh(t){if(ui!==null&&ui.size!==0){var n=ui;if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var a=t.memoizedProps,o=a.name;if(o!=null&&o!=="auto"){var u=n.get(o);if(u!==void 0){var f=ma(a.default,a.share);if(f!=="none"&&(wr(t,o,f,null,!1)?(f=t.stateNode,u.paired=f,f.paired=u,Br(t,a.onShare)):Zi(t.child,!1)),n.delete(o),n.size===0)break}}}Eh(t)}t=t.sibling}}}function Th(t){if(t.tag===30){var n=t.memoizedProps,a=pa(n,t.stateNode),o=ui!==null?ui.get(a):void 0,u=ma(n.default,o!==void 0?n.share:n.exit);u!=="none"&&(wr(t,a,u,null,!1)?o!==void 0?(u=t.stateNode,o.paired=u,u.paired=o,ui.delete(a),Br(t,n.onShare)):Br(t,n.onExit):Zi(t.child,!1)),ui!==null&&Eh(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)Th(t),t=t.sibling;else ui!==null&&Eh(t)}function j0(t){for(t=t.child;t!==null;){if(t.tag===30){var n=t.memoizedProps,a=pa(n,t.stateNode);n=ma(n.default,n.update),t.flags&=-5,n!=="none"&&wr(t,a,n,t.memoizedState=[],!1)}else(t.subtreeFlags&33554432)!==0&&j0(t);t=t.sibling}}function bh(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var n=t.stateNode;n.paired!==null&&(n.paired=null,Zi(t.child,!1))}bh(t)}t=t.sibling}}function wu(t){if(t.tag===30)t.stateNode.paired=null,Zi(t.child,!1),bh(t);else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)wu(t),t=t.sibling;else bh(t)}function K0(t){for(t=t.child;t!==null;)t.tag===30?Zi(t.child,!1):(t.subtreeFlags&33554432)!==0&&K0(t),t=t.sibling}function Ah(t,n,a,o,u,f,_){for(var R=!1;n!==null;){if(n.tag===5){var B=n.stateNode;if(f!==null&&Jn<f.length){var Z=f[Jn],ot=ad(B);(Z.view||ot.view)&&(R=!0);var vt;if(vt=(t.flags&4)===0)if(ot.clip)vt=!0;else{vt=Z.rect;var j=ot.rect;vt=vt.y!==j.y||vt.x!==j.x||vt.height!==j.height||vt.width!==j.width}vt&&(t.flags|=4),ot.abs?ot=!Z.abs:(Z=Z.rect,ot=ot.rect,ot=Z.height!==ot.height||Z.width!==ot.width),ot&&(t.flags|=32)}else t.flags|=32;(t.flags&4)!==0&&W_(B,Jn===0?a:a+"_"+Jn,u),R&&(t.flags&4)!==0||(Ki===null&&(Ki=[]),Ki.push(B,Jn===0?o:o+"_"+Jn,n.memoizedProps)),Jn++}else(n.tag!==22||n.memoizedState===null)&&(n.tag===30&&_?t.flags|=n.flags&32:Ah(t,n.child,a,o,u,f,_)&&(R=!0));n=n.sibling}return R}function Z0(t,n){for(t=t.child;t!==null;){if(t.tag===30){var a=t.memoizedProps,o=t.stateNode,u=pa(a,o),f=ma(a.default,a.update),_;_=t.memoizedState,t.memoizedState=null,o=t;var R=t.child;Jn=0,u=Ah(o,R,u,u,f,_,!1),(t.flags&4)!==0&&u&&Br(t,a.onUpdate)}else(t.subtreeFlags&33554432)!==0&&Z0(t);t=t.sibling}}var wn=!1,Ge=!1,Qi=!1,Rh=!1,Q0=typeof WeakSet=="function"?WeakSet:Set,Dn=null,Ji=!1,tl=!1,Du=!1,Ch=!1;function UM(t,n,a){if(t=t.containerInfo,$h=jr,t=eg(t),pf(t)){if("selectionStart"in t)var o={start:t.selectionStart,end:t.selectionEnd};else t:{o=(o=t.ownerDocument)&&o.defaultView||window;var u=o.getSelection&&o.getSelection();if(u&&u.rangeCount!==0){o=u.anchorNode;var f=u.anchorOffset,_=u.focusNode;u=u.focusOffset;try{o.nodeType,_.nodeType}catch{o=null;break t}var R=0,B=-1,Z=-1,ot=0,vt=0,j=t,rt=null;e:for(;;){for(var Ht;j!==o||f!==0&&j.nodeType!==3||(B=R+f),j!==_||u!==0&&j.nodeType!==3||(Z=R+u),j.nodeType===3&&(R+=j.nodeValue.length),(Ht=j.firstChild)!==null;)rt=j,j=Ht;for(;;){if(j===t)break e;if(rt===o&&++ot===f&&(B=R),rt===_&&++vt===u&&(Z=R),(Ht=j.nextSibling)!==null)break;j=rt,rt=j.parentNode}j=Ht}o=B===-1||Z===-1?null:{start:B,end:Z}}else o=null}o=o||{start:0,end:0}}else o=null;for(td={focusedElem:t,selectionRange:o},jr=!1,a=(a&335544064)===a,Dn=n,n=a?9270:1024;Dn!==null;){if(t=Dn,a&&(o=t.deletions,o!==null))for(f=0;f<o.length;f++)a&&Th(o[f]);if(t.alternate===null&&(t.flags&2)!==0)a&&q0(t),Uu(a);else{if(t.tag===22){if(o=t.alternate,t.memoizedState!==null){o!==null&&o.memoizedState===null&&a&&Th(o),Uu(a);continue}else if(o!==null&&o.memoizedState!==null){a&&q0(t),Uu(a);continue}}o=t.child,(t.subtreeFlags&n)!==0&&o!==null?(o.return=t,Dn=o):(a&&j0(t),Uu(a))}}ui=null}function Uu(t){for(;Dn!==null;){var n=Dn,a=t,o=n.alternate,u=n.flags;switch(n.tag){case 0:case 11:case 15:break;case 1:if((u&1024)!==0&&o!==null){a=void 0,u=o.memoizedProps,o=o.memoizedState;var f=n.stateNode;try{var _=Vs(n.type,u);a=f.getSnapshotBeforeUpdate(_,o),f.__reactInternalSnapshotBeforeUpdate=a}catch(R){qe(n,n.return,R)}}break;case 3:if((u&1024)!==0){if(o=n.stateNode.containerInfo,a=o.nodeType,a===9)od(o);else if(a===1)switch(o.nodeName){case"HEAD":case"HTML":case"BODY":od(o);break;default:o.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:a&&o!==null&&(a=pa(o.memoizedProps,o.stateNode),u=n.memoizedProps,u=ma(u.default,u.update),u!=="none"&&wr(o,a,u,o.memoizedState=[],!0));break;default:if((u&1024)!==0)throw Error(s(163))}if(o=n.sibling,o!==null){o.return=n.return,Dn=o;break}Dn=n.return}}function J0(t,n,a){var o=a.flags;switch(a.tag){case 0:case 11:case 15:$i(t,a),o&4&&Jo(5,a);break;case 1:if($i(t,a),o&4)if(t=a.stateNode,n===null)try{t.componentDidMount()}catch(_){qe(a,a.return,_)}else{var u=Vs(a.type,n.memoizedProps);n=n.memoizedState;try{t.componentDidUpdate(u,n,t.__reactInternalSnapshotBeforeUpdate)}catch(_){qe(a,a.return,_)}}o&64&&H0(a),o&512&&ji(a,a.return);break;case 3:if($i(t,a),o&64&&(t=a.updateQueue,t!==null)){if(n=null,a.child!==null)switch(a.child.tag){case 27:case 5:n=a.child.stateNode;break;case 1:n=a.child.stateNode}try{Ng(t,n)}catch(_){qe(a,a.return,_)}}break;case 27:n===null&&o&4&&X0(a);case 26:case 5:$i(t,a),n===null&&o&4&&vh(a),o&512&&ji(a,a.return);break;case 12:$i(t,a);break;case 31:$i(t,a),o&4&&n_(t,a);break;case 13:$i(t,a),o&4&&i_(t,a),o&64&&(t=a.memoizedState,t!==null&&(t=t.dehydrated,t!==null&&(a=XM.bind(null,a),bE(t,a))));break;case 22:if(o=a.memoizedState!==null||wn,!o){var f=n!==null&&n.memoizedState!==null||Ge;n=wn,u=Ge,wn=o,(Ge=f)&&!u?(o=2,(a.subtreeFlags&8772)!==0&&(o|=1),zi(t,a,o)):$i(t,a),wn=n,Ge=u}break;case 30:$i(t,a),o&512&&ji(a,a.return);break;case 7:o&512&&ji(a,a.return);default:$i(t,a)}}function Nh(t,n){for(t=t.child;t!==null;)$0(t,n),t=t.sibling}function $0(t,n){switch(t.tag){case 5:case 26:try{var a=t.stateNode;if(n){var o=a.style;typeof o.setProperty=="function"?o.setProperty("display","none","important"):o.display="none"}else{var u=t.stateNode,f=t.memoizedProps.style,_=f!=null&&f.hasOwnProperty("display")?f.display:null;u.style.display=_==null||typeof _=="boolean"?"":(""+_).trim()}}catch(B){qe(t,t.return,B)}wh(t,n);break;case 6:try{t.stateNode.nodeValue=n?"":t.memoizedProps,ue=!0}catch(B){qe(t,t.return,B)}break;case 18:try{var R=t.stateNode;n?q_(R,!0):q_(t.stateNode,!1)}catch(B){qe(t,t.return,B)}break;case 22:case 23:t.memoizedState===null&&Nh(t,n);break;default:Nh(t,n)}}function wh(t,n){if(t.subtreeFlags&67108864)for(t=t.child;t!==null;){t:{var a=t,o=n;switch(a.tag){case 4:$0(a,o);break t;case 22:a.memoizedState===null&&wh(a,o);break t;default:wh(a,o)}}t=t.sibling}}function t_(t){var n=t.alternate;n!==null&&(t.alternate=null,t_(n)),t.child=null,t.deletions=null,t.sibling=null,t.tag===5&&(n=t.stateNode,n!==null&&Dt(n)),t.stateNode=null,t.return=null,t.dependencies=null,t.memoizedProps=null,t.memoizedState=null,t.pendingProps=null,t.stateNode=null,t.updateQueue=null}var an=null,$n=!1;function Pi(t,n,a){for(a=a.child;a!==null;)e_(t,n,a),a=a.sibling}function e_(t,n,a){if(ae&&typeof ae.onCommitFiberUnmount=="function")try{ae.onCommitFiberUnmount(Jt,a)}catch{}switch(a.tag){case 26:Ge||zn(a,n),Pi(t,n,a),a.memoizedState?a.memoizedState.count--:a.stateNode&&!Ge&&(a=a.stateNode,a.parentNode.removeChild(a));break;case 27:Ge||zn(a,n),$o(a);var o=an,u=$n;os(a.type)&&(an=a.stateNode,$n=!1),Pi(t,n,a),sv(a.stateNode,a.type,a.memoizedProps),an=o,$n=u;break;case 5:Ge||zn(a,n),$o(a);case 6:if(a.tag===6&&$o(a),o=an,u=$n,an=null,Pi(t,n,a),an=o,$n=u,an!==null)if($n)try{(an.nodeType===9?an.body:an.nodeName==="HTML"?an.ownerDocument.body:an).removeChild(a.stateNode),ue=!0}catch(f){qe(a,n,f)}else try{an.removeChild(a.stateNode),ue=!0}catch(f){qe(a,n,f)}break;case 18:an!==null&&($n?(t=an,X_(t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,a.stateNode),Kr(t)):X_(an,a.stateNode));break;case 4:o=an,u=$n,an=a.stateNode.containerInfo,$n=!0,Pi(t,n,a),an=o,$n=u;break;case 0:case 11:case 14:case 15:ts(2,a,n),Ge||ts(4,a,n),Pi(t,n,a);break;case 1:Ge||(zn(a,n),o=a.stateNode,typeof o.componentWillUnmount=="function"&&G0(a,n,o)),Pi(t,n,a);break;case 21:Pi(t,n,a);break;case 22:Ge=(o=Ge)||a.memoizedState!==null,Pi(t,n,a),Ge=o;break;case 30:zn(a,n),Pi(t,n,a);break;case 7:Ge||zn(a,n),Pi(t,n,a);break;default:Pi(t,n,a)}}function n_(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null))){t=t.dehydrated;try{Kr(t)}catch(a){qe(n,n.return,a)}}}function i_(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null&&(t=t.dehydrated,t!==null))))try{Kr(t)}catch(a){qe(n,n.return,a)}}function LM(t){switch(t.tag){case 31:case 13:case 19:var n=t.stateNode;return n===null&&(n=t.stateNode=new Q0),n;case 22:return t=t.stateNode,n=t._retryCache,n===null&&(n=t._retryCache=new Q0),n;default:throw Error(s(435,t.tag))}}function Lu(t,n){var a=LM(t);n.forEach(function(o){if(!a.has(o)){a.add(o);var u=qM.bind(null,t,o);o.then(u,u)}})}function Wn(t,n,a){var o=n.deletions;if(o!==null)for(var u=0;u<o.length;u++){var f=o[u],_=t,R=n,B=R;t:for(;B!==null;){switch(B.tag){case 27:if(os(B.type)){an=B.stateNode,$n=!1;break t}break;case 5:an=B.stateNode,$n=!1;break t;case 3:case 4:an=B.stateNode.containerInfo,$n=!0;break t}B=B.return}if(an===null)throw Error(s(160));e_(_,R,f),an=null,$n=!1,_=f.alternate,_!==null&&(_.return=null),f.return=null}if(n.subtreeFlags&13886)for(n=n.child;n!==null;)a_(n,t,a),n=n.sibling}var Ii=null;function a_(t,n,a){var o=t.alternate,u=t.flags;switch(t.tag){case 0:case 11:case 14:case 15:if(u&4&&(o=t.updateQueue,o=o!==null?o.events:null,o!==null))for(var f=0;f<o.length;f++){var _=o[f];_.ref.impl=_.nextImpl}Wn(n,t,a),Yn(t),u&4&&(ts(3,t,t.return),Jo(3,t),ts(5,t,t.return));break;case 1:Wn(n,t,a),Yn(t),u&512&&(Ge||o===null||zn(o,o.return)),u&64&&wn&&(t=t.updateQueue,t!==null&&(n=t.callbacks,n!==null&&(a=t.shared.hiddenCallbacks,t.shared.hiddenCallbacks=a===null?n:a.concat(n))));break;case 26:if(f=Ii,Wn(n,t,a),Yn(t),u&512&&(Ge||o===null||zn(o,o.return)),u&4)if(u=o!==null?o.memoizedState:null,a=t.memoizedState,o===null)if(a===null)if(t.stateNode===null)if(wn)t.stateNode=G_(t.type,t.memoizedProps,n.containerInfo,t);else{t:{n=t.type,a=t.memoizedProps,u=f.ownerDocument||f;e:switch(n){case"title":o=u.getElementsByTagName("title")[0],(!o||o[wt]||o[Tn]||o.namespaceURI==="http://www.w3.org/2000/svg"||o.hasAttribute("itemprop"))&&(o=u.createElement(n),u.head.insertBefore(o,u.querySelector("head > title"))),Bn(o,n,a),o[Tn]=t,zt(o),n=o;break t;case"link":if(f=fv("link","href",u).get(n+(a.href||""))){for(_=0;_<f.length;_++)if(o=f[_],o.getAttribute("href")===(a.href==null||a.href===""?null:a.href)&&o.getAttribute("rel")===(a.rel==null?null:a.rel)&&o.getAttribute("title")===(a.title==null?null:a.title)&&o.getAttribute("crossorigin")===(a.crossOrigin==null?null:a.crossOrigin)){f.splice(_,1);break e}}o=u.createElement(n),Bn(o,n,a),u.head.appendChild(o);break;case"meta":if(f=fv("meta","content",u).get(n+(a.content||""))){for(_=0;_<f.length;_++)if(o=f[_],o.getAttribute("content")===(a.content==null?null:""+a.content)&&o.getAttribute("name")===(a.name==null?null:a.name)&&o.getAttribute("property")===(a.property==null?null:a.property)&&o.getAttribute("http-equiv")===(a.httpEquiv==null?null:a.httpEquiv)&&o.getAttribute("charset")===(a.charSet==null?null:a.charSet)){f.splice(_,1);break e}}o=u.createElement(n),Bn(o,n,a),u.head.appendChild(o);break;default:throw Error(s(468,n))}o[Tn]=t,zt(o),n=o}t.stateNode=n}else wn||pd(f,t.type,t.stateNode);else t.stateNode=cv(f,a,t.memoizedProps);else u!==a?(u===null?(n=o.stateNode,n===null||Ge||n.parentNode.removeChild(n)):u.count--,a===null?wn||pd(f,t.type,t.stateNode):cv(f,a,t.memoizedProps)):a===null&&t.stateNode!==null&&xh(t,t.memoizedProps,o.memoizedProps);break;case 27:Wn(n,t,a),Yn(t),u&512&&(Ge||o===null||zn(o,o.return)),o!==null&&u&4&&xh(t,t.memoizedProps,o.memoizedProps);break;case 5:if(f=Qi,Qi=!1,Wn(n,t,a),Qi=f,Yn(t),u&512&&(Ge||o===null||zn(o,o.return)),t.flags&32){n=t.stateNode;try{hr(n,""),ue=!0}catch(ot){qe(t,t.return,ot)}}u&4&&t.stateNode!=null&&(n=t.memoizedProps,xh(t,n,o!==null?o.memoizedProps:n)),u&1024&&(Rh=!0);break;case 6:if(Wn(n,t,a),Yn(t),u&4){if(t.stateNode===null)throw Error(s(162));n=t.memoizedProps,a=t.stateNode;try{a.nodeValue=n,ue=!0}catch(ot){qe(t,t.return,ot)}}break;case 3:if(ue=!1,ju=null,f=Ii,Ii=ul(n.containerInfo),Wn(n,t,a),Ii=f,Yn(t),u&4&&o!==null&&o.memoizedState.isDehydrated)try{Kr(n.containerInfo)}catch(ot){qe(t,t.return,ot)}Rh&&(Rh=!1,s_(t)),ue=!1;break;case 4:u=Qi,Qi=wn,o=Rs(),f=Ii,Ii=ul(t.stateNode.containerInfo),Wn(n,t,a),Yn(t),Ii=f,ue&&tl&&(Du=!0),ue=o,Qi=u;break;case 12:Wn(n,t,a),Yn(t);break;case 31:Wn(n,t,a),Yn(t),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Lu(t,n)));break;case 13:Wn(n,t,a),Yn(t),t.child.flags&8192&&t.memoizedState!==null!=(o!==null&&o.memoizedState!==null)&&(Iu=dt()),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Lu(t,n)));break;case 22:f=t.memoizedState!==null,_=o!==null&&o.memoizedState!==null;var R=wn,B=Ge,Z=Qi;wn=R||f,Qi=Z||f,Ge=B||_,Wn(n,t,a),Ge=B,Qi=Z,wn=R,Yn(t),u&8192&&(n=t.stateNode,n._visibility=f?n._visibility&-2:n._visibility|1,!f||o===null||_||wn||Ge||(n=_||Ge,a=wn,o=Ge,wn=f||wn,Ge=n,es(t,2),wn=a,Ge=o),!f&&Qi||Nh(t,f)),u&4&&(n=t.updateQueue,n!==null&&(a=n.retryQueue,a!==null&&(n.retryQueue=null,Lu(t,a))));break;case 19:Wn(n,t,a),Yn(t),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Lu(t,n)));break;case 30:u&512&&(Ge||o===null||zn(o,o.return)),u=Rs(),f=tl,_=(a&335544064)===a,R=t.memoizedProps,tl=_&&ma(R.default,R.update)!=="none",Wn(n,t,a),Yn(t),_&&o!==null&&ue&&(t.flags|=4),tl=f,ue=u;break;case 21:break;case 7:u&512&&(Ge||o===null||zn(o,o.return)),o&&o.stateNode!==null&&(o.stateNode._fragmentFiber=t);default:Wn(n,t,a),Yn(t)}}function Yn(t){var n=t.flags;if(n&2){try{for(var a,o=t.return;o!==null;){if(k0(o)){a=o;break}o=o.return}o=null;for(var u=t.return;u!==null;){if(_h(u)){var f=u.stateNode;o===null?o=[f]:o.push(f)}if(gh(u))break;u=u.return}var _=o;if(a==null)throw Error(s(160));switch(a.tag){case 27:var R=a.stateNode,B=Sh(t);Ru(t,B,R,_);break;case 5:var Z=a.stateNode;a.flags&32&&(hr(Z,""),a.flags&=-33);var ot=Sh(t);Ru(t,ot,Z,_);break;case 3:case 4:var vt=a.stateNode.containerInfo,j=Sh(t);yh(t,j,vt,_);break;default:throw Error(s(161))}}catch(rt){qe(t,t.return,rt)}t.flags&=-3}n&4096&&(t.flags&=-4097)}function s_(t){if(t.subtreeFlags&1024)for(t=t.child;t!==null;){var n=t;s_(n),n.tag===5&&n.flags&1024&&(n=n.stateNode,jr=!0,n.reset(),jr=!1),t=t.sibling}}function Dr(t,n){if(n.subtreeFlags&9270)for(n=n.child;n!==null;)r_(n,t),n=n.sibling;else Z0(n)}function r_(t,n){var a=t.alternate;if(a===null)Mh(t,!1);else switch(t.tag){case 3:if(Ch=Ji=!1,W0(),Dr(n,t),!Ji&&!Du){if(t=Ki,t!==null)for(var o=0;o<t.length;o+=3){a=t[o];var u=t[o+1];Y_(a,t[o+2]),a=a.ownerDocument.documentElement,a!==null&&a.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+u+")"})}t=n.containerInfo,t=t.nodeType===9?t.documentElement:t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName===""&&(t.style.viewTransitionName="none",t.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),t.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),Ch=!0}Ki=null;break;case 5:Dr(n,t);break;case 4:o=Ji,Ji=!1,Dr(n,t),Ji&&(Du=!0),Ji=o;break;case 22:t.memoizedState===null&&(a.memoizedState!==null?Mh(t,!1):Dr(n,t));break;case 30:o=Ji,u=W0(),Ji=!1,Dr(n,t),Ji&&(t.flags|=4);var f=t.memoizedProps,_=t.stateNode;n=pa(f,_),_=pa(a.memoizedProps,_);var R=ma(f.default,f.update);R==="none"?n=!1:(f=a.memoizedState,a.memoizedState=null,a=t.child,Jn=0,n=Ah(t,a,n,_,R,f,!0),Jn!==(f===null?0:f.length)&&(t.flags|=32)),(t.flags&4)!==0&&n?(Br(t,t.memoizedProps.onUpdate),Ki=u):u!==null&&(u.push.apply(u,Ki),Ki=u),Ji=(t.flags&32)!==0?!0:o;break;default:Dr(n,t)}}function $i(t,n){if(n.subtreeFlags&8772)for(n=n.child;n!==null;)J0(t,n.alternate,n),n=n.sibling}function es(t,n){for(t=t.child;t!==null;){var a=t,o=n;switch(a.tag){case 0:case 11:case 14:case 15:ts(4,a,a.return),es(a,o);break;case 1:zn(a,a.return);var u=a.stateNode;typeof u.componentWillUnmount=="function"&&G0(a,a.return,u),es(a,o);break;case 27:(o&2)!==0&&sv(a.stateNode,a.type,a.memoizedProps);case 5:zn(a,a.return),a.tag!==5&&a.tag!==27||$o(a),es(a,o);break;case 6:$o(a);break;case 26:zn(a,a.return),u=a.stateNode,a.memoizedState!==null||u===null||Ge||u.parentNode.removeChild(u),es(a,o);break;case 22:a.memoizedState===null&&es(a,o);break;case 30:zn(a,a.return),es(a,o);break;case 7:zn(a,a.return);default:es(a,o)}t=t.sibling}}function zi(t,n,a){for(a=(n.subtreeFlags&8772)!==0?a:a&-2,n=n.child;n!==null;){var o=n.alternate,u=t,f=n,_=f.flags,R=(a&1)!==0;switch(f.tag){case 0:case 11:case 15:zi(u,f,a),Jo(4,f);break;case 1:if(zi(u,f,a),o=f,u=o.stateNode,typeof u.componentDidMount=="function")try{u.componentDidMount()}catch(ot){qe(o,o.return,ot)}if(o=f,u=o.updateQueue,u!==null){var B=o.stateNode;try{var Z=u.shared.hiddenCallbacks;if(Z!==null)for(u.shared.hiddenCallbacks=null,u=0;u<Z.length;u++)Cg(Z[u],B)}catch(ot){qe(o,o.return,ot)}}R&&_&64&&H0(f),ji(f,f.return);break;case 27:(a&2)!==0&&X0(f);case 5:f.tag!==5&&f.tag!==27||V0(f),zi(u,f,a),R&&o===null&&_&4&&vh(f),ji(f,f.return);break;case 6:V0(f);break;case 26:B=f.stateNode,f.memoizedState!==null||B===null||wn||pd(ul(B.ownerDocument),f.type,B),zi(u,f,a),R&&o===null&&_&4&&vh(f),ji(f,f.return);break;case 12:zi(u,f,a);break;case 31:zi(u,f,a),R&&_&4&&n_(u,f);break;case 13:zi(u,f,a),R&&_&4&&i_(u,f);break;case 22:f.memoizedState===null&&zi(u,f,a),ji(f,f.return);break;case 30:zi(u,f,a),ji(f,f.return);break;case 7:ji(f,f.return);default:zi(u,f,a)}n=n.sibling}}function Dh(t,n){var a=null;t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),t=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(t=n.memoizedState.cachePool.pool),t!==a&&(t!=null&&t.refCount++,a!=null&&Fo(a))}function Uh(t,n){t=null,n.alternate!==null&&(t=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==t&&(n.refCount++,t!=null&&Fo(t))}function bi(t,n,a,o){var u=(a&335544064)===a;if(n.subtreeFlags&(u?10262:10256))for(n=n.child;n!==null;)o_(t,n,a,o),n=n.sibling;else u&&K0(n)}function o_(t,n,a,o){var u=(a&335544064)===a;u&&n.alternate===null&&n.return!==null&&n.return.alternate!==null&&wu(n);var f=n.flags;switch(n.tag){case 0:case 11:case 15:bi(t,n,a,o),f&2048&&Jo(9,n);break;case 1:bi(t,n,a,o);break;case 3:bi(t,n,a,o),u&&Ch&&(t=t.containerInfo,t=t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,t.style.viewTransitionName==="root"&&(t.style.viewTransitionName=""),t=t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName==="none"&&(t.style.viewTransitionName="")),f&2048&&(f=null,n.alternate!==null&&(f=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==f&&(n.refCount++,f!=null&&Fo(f)));break;case 12:if(f&2048){bi(t,n,a,o),f=n.stateNode;try{var _=n.memoizedProps,R=_.id,B=_.onPostCommit;typeof B=="function"&&B(R,n.alternate===null?"mount":"update",f.passiveEffectDuration,-0)}catch(Z){qe(n,n.return,Z)}}else bi(t,n,a,o);break;case 31:bi(t,n,a,o);break;case 13:bi(t,n,a,o);break;case 23:break;case 22:_=n.stateNode,R=n.alternate,n.memoizedState!==null?(u&&R!==null&&R.memoizedState===null&&wu(R),_._visibility&2?bi(t,n,a,o):el(t,n)):(u&&R!==null&&R.memoizedState!==null&&wu(n),_._visibility&2?bi(t,n,a,o):(_._visibility|=2,Ur(t,n,a,o,(n.subtreeFlags&10256)!==0||!1))),f&2048&&Dh(R,n);break;case 24:bi(t,n,a,o),f&2048&&Uh(n.alternate,n);break;case 30:u&&(f=n.alternate,f!==null&&(Zi(f.child,!0),Zi(n.child,!0))),bi(t,n,a,o);break;default:bi(t,n,a,o)}}function Ur(t,n,a,o,u){for(u=u&&((n.subtreeFlags&10256)!==0||!1),n=n.child;n!==null;){var f=t,_=n,R=a,B=o,Z=_.flags;switch(_.tag){case 0:case 11:case 15:Ur(f,_,R,B,u),Jo(8,_);break;case 23:break;case 22:var ot=_.stateNode;_.memoizedState!==null?ot._visibility&2?Ur(f,_,R,B,u):el(f,_):(ot._visibility|=2,Ur(f,_,R,B,u)),u&&Z&2048&&Dh(_.alternate,_);break;case 24:Ur(f,_,R,B,u),u&&Z&2048&&Uh(_.alternate,_);break;default:Ur(f,_,R,B,u)}n=n.sibling}}function el(t,n){if(n.subtreeFlags&10256)for(n=n.child;n!==null;){var a=t,o=n,u=o.flags;switch(o.tag){case 22:el(a,o),u&2048&&Dh(o.alternate,o);break;case 24:el(a,o),u&2048&&Uh(o.alternate,o);break;default:el(a,o)}n=n.sibling}}var ks=8192;function Xs(t,n,a){if(t.subtreeFlags&ks)for(t=t.child;t!==null;)l_(t,n,a),t=t.sibling}function l_(t,n,a){switch(t.tag){case 26:Xs(t,n,a),t.flags&ks&&(t.memoizedState!==null?FE(a,Ii,t.memoizedState,t.memoizedProps):(t=t.stateNode,(n&335544128)===n&&mv(a,t)));break;case 5:Xs(t,n,a),t.flags&ks&&(t=t.stateNode,(n&335544128)===n&&mv(a,t));break;case 3:case 4:var o=Ii;Ii=ul(t.stateNode.containerInfo),Xs(t,n,a),Ii=o;break;case 22:t.memoizedState===null&&(o=t.alternate,o!==null&&o.memoizedState!==null?(o=ks,ks=16777216,Xs(t,n,a),ks=o):Xs(t,n,a));break;case 30:if((t.flags&ks)!==0&&(o=t.memoizedProps.name,o!=null&&o!=="auto")){var u=t.stateNode;u.paired=null,ui===null&&(ui=new Map),ui.set(o,u)}Xs(t,n,a);break;default:Xs(t,n,a)}}function u_(t){var n=t.alternate;if(n!==null&&(t=n.child,t!==null)){n.child=null;do n=t.sibling,t.sibling=null,t=n;while(t!==null)}}function nl(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var o=n[a];Dn=o,f_(o,t)}u_(t)}if(t.subtreeFlags&10256)for(t=t.child;t!==null;)c_(t),t=t.sibling}function c_(t){switch(t.tag){case 0:case 11:case 15:nl(t),t.flags&2048&&ts(9,t,t.return);break;case 3:nl(t);break;case 12:nl(t);break;case 22:var n=t.stateNode;t.memoizedState!==null&&n._visibility&2&&(t.return===null||t.return.tag!==13)?(n._visibility&=-3,Ou(t)):nl(t);break;default:nl(t)}}function Ou(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var o=n[a];Dn=o,f_(o,t)}u_(t)}for(t=t.child;t!==null;){switch(n=t,n.tag){case 0:case 11:case 15:ts(8,n,n.return),Ou(n);break;case 22:a=n.stateNode,a._visibility&2&&(a._visibility&=-3,Ou(n));break;default:Ou(n)}t=t.sibling}}function f_(t,n){for(;Dn!==null;){var a=Dn;switch(a.tag){case 0:case 11:case 15:ts(8,a,n);break;case 23:case 22:if(a.memoizedState!==null&&a.memoizedState.cachePool!==null){var o=a.memoizedState.cachePool.pool;o!=null&&o.refCount++}break;case 24:Fo(a.memoizedState.cache)}if(o=a.child,o!==null)o.return=a,Dn=o;else t:for(a=t;Dn!==null;){o=Dn;var u=o.sibling,f=o.return;if(t_(o),o===a){Dn=null;break t}if(u!==null){u.return=f,Dn=u;break t}Dn=f}}}var OM={getCacheForType:function(t){var n=On(xn),a=n.data.get(t);return a===void 0&&(a=t(),n.data.set(t,a)),a},cacheSignal:function(){return On(xn).controller.signal}},PM=typeof WeakMap=="function"?WeakMap:Map,Be=0,Qe=null,Te=null,Ae=0,Xe=0,ci=null,ns=!1,Lr=!1,Lh=!1,Ta=0,gn=0,is=0,qs=0,Pu=0,fi=0,Or=0,il=null,ti=null,Oh=!1,Iu=0,h_=0,zu=1/0,Bu=null,as=null,cn=0,Bi=null,Ws=null,ta=0,Ph=0,Ih=null,d_=null,Pr=null,Ir=null,zr=null,al=0,Fu=null;function hi(){return(Be&2)!==0&&Ae!==0?Ae&-Ae:Mt.T!==null?Wh():Ro()}function p_(){if(fi===0)if((Ae&536870912)===0||Me){var t=si;si<<=1,(si&3932160)===0&&(si=262144),fi=t}else fi=536870912;return t=Pn.current,t!==null&&(t.flags|=32),fi}function Br(t,n){if(n!=null){var a=t.stateNode,o=a.ref;o===null&&(o=a.ref=j_(pa(t.memoizedProps,a))),Ir===null&&(Ir=[]),Ir.push(n.bind(null,o))}}function ei(t,n,a){(t===Qe&&(Xe===2||Xe===9)||t.cancelPendingCommit!==null)&&(Fr(t,0),ss(t,Ae,fi,!1)),Fa(t,a),((Be&2)===0||t!==Qe)&&(t===Qe&&((Be&2)===0&&(qs|=a),gn===4&&ss(t,Ae,fi,!1)),ea(t))}function m_(t,n,a){if((Be&6)!==0)throw Error(s(327));var o=!a&&(n&127)===0&&(n&t.expiredLanes)===0||Ba(t,n),u=o?BM(t,n):Bh(t,n,!0),f=o;do{if(u===0){Lr&&!o&&ss(t,n,0,!1);break}else{if(a=t.current.alternate,f&&!IM(a)){u=Bh(t,n,!1),f=!1;continue}if(u===2){if(f=n,t.errorRecoveryDisabledLanes&f)var _=0;else _=t.pendingLanes&-536870913,_=_!==0?_:_&536870912?536870912:0;if(_!==0){n=_;t:{var R=t;u=il;var B=R.current.memoizedState.isDehydrated;if(B&&(Fr(R,_).flags|=256),_=Bh(R,_,!1),_!==2&&_!==6){if(Lh&&!B){R.errorRecoveryDisabledLanes|=f,qs|=f,u=4;break t}f=ti,ti=u,f!==null&&(ti===null?ti=f:ti.push.apply(ti,f))}u=_}if(f=!1,u!==2)continue}}if(u===1){Fr(t,0),ss(t,n,0,!0);break}t:{switch(o=t,f=u,f){case 0:case 1:throw Error(s(345));case 4:if((n&4194048)!==n&&(n&62914560)!==n)break;case 6:ss(o,n,fi,!ns);break t;case 2:ti=null;break;case 3:case 5:break;default:throw Error(s(329))}if((n&62914560)===n&&(u=Iu+300-dt(),10<u)){if(ss(o,n,fi,!ns),rr(o,0,!0)!==0)break t;ta=n,o.timeoutHandle=id(g_.bind(null,o,a,ti,Bu,Oh,n,fi,qs,Or,ns,f,"Throttled",-0,0),u);break t}g_(o,a,ti,Bu,Oh,n,fi,qs,Or,ns,f,null,-0,0)}}break}while(!0);ea(t)}function g_(t,n,a,o,u,f,_,R,B,Z,ot,vt,j,rt){t.timeoutHandle=-1;var Ht=n.subtreeFlags,Qt=(f&335544064)===f;if(vt=null,(Qt||Ht&8192||(Ht&16785408)===16785408)&&(vt={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:qi},ui=null,l_(n,f,vt),Qt&&(Ht=vt,Qt=t.containerInfo,Qt=(Qt.nodeType===9?Qt:Qt.ownerDocument).__reactViewTransition,Qt!=null&&(Ht.count++,Ht.waitingForViewTransition=!0,Ht=hl.bind(Ht),Qt.finished.then(Ht,Ht))),Ht=(f&62914560)===f?Iu-dt():(f&4194048)===f?h_-dt():0,Ht=HE(vt,Ht),Ht!==null)){ta=f,t.cancelPendingCommit=Ht(T_.bind(null,t,n,f,a,o,u,_,R,B,Z,ot,vt,null,j,rt)),ss(t,f,_,!Z);return}T_(t,n,f,a,o,u,_,R,B,Z,ot,vt)}function IM(t){for(var n=t;;){var a=n.tag;if((a===0||a===11||a===15)&&n.flags&16384&&(a=n.updateQueue,a!==null&&(a=a.stores,a!==null)))for(var o=0;o<a.length;o++){var u=a[o],f=u.getSnapshot;u=u.value;try{if(!oi(f(),u))return!1}catch{return!1}}if(a=n.child,n.subtreeFlags&16384&&a!==null)a.return=n,n=a;else{if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function ss(t,n,a,o){n=Eo(t,n),n&=~Pu,n&=~qs,t.suspendedLanes|=n,t.pingedLanes&=~n,o&&(t.warmLanes|=n),o=t.expirationTimes;for(var u=n;0<u;){var f=31-Yt(u),_=1<<f;o[f]=-1,u&=~_}a!==0&&To(t,a,n)}function Hu(){return(Be&6)===0?(sl(0),!1):!0}function zh(){if(Te!==null){if(Xe===0)var t=Te.return;else t=Te,va=Ls=null,qf(t),br=null,Vo=0,t=Te;for(;t!==null;)F0(t.alternate,t),t=t.return;Te=null}}function Fr(t,n){var a=t.timeoutHandle;return a!==-1&&(t.timeoutHandle=-1,rE(a)),a=t.cancelPendingCommit,a!==null&&(t.cancelPendingCommit=null,a()),ta=0,zh(),Qe=t,Te=a=ga(t.current,null),Ae=n,Xe=0,ci=null,ns=!1,Lr=Ba(t,n),Lh=!1,Or=fi=Pu=qs=is=gn=0,ti=il=null,Oh=!1,Ta=Eo(t,n),jl(),a}function __(t,n){_e=null,Mt.H=xu,n===Tr||n===su?(n=Tg(),Xe=3):n===Uf?(n=Tg(),Xe=4):Xe=n===rh?8:n!==null&&typeof n=="object"&&typeof n.then=="function"?6:1,ci=n,Te===null&&(gn=1,Su(t,yi(n,t.current)))}function v_(){var t=Pn.current;return t===null?!0:(Ae&4194048)===Ae?Gn===null:(Ae&62914560)===Ae||(Ae&536870912)!==0?t===Gn:!1}function x_(){var t=Mt.H;return Mt.H=xu,t===null?xu:t}function S_(){var t=Mt.A;return Mt.A=OM,t}function Gu(){gn=4,ns||(Ae&4194048)!==Ae&&Pn.current!==null||(Lr=!0),(is&134217727)===0&&(qs&134217727)===0||Qe===null||ss(Qe,Ae,fi,!1)}function Bh(t,n,a){var o=Be;Be|=2;var u=x_(),f=S_();(Qe!==t||Ae!==n)&&(Bu=null,Fr(t,n)),n=!1;var _=gn;t:do try{if(Xe!==0&&Te!==null){var R=Te,B=ci;switch(Xe){case 8:zh(),_=6;break t;case 3:case 2:case 9:case 6:Pn.current===null&&(n=!0);var Z=Xe;if(Xe=0,ci=null,Hr(t,R,B,Z),a&&Lr){_=0;break t}break;default:Z=Xe,Xe=0,ci=null,Hr(t,R,B,Z)}}zM(),_=gn;break}catch(ot){__(t,ot)}while(!0);return n&&t.shellSuspendCounter++,va=Ls=null,Be=o,Mt.H=u,Mt.A=f,Te===null&&(Qe=null,Ae=0,jl()),_}function zM(){for(;Te!==null;)y_(Te)}function BM(t,n){var a=Be;Be|=2;var o=x_(),u=S_();Qe!==t||Ae!==n?(Bu=null,zu=dt()+500,Fr(t,n)):Lr=Ba(t,n);t:do try{if(Xe!==0&&Te!==null){n=Te;var f=ci;e:switch(Xe){case 1:Xe=0,ci=null,Hr(t,n,f,1);break;case 2:case 9:if(Mg(f)){Xe=0,ci=null,M_(n);break}n=function(){Xe!==2&&Xe!==9||Qe!==t||(Xe=7),ea(t)},f.then(n,n);break t;case 3:Xe=7;break t;case 4:Xe=5;break t;case 7:Mg(f)?(Xe=0,ci=null,M_(n)):(Xe=0,ci=null,Hr(t,n,f,7));break;case 5:var _=null;switch(Te.tag){case 26:_=Te.memoizedState;case 5:case 27:var R=Te;if(_?dv(_):R.stateNode.complete){Xe=0,ci=null;var B=R.sibling;if(B!==null)Te=B;else{var Z=R.return;Z!==null?(Te=Z,Vu(Z)):Te=null}break e}}Xe=0,ci=null,Hr(t,n,f,5);break;case 6:Xe=0,ci=null,Hr(t,n,f,6);break;case 8:zh(),gn=6;break t;default:throw Error(s(462))}}FM();break}catch(ot){__(t,ot)}while(!0);return va=Ls=null,Mt.H=o,Mt.A=u,Be=a,Te!==null?0:(Qe=null,Ae=0,jl(),gn)}function FM(){for(;Te!==null&&!Ut();)y_(Te)}function y_(t){var n=z0(t.alternate,t,Ta);t.memoizedProps=t.pendingProps,n===null?Vu(t):Te=n}function M_(t){var n=t,a=n.alternate;switch(n.tag){case 15:case 0:n=w0(a,n,n.pendingProps,n.type,void 0,Ae);break;case 11:n=w0(a,n,n.pendingProps,n.type.render,n.ref,Ae);break;case 5:qf(n);var o=n;o===Nn&&(Me?(tu(o),o.tag===5&&o.stateNode!=null&&(tn=o.stateNode)):(tu(o),Me=!0));default:F0(a,n),n=Te=fg(n,Ta),n=z0(a,n,Ta)}t.memoizedProps=t.pendingProps,n===null?Vu(t):Te=n}function Hr(t,n,a,o){va=Ls=null,qf(n),br=null,Vo=0;var u=n.return;try{if(AM(t,u,n,a,Ae)){gn=1,Su(t,yi(a,t.current)),Te=null;return}}catch(f){if(u!==null)throw Te=u,f;gn=1,Su(t,yi(a,t.current)),Te=null;return}n.flags&32768?(Me||o===1?t=!0:Lr||(Ae&536870912)!==0?t=!1:(ns=t=!0,(o===2||o===9||o===3||o===6)&&(o=Pn.current,o!==null&&o.tag===13&&(o.flags|=16384))),E_(n,t)):Vu(n)}function Vu(t){var n=t;do{if((n.flags&32768)!==0){E_(n,ns);return}t=n.return;var a=wM(n.alternate,n,Ta);if(a!==null){Te=a;return}if(n=n.sibling,n!==null){Te=n;return}Te=n=t}while(n!==null);gn===0&&(gn=5)}function E_(t,n){do{var a=DM(t.alternate,t);if(a!==null){a.flags&=32767,Te=a;return}if(a=t.return,a!==null&&(a.flags|=32768,a.subtreeFlags=0,a.deletions=null),!n&&(t=t.sibling,t!==null)){Te=t;return}Te=t=a}while(t!==null);gn=6,Te=null}function T_(t,n,a,o,u,f,_,R,B,Z,ot,vt){t.cancelPendingCommit=null;do ku();while(cn!==0);if((Be&6)!==0)throw Error(s(327));if(n!==null){if(n===t.current)throw Error(s(177));t===Qe&&(Te=Qe=null,Ae=0),Ws=n,Bi=t,ta=a,Ih=u,d_=o,HM(t,n,a,_,R,B,vt)}}function HM(t,n,a,o,u,f,_){var R=n.lanes|n.childLanes;if(Ph=R,R|=xf,ur(t,a,R,o,u,f),Ir=null,(a&335544064)===a?(zr=pM(t),o=10262):(zr=null,o=10256),(n.subtreeFlags&o)!==0||(n.flags&o)!==0?(t.callbackNode=null,t.callbackPriority=0,WM(mt,function(){return Vh(),null})):(t.callbackNode=null,t.callbackPriority=0),Cu=!1,o=(n.flags&13878)!==0,(n.subtreeFlags&13878)!==0||o){o=Mt.T,Mt.T=null,u=Nt.p,Nt.p=2,f=Be,Be|=4;try{UM(t,n,a)}finally{Be=f,Nt.p=u,Mt.T=o}}cn=1,Cu?Pr=hE(_,t.containerInfo,zr,Fh,Hh,VM,Gh,Vh,GM):(Fh(),Hh(),Gh())}function GM(t){if(cn!==0){var n=Bi.onRecoverableError;n(t,{componentStack:null})}}function VM(){cn===3&&(cn=0,r_(Ws,Bi),cn=4)}function Fh(){if(cn===1){cn=0;var t=Bi,n=Ws,a=ta,o=(n.flags&13878)!==0;if((n.subtreeFlags&13878)!==0||o){o=Mt.T,Mt.T=null;var u=Nt.p;Nt.p=2;var f=Be;Be|=4;try{tl=Du=!1,a_(n,t,a),a=td;var _=eg(t.containerInfo),R=a.focusedElem,B=a.selectionRange;if(_!==R&&R&&R.ownerDocument&&tg(R.ownerDocument.documentElement,R)){if(B!==null&&pf(R)){var Z=B.start,ot=B.end;if(ot===void 0&&(ot=Z),"selectionStart"in R)R.selectionStart=Z,R.selectionEnd=Math.min(ot,R.value.length);else{var vt=R.ownerDocument||document,j=vt&&vt.defaultView||window;if(j.getSelection){var rt=j.getSelection(),Ht=R.textContent.length,Qt=Math.min(B.start,Ht),ve=B.end===void 0?Qt:Math.min(B.end,Ht);!rt.extend&&Qt>ve&&(_=ve,ve=Qt,Qt=_);var K=$m(R,Qt),k=$m(R,ve);if(K&&k&&(rt.rangeCount!==1||rt.anchorNode!==K.node||rt.anchorOffset!==K.offset||rt.focusNode!==k.node||rt.focusOffset!==k.offset)){var tt=vt.createRange();tt.setStart(K.node,K.offset),rt.removeAllRanges(),Qt>ve?(rt.addRange(tt),rt.extend(k.node,k.offset)):(tt.setEnd(k.node,k.offset),rt.addRange(tt))}}}}for(vt=[],rt=R;rt=rt.parentNode;)rt.nodeType===1&&vt.push({element:rt,left:rt.scrollLeft,top:rt.scrollTop});for(typeof R.focus=="function"&&R.focus(),R=0;R<vt.length;R++){var _t=vt[R];_t.element.scrollLeft=_t.left,_t.element.scrollTop=_t.top}}jr=!!$h,td=$h=null}finally{Be=f,Nt.p=u,Mt.T=o}}t.current=n,cn=2}}function Hh(){if(cn===2){cn=0;var t=Bi,n=Ws,a=(n.flags&8772)!==0;if((n.subtreeFlags&8772)!==0||a){a=Mt.T,Mt.T=null;var o=Nt.p;Nt.p=2;var u=Be;Be|=4;try{J0(t,n.alternate,n)}finally{Be=u,Nt.p=o,Mt.T=a}}cn=3}}function Gh(){if(cn===4||cn===3){cn=0;var t=Pr;Pr=null,It();var n=Bi,a=Ws,o=ta,u=d_,f=(o&335544064)===o?10262:10256;if((a.subtreeFlags&f)!==0||(a.flags&f)!==0?cn=5:(cn=0,Ws=Bi=null,b_(n,n.pendingLanes)),f=n.pendingLanes,f===0&&(as=null),cr(o),a=a.stateNode,ae&&typeof ae.onCommitFiberRoot=="function")try{ae.onCommitFiberRoot(Jt,a,void 0,(a.current.flags&128)===128)}catch{}if(u!==null){a=Mt.T,f=Nt.p,Nt.p=2,Mt.T=null;try{for(var _=n.onRecoverableError,R=0;R<u.length;R++){var B=u[R];_(B.value,{componentStack:B.stack})}}finally{Mt.T=a,Nt.p=f}}if(u=Ir,_=zr,zr=null,u!==null&&(Ir=null,_===null&&(_=[]),t!==null))for(B=0;B<u.length;B++)a=(0,u[B])(_),a!==void 0&&t.finished.finally(a);(ta&3)!==0&&ku(),ea(n),f=n.pendingLanes,(o&261930)!==0&&(f&42)!==0?n===Fu?al++:(al=0,Fu=n):(al=0,Fu=null),sl(0)}}function b_(t,n){(t.pooledCacheLanes&=n)===0&&(n=t.pooledCache,n!=null&&(t.pooledCache=null,Fo(n)))}function ku(){return Pr!==null&&(Pr.skipTransition(),Pr=null),Fh(),Hh(),Gh(),Vh()}function Vh(){if(cn!==5)return!1;var t=Bi,n=Ph;Ph=0;var a=cr(ta),o=Mt.T,u=Nt.p;try{Nt.p=32>a?32:a,Mt.T=null,a=Ih,Ih=null;var f=Bi,_=ta;if(cn=0,Ws=Bi=null,ta=0,(Be&6)!==0)throw Error(s(331));var R=Be;if(Be|=4,c_(f.current),o_(f,f.current,_,a),Be=R,sl(0,!1),ae&&typeof ae.onPostCommitFiberRoot=="function")try{ae.onPostCommitFiberRoot(Jt,f)}catch{}return!0}finally{Nt.p=u,Mt.T=o,b_(t,n)}}function A_(t,n,a){n=yi(a,n),n=sh(t.stateNode,n,2),t=Za(t,n,2),t!==null&&(Fa(t,2),ea(t))}function qe(t,n,a){if(t.tag===3)A_(t,t,a);else for(;n!==null;){if(n.tag===3){A_(n,t,a);break}else if(n.tag===1){var o=n.stateNode;if(typeof n.type.getDerivedStateFromError=="function"||typeof o.componentDidCatch=="function"&&(as===null||!as.has(o))){t=yi(a,t),a=M0(2),o=Za(n,a,2),o!==null&&(E0(a,o,n,t),Fa(o,2),ea(o));break}}n=n.return}}function kh(t,n,a){var o=t.pingCache;if(o===null){o=t.pingCache=new PM;var u=new Set;o.set(n,u)}else u=o.get(n),u===void 0&&(u=new Set,o.set(n,u));u.has(a)||(Lh=!0,u.add(a),t=kM.bind(null,t,n,a),n.then(t,t))}function kM(t,n,a){var o=t.pingCache;o!==null&&o.delete(n),t.pingedLanes|=t.suspendedLanes&a,t.warmLanes&=~a,Qe===t&&(Ae&a)===a&&((gn===4||gn===3&&(Ae&62914560)===Ae&&300>dt()-Iu)&&(Be&2)===0?Fr(t,0):Pu|=a,Or===Ae&&(Or=0)),ea(t)}function R_(t,n){n===0&&(n=or()),t=ws(t,n),t!==null&&(Fa(t,n),ea(t))}function XM(t){var n=t.memoizedState,a=0;n!==null&&(a=n.retryLane),R_(t,a)}function qM(t,n){var a=0;switch(t.tag){case 31:case 13:var o=t.stateNode,u=t.memoizedState;u!==null&&(a=u.retryLane);break;case 19:o=t.stateNode;break;case 22:o=t.stateNode._retryCache;break;default:throw Error(s(314))}o!==null&&o.delete(n),R_(t,a)}function WM(t,n){return Rt(t,n)}var Gr=null,Vr=null,Xh=!1,Xu=!1,qh=!1,rs=0;function ea(t){t!==Vr&&t.next===null&&(Vr===null?Gr=Vr=t:Vr=Vr.next=t),Xu=!0,Xh||(Xh=!0,jM())}function sl(t,n){if(!qh&&Xu){qh=!0;do for(var a=!1,o=Gr;o!==null;){if(t!==0){var u=o.pendingLanes;if(u===0)var f=0;else{var _=o.suspendedLanes,R=o.pingedLanes;f=(1<<31-Yt(42|t)+1)-1,f&=u&~(_&~R),f=f&201326741?f&201326741|1:f?f|2:0}f!==0&&(a=!0,D_(o,f))}else f=Ae,f=rr(o,o===Qe?f:0,o.cancelPendingCommit!==null||o.timeoutHandle!==-1),(f&3)===0||Ba(o,f)||(a=!0,D_(o,f));o=o.next}while(a);qh=!1}}function YM(){C_()}function C_(){Xu=Xh=!1;var t=0;rs!==0&&sE()&&(t=rs);for(var n=dt(),a=null,o=Gr;o!==null;){var u=o.next,f=N_(o,n);f===0?(o.next=null,a===null?Gr=u:a.next=u,u===null&&(Vr=a)):(a=o,(t!==0||(f&3)!==0)&&(Xu=!0)),o=u}cn!==0&&cn!==5||sl(t),rs!==0&&(rs=0)}function N_(t,n){for(var a=t.suspendedLanes,o=t.pingedLanes,u=t.expirationTimes,f=t.pendingLanes&-62914561;0<f;){var _=31-Yt(f),R=1<<_,B=u[_];B===-1?((R&a)===0||(R&o)!==0)&&(u[_]=fa(R,n)):B<=n&&(t.expiredLanes|=R),f&=~R}if(n=Qe,a=Ae,a=rr(t,t===n?a:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),o=t.callbackNode,a===0||t===n&&(Xe===2||Xe===9)||t.cancelPendingCommit!==null)return o!==null&&o!==null&&St(o),t.callbackNode=null,t.callbackPriority=0;if((a&3)===0||Ba(t,a)){if(n=a&-a,n===t.callbackPriority)return n;switch(o!==null&&St(o),cr(a)){case 2:case 8:a=H;break;case 32:a=mt;break;case 268435456:a=Ot;break;default:a=mt}return o=w_.bind(null,t),a=Rt(a,o),t.callbackPriority=n,t.callbackNode=a,n}return o!==null&&o!==null&&St(o),t.callbackPriority=2,t.callbackNode=null,2}function w_(t,n){if(cn!==0&&cn!==5)return t.callbackNode=null,t.callbackPriority=0,null;var a=t.callbackNode;if(ku()&&t.callbackNode!==a)return null;var o=Ae;return o=rr(t,t===Qe?o:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),o===0?null:(m_(t,o,n),N_(t,dt()),t.callbackNode!=null&&t.callbackNode===a?w_.bind(null,t):null)}function D_(t,n){if(ku())return null;m_(t,n,!0)}function jM(){oE(function(){(Be&6)!==0?Rt(Lt,YM):C_()})}function Wh(){if(rs===0){var t=Is;t===0&&(t=on,on<<=1,(on&261888)===0&&(on=256)),rs=t}return rs}function U_(t){return t==null||typeof t=="symbol"||typeof t=="boolean"?null:typeof t=="function"?t:Hl(t)}function KM(t,n,a,o,u){if(n==="submit"&&a&&a.stateNode===u){var f=U_((u[Ln]||null).action),_=o.submitter;_&&(n=(n=_[Ln]||null)?U_(n.formAction):_.getAttribute("formAction"),n!==null&&(f=n,_=null));var R=new Xl("action","action",null,o,u);t.push({event:R,listeners:[{instance:null,listener:function(){if(o.defaultPrevented){if(rs!==0){var B=new FormData(u,_);th(a,{pending:!0,data:B,method:u.method,action:f},null,B)}}else typeof f=="function"&&(R.preventDefault(),B=new FormData(u,_),th(a,{pending:!0,data:B,method:u.method,action:f},f,B))},currentTarget:u}]})}}for(var Yh=0;Yh<vf.length;Yh++){var jh=vf[Yh],ZM=jh.toLowerCase(),QM=jh[0].toUpperCase()+jh.slice(1);Oi(ZM,"on"+QM)}Oi(ag,"onAnimationEnd"),Oi(sg,"onAnimationIteration"),Oi(rg,"onAnimationStart"),Oi("dblclick","onDoubleClick"),Oi("focusin","onFocus"),Oi("focusout","onBlur"),Oi(rM,"onTransitionRun"),Oi(oM,"onTransitionStart"),Oi(lM,"onTransitionCancel"),Oi(og,"onTransitionEnd"),un("onMouseEnter",["mouseout","mouseover"]),un("onMouseLeave",["mouseout","mouseover"]),un("onPointerEnter",["pointerout","pointerover"]),un("onPointerLeave",["pointerout","pointerover"]),Ne("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),Ne("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),Ne("onBeforeInput",["compositionend","keypress","textInput","paste"]),Ne("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),Ne("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),Ne("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var rl="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),JM=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(rl));function L_(t,n){n=(n&4)!==0;for(var a=0;a<t.length;a++){var o=t[a],u=o.event;o=o.listeners;t:{var f=void 0;if(n)for(var _=o.length-1;0<=_;_--){var R=o[_],B=R.instance,Z=R.currentTarget;if(R=R.listener,B!==f&&u.isPropagationStopped())break t;f=R,u.currentTarget=Z;try{f(u)}catch(ot){Yl(ot)}u.currentTarget=null,f=B}else for(_=0;_<o.length;_++){if(R=o[_],B=R.instance,Z=R.currentTarget,R=R.listener,B!==f&&u.isPropagationStopped())break t;f=R,u.currentTarget=Z;try{f(u)}catch(ot){Yl(ot)}u.currentTarget=null,f=B}}}}function be(t,n){var a=n[V];a===void 0&&(a=n[V]=new Set);var o=t+"__bubble";a.has(o)||(O_(n,t,2,!1),a.add(o))}function Kh(t,n,a){var o=0;n&&(o|=4),O_(a,t,o,n)}var qu="_reactListening"+Math.random().toString(36).slice(2);function Zh(t){if(!t[qu]){t[qu]=!0,ln.forEach(function(a){a!=="selectionchange"&&(JM.has(a)||Kh(a,!1,t),Kh(a,!0,t))});var n=t.nodeType===9?t:t.ownerDocument;n===null||n[qu]||(n[qu]=!0,Kh("selectionchange",!1,n))}}function O_(t,n,a,o){switch(Ev(n)){case 2:var u=XE;break;case 8:u=qE;break;default:u=gd}a=u.bind(null,n,a,t),u=void 0,!af||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(u=!0),o?u!==void 0?t.addEventListener(n,a,{capture:!0,passive:u}):t.addEventListener(n,a,!0):u!==void 0?t.addEventListener(n,a,{passive:u}):t.addEventListener(n,a,!1)}function Qh(t,n,a,o,u){var f=o;if((n&1)===0&&(n&2)===0&&o!==null)t:for(;;){if(o===null)return;var _=o.tag;if(_===3||_===4){var R=o.stateNode.containerInfo;if(R===u)break;if(_===4)for(_=o.return;_!==null;){var B=_.tag;if((B===3||B===4)&&_.stateNode.containerInfo===u)return;_=_.return}for(;R!==null;){if(_=Ft(R),_===null)return;if(B=_.tag,B===5||B===6||B===26||B===27){o=f=_;continue t}R=R.parentNode}}o=o.return}Om(function(){var Z=f,ot=ef(a),vt=[];t:{var j=lg.get(t);if(j!==void 0){var rt=Xl,Ht=t;switch(t){case"keypress":if(Vl(a)===0)break t;case"keydown":case"keyup":rt=Iy;break;case"focusin":Ht="focus",rt=lf;break;case"focusout":Ht="blur",rt=lf;break;case"beforeblur":case"afterblur":rt=lf;break;case"click":if(a.button===2)break t;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":rt=zm;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":rt=Ty;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":rt=Gy;break;case ag:case sg:case rg:rt=Ry;break;case og:rt=ky;break;case"scroll":case"scrollend":rt=My;break;case"wheel":rt=qy;break;case"copy":case"cut":case"paste":rt=Ny;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":rt=Fm;break;case"submit":rt=Fy;break;case"toggle":case"beforetoggle":rt=Yy}var Qt=(n&4)!==0,ve=!Qt&&(t==="scroll"||t==="scrollend"),K=Qt?j!==null?j+"Capture":null:j;Qt=[];for(var k=Z,tt;k!==null;){var _t=k;if(tt=_t.stateNode,_t=_t.tag,_t!==5&&_t!==26&&_t!==27||tt===null||K===null||(_t=Co(k,K),_t!=null&&Qt.push(ol(k,_t,tt))),ve)break;k=k.return}0<Qt.length&&(j=new rt(j,Ht,null,a,ot),vt.push({event:j,listeners:Qt}))}}if((n&7)===0){t:{if(rt=t==="mouseover"||t==="pointerover",j=t==="mouseout"||t==="pointerout",rt&&a!==tf&&(Ht=a.relatedTarget||a.fromElement)&&(Ft(Ht)||Ht[C]))break t;(j||rt)&&(Ht=ot.window===ot?ot:(rt=ot.ownerDocument)?rt.defaultView||rt.parentWindow:window,j?(rt=a.relatedTarget||a.toElement,j=Z,rt=rt?Ft(rt):null,rt!==null&&(ve=c(rt),Qt=rt.tag,rt!==ve||Qt!==5&&Qt!==27&&Qt!==6)&&(rt=null)):(j=null,rt=Z),j!==rt&&(Qt=zm,_t="onMouseLeave",K="onMouseEnter",k="mouse",(t==="pointerout"||t==="pointerover")&&(Qt=Fm,_t="onPointerLeave",K="onPointerEnter",k="pointer"),ve=j==null?Ht:re(j),tt=rt==null?Ht:re(rt),Ht=new Qt(_t,k+"leave",j,a,ot),Ht.target=ve,Ht.relatedTarget=tt,_t=null,Ft(ot)===Z&&(Qt=new Qt(K,k+"enter",rt,a,ot),Qt.target=tt,Qt.relatedTarget=ve,_t=Qt),ve=_t,Qt=j&&rt?I(j,rt,$M):null,j!==null&&P_(vt,Ht,j,Qt,!1),rt!==null&&ve!==null&&P_(vt,ve,rt,Qt,!0)))}t:{if(j=Z?re(Z):window,rt=j.nodeName&&j.nodeName.toLowerCase(),rt==="select"||rt==="input"&&j.type==="file")var jt=Ym;else if(qm(j))if(jm)jt=iM;else{jt=eM;var Re=tM}else rt=j.nodeName,!rt||rt.toLowerCase()!=="input"||j.type!=="checkbox"&&j.type!=="radio"?Z&&$c(Z.elementType)&&(jt=Ym):jt=nM;if(jt&&(jt=jt(t,Z))){Wm(vt,jt,a,ot);break t}Re&&Re(t,j,Z)}switch(Re=Z?re(Z):window,t){case"focusin":(qm(Re)||Re.contentEditable==="true")&&(gr=Re,mf=Z,Io=null);break;case"focusout":Io=mf=gr=null;break;case"mousedown":gf=!0;break;case"contextmenu":case"mouseup":case"dragend":gf=!1,ng(vt,a,ot);break;case"selectionchange":if(sM)break;case"keydown":case"keyup":ng(vt,a,ot)}var te;if(cf)t:{switch(t){case"compositionstart":var oe="onCompositionStart";break t;case"compositionend":oe="onCompositionEnd";break t;case"compositionupdate":oe="onCompositionUpdate";break t}oe=void 0}else mr?km(t,a)&&(oe="onCompositionEnd"):t==="keydown"&&a.keyCode===229&&(oe="onCompositionStart");oe&&(Hm&&a.locale!=="ko"&&(mr||oe!=="onCompositionStart"?oe==="onCompositionEnd"&&mr&&(te=Pm()):(Ga=ot,sf="value"in Ga?Ga.value:Ga.textContent,mr=!0)),Re=Wu(Z,oe),0<Re.length&&(oe=new Bm(oe,t,null,a,ot),vt.push({event:oe,listeners:Re}),te?oe.data=te:(te=Xm(a),te!==null&&(oe.data=te)))),(te=Ky?Zy(t,a):Qy(t,a))&&(oe=Wu(Z,"onBeforeInput"),0<oe.length&&(Re=new Bm("onBeforeInput","beforeinput",null,a,ot),vt.push({event:Re,listeners:oe}),Re.data=te)),KM(vt,t,Z,a,ot)}L_(vt,n)})}function ol(t,n,a){return{instance:t,listener:n,currentTarget:a}}function Wu(t,n){for(var a=n+"Capture",o=[];t!==null;){var u=t,f=u.stateNode;if(u=u.tag,u!==5&&u!==26&&u!==27||f===null||(u=Co(t,a),u!=null&&o.unshift(ol(t,u,f)),u=Co(t,n),u!=null&&o.push(ol(t,u,f))),t.tag===3)return o;t=t.return}return[]}function $M(t){if(t===null)return null;do t=t.return;while(t&&t.tag!==5&&t.tag!==27);return t||null}function P_(t,n,a,o,u){for(var f=n._reactName,_=[];a!==null&&a!==o;){var R=a,B=R.alternate,Z=R.stateNode;if(R=R.tag,B!==null&&B===o)break;R!==5&&R!==26&&R!==27||Z===null||(B=Z,u?(Z=Co(a,f),Z!=null&&_.unshift(ol(a,Z,B))):u||(Z=Co(a,f),Z!=null&&_.push(ol(a,Z,B)))),a=a.return}_.length!==0&&t.push({event:n,listeners:_})}var tE=/\r\n?/g,eE=/\u0000|\uFFFD/g;function I_(t){return(typeof t=="string"?t:""+t).replace(tE,`
`).replace(eE,"")}function z_(t,n){return n=I_(n),I_(t)===n}function We(t,n,a,o,u,f){switch(a){case"children":if(typeof o=="string")n==="body"||n==="textarea"&&o===""||hr(t,o);else if(typeof o=="number"||typeof o=="bigint")n!=="body"&&hr(t,""+o);else return;break;case"className":_i(t,"class",o);break;case"tabIndex":_i(t,"tabindex",o);break;case"dir":case"role":case"viewBox":case"width":case"height":_i(t,a,o);break;case"style":Um(t,o,f);return;case"data":if(n!=="object"){_i(t,"data",o);break}case"src":case"href":if(o===""&&(n!=="a"||a!=="href")){t.removeAttribute(a);break}if(o==null||typeof o=="function"||typeof o=="symbol"||typeof o=="boolean"){t.removeAttribute(a);break}o=Hl(o),t.setAttribute(a,o);break;case"action":case"formAction":if(typeof o=="function"){t.setAttribute(a,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof f=="function"&&(a==="formAction"?(n!=="input"&&We(t,n,"name",u.name,u,null),We(t,n,"formEncType",u.formEncType,u,null),We(t,n,"formMethod",u.formMethod,u,null),We(t,n,"formTarget",u.formTarget,u,null)):(We(t,n,"encType",u.encType,u,null),We(t,n,"method",u.method,u,null),We(t,n,"target",u.target,u,null)));if(o==null||typeof o=="symbol"||typeof o=="boolean"){t.removeAttribute(a);break}o=Hl(o),t.setAttribute(a,o);break;case"onClick":o!=null&&(t.onclick=qi);return;case"onScroll":o!=null&&be("scroll",t);return;case"onScrollEnd":o!=null&&be("scrollend",t);return;case"dangerouslySetInnerHTML":if(o!=null){if(typeof o!="object"||!("__html"in o))throw Error(s(61));if(a=o.__html,a!=null){if(u.children!=null)throw Error(s(60));f?.__html!==a&&(t.innerHTML=a)}}break;case"multiple":t.multiple=o&&typeof o!="function"&&typeof o!="symbol";break;case"muted":t.muted=o&&typeof o!="function"&&typeof o!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(o==null||typeof o=="function"||typeof o=="boolean"||typeof o=="symbol"){t.removeAttribute("xlink:href");break}a=Hl(o),t.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",a);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":o!=null&&typeof o!="function"&&typeof o!="symbol"?t.setAttribute(a,o):t.removeAttribute(a);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":o&&typeof o!="function"&&typeof o!="symbol"?t.setAttribute(a,""):t.removeAttribute(a);break;case"capture":case"download":o===!0?t.setAttribute(a,""):o!==!1&&o!=null&&typeof o!="function"&&typeof o!="symbol"?t.setAttribute(a,o):t.removeAttribute(a);break;case"cols":case"rows":case"size":case"span":o!=null&&typeof o!="function"&&typeof o!="symbol"&&!isNaN(o)&&1<=o?t.setAttribute(a,o):t.removeAttribute(a);break;case"rowSpan":case"start":o==null||typeof o=="function"||typeof o=="symbol"||isNaN(o)?t.removeAttribute(a):t.setAttribute(a,o);break;case"popover":be("beforetoggle",t),be("toggle",t),ri(t,"popover",o);break;case"xlinkActuate":me(t,"http://www.w3.org/1999/xlink","xlink:actuate",o);break;case"xlinkArcrole":me(t,"http://www.w3.org/1999/xlink","xlink:arcrole",o);break;case"xlinkRole":me(t,"http://www.w3.org/1999/xlink","xlink:role",o);break;case"xlinkShow":me(t,"http://www.w3.org/1999/xlink","xlink:show",o);break;case"xlinkTitle":me(t,"http://www.w3.org/1999/xlink","xlink:title",o);break;case"xlinkType":me(t,"http://www.w3.org/1999/xlink","xlink:type",o);break;case"xmlBase":me(t,"http://www.w3.org/XML/1998/namespace","xml:base",o);break;case"xmlLang":me(t,"http://www.w3.org/XML/1998/namespace","xml:lang",o);break;case"xmlSpace":me(t,"http://www.w3.org/XML/1998/namespace","xml:space",o);break;case"is":ri(t,"is",o);break;case"innerText":case"textContent":return;default:if(!(2<a.length)||a[0]!=="o"&&a[0]!=="O"||a[1]!=="n"&&a[1]!=="N")a=Sy.get(a)||a,ri(t,a,o);else return}ue=!0}function Jh(t,n,a,o,u,f){switch(a){case"style":Um(t,o,f);return;case"dangerouslySetInnerHTML":if(o!=null){if(typeof o!="object"||!("__html"in o))throw Error(s(61));if(a=o.__html,a!=null){if(u.children!=null)throw Error(s(60));f?.__html!==a&&(t.innerHTML=a)}}break;case"children":if(typeof o=="string")hr(t,o);else if(typeof o=="number"||typeof o=="bigint")hr(t,""+o);else return;break;case"onScroll":o!=null&&be("scroll",t);return;case"onScrollEnd":o!=null&&be("scrollend",t);return;case"onClick":o!=null&&(t.onclick=qi);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:if(!ke.hasOwnProperty(a))t:{if(a[0]==="o"&&a[1]==="n"&&(u=a.endsWith("Capture"),f=a.slice(2,u?a.length-7:void 0),n=t[Ln]||null,n=n!=null?n[a]:null,typeof n=="function"&&t.removeEventListener(f,n,u),typeof o=="function")){typeof n!="function"&&n!==null&&(a in t?t[a]=null:t.hasAttribute(a)&&t.removeAttribute(a)),t.addEventListener(f,o,u);break t}ue=!0,a in t?t[a]=o:o===!0?t.setAttribute(a,""):ri(t,a,o)}return}ue=!0}function Bn(t,n,a){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":be("error",t),be("load",t);var o=!1,u=!1,f;for(f in a)if(a.hasOwnProperty(f)){var _=a[f];if(_!=null)switch(f){case"src":o=!0;break;case"srcSet":u=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(s(137,n));default:We(t,n,f,_,a,null)}}u&&We(t,n,"srcSet",a.srcSet,a,null),o&&We(t,n,"src",a.src,a,null);return;case"input":be("invalid",t);var R=f=_=u=null,B=null,Z=null;for(o in a)if(a.hasOwnProperty(o)){var ot=a[o];if(ot!=null)switch(o){case"name":u=ot;break;case"type":_=ot;break;case"checked":B=ot;break;case"defaultChecked":Z=ot;break;case"value":f=ot;break;case"defaultValue":R=ot;break;case"children":case"dangerouslySetInnerHTML":if(ot!=null)throw Error(s(137,n));break;default:We(t,n,o,ot,a,null)}}Cm(t,f,R,B,Z,_,u,!1);return;case"select":be("invalid",t),o=_=f=null;for(u in a)if(a.hasOwnProperty(u)&&(R=a[u],R!=null))switch(u){case"value":f=R;break;case"defaultValue":_=R;break;case"multiple":o=R;default:We(t,n,u,R,a,null)}n=f,a=_,t.multiple=!!o,n!=null?fr(t,!!o,n,!1):a!=null&&fr(t,!!o,a,!0);return;case"textarea":be("invalid",t),f=u=o=null;for(_ in a)if(a.hasOwnProperty(_)&&(R=a[_],R!=null))switch(_){case"value":o=R;break;case"defaultValue":u=R;break;case"children":f=R;break;case"dangerouslySetInnerHTML":if(R!=null)throw Error(s(91));break;default:We(t,n,_,R,a,null)}wm(t,o,u,f);return;case"option":for(B in a)a.hasOwnProperty(B)&&(o=a[B],o!=null)&&(B==="selected"?t.selected=o&&typeof o!="function"&&typeof o!="symbol":We(t,n,B,o,a,null));return;case"dialog":be("beforetoggle",t),be("toggle",t),be("cancel",t),be("close",t);break;case"iframe":case"object":be("load",t);break;case"video":case"audio":for(o=0;o<rl.length;o++)be(rl[o],t);break;case"image":be("error",t),be("load",t);break;case"details":be("toggle",t);break;case"embed":case"source":case"link":be("error",t),be("load",t);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(Z in a)if(a.hasOwnProperty(Z)&&(o=a[Z],o!=null))switch(Z){case"children":case"dangerouslySetInnerHTML":throw Error(s(137,n));default:We(t,n,Z,o,a,null)}return;default:if($c(n)){for(ot in a)a.hasOwnProperty(ot)&&(o=a[ot],o!==void 0&&Jh(t,n,ot,o,a,void 0));return}}for(R in a)a.hasOwnProperty(R)&&(o=a[R],o!=null&&We(t,n,R,o,a,null))}var nE={};function iE(t,n,a,o){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var u=null,f=null,_=null,R=null,B=null,Z=null,ot=null;for(rt in a){var vt=a[rt];if(a.hasOwnProperty(rt)&&vt!=null)switch(rt){case"checked":break;case"value":break;case"defaultValue":B=vt;default:o.hasOwnProperty(rt)||We(t,n,rt,null,o,vt)}}for(var j in o){var rt=o[j];if(vt=a[j],o.hasOwnProperty(j)&&(rt!=null||vt!=null))switch(j){case"type":rt!==vt&&(ue=!0),f=rt;break;case"name":rt!==vt&&(ue=!0),u=rt;break;case"checked":rt!==vt&&(ue=!0),Z=rt;break;case"defaultChecked":rt!==vt&&(ue=!0),ot=rt;break;case"value":rt!==vt&&(ue=!0),_=rt;break;case"defaultValue":rt!==vt&&(ue=!0),R=rt;break;case"children":case"dangerouslySetInnerHTML":if(rt!=null)throw Error(s(137,n));break;default:rt!==vt&&We(t,n,j,rt,o,vt)}}Qc(t,_,R,B,Z,ot,f,u);return;case"select":rt=_=R=j=null;for(f in a)if(B=a[f],a.hasOwnProperty(f)&&B!=null)switch(f){case"value":break;case"multiple":rt=B;default:o.hasOwnProperty(f)||We(t,n,f,null,o,B)}for(u in o)if(f=o[u],B=a[u],o.hasOwnProperty(u)&&(f!=null||B!=null))switch(u){case"value":f!==B&&(ue=!0),j=f;break;case"defaultValue":f!==B&&(ue=!0),R=f;break;case"multiple":f!==B&&(ue=!0),_=f;default:f!==B&&We(t,n,u,f,o,B)}n=R,a=_,o=rt,j!=null?fr(t,!!a,j,!1):!!o!=!!a&&(n!=null?fr(t,!!a,n,!0):fr(t,!!a,a?[]:"",!1));return;case"textarea":rt=j=null;for(R in a)if(u=a[R],a.hasOwnProperty(R)&&u!=null&&!o.hasOwnProperty(R))switch(R){case"value":break;case"children":break;default:We(t,n,R,null,o,u)}for(_ in o)if(u=o[_],f=a[_],o.hasOwnProperty(_)&&(u!=null||f!=null))switch(_){case"value":u!==f&&(ue=!0),j=u;break;case"defaultValue":u!==f&&(ue=!0),rt=u;break;case"children":break;case"dangerouslySetInnerHTML":if(u!=null)throw Error(s(91));break;default:u!==f&&We(t,n,_,u,o,f)}Nm(t,j,rt);return;case"option":for(var Ht in a)j=a[Ht],a.hasOwnProperty(Ht)&&j!=null&&!o.hasOwnProperty(Ht)&&(Ht==="selected"?t.selected=!1:We(t,n,Ht,null,o,j));for(B in o)j=o[B],rt=a[B],o.hasOwnProperty(B)&&j!==rt&&(j!=null||rt!=null)&&(B==="selected"?(j!==rt&&(ue=!0),t.selected=j&&typeof j!="function"&&typeof j!="symbol"):We(t,n,B,j,o,rt));return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var Qt in a)j=a[Qt],a.hasOwnProperty(Qt)&&j!=null&&!o.hasOwnProperty(Qt)&&We(t,n,Qt,null,o,j);for(Z in o)if(j=o[Z],rt=a[Z],o.hasOwnProperty(Z)&&j!==rt&&(j!=null||rt!=null))switch(Z){case"children":case"dangerouslySetInnerHTML":if(j!=null)throw Error(s(137,n));break;default:We(t,n,Z,j,o,rt)}return;default:if($c(n)){for(var ve in a)j=a[ve],a.hasOwnProperty(ve)&&j!==void 0&&!o.hasOwnProperty(ve)&&Jh(t,n,ve,void 0,o,j);for(ot in o)j=o[ot],rt=a[ot],!o.hasOwnProperty(ot)||j===rt||j===void 0&&rt===void 0||Jh(t,n,ot,j,o,rt);return}}for(var K in a)j=a[K],a.hasOwnProperty(K)&&j!=null&&!o.hasOwnProperty(K)&&We(t,n,K,null,o,j);for(vt in o)j=o[vt],rt=a[vt],!o.hasOwnProperty(vt)||j===rt||j==null&&rt==null||We(t,n,vt,j,o,rt)}function B_(t){switch(t){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function aE(){if(typeof performance.getEntriesByType=="function"){for(var t=0,n=0,a=performance.getEntriesByType("resource"),o=0;o<a.length;o++){var u=a[o],f=u.transferSize,_=u.initiatorType,R=u.duration;if(f&&R&&B_(_)){for(_=0,R=u.responseEnd,o+=1;o<a.length;o++){var B=a[o],Z=B.startTime;if(Z>R)break;var ot=B.transferSize,vt=B.initiatorType;ot&&B_(vt)&&(B=B.responseEnd,_+=ot*(B<R?1:(R-Z)/(B-Z)))}if(--o,n+=8*(f+_)/(u.duration/1e3),t++,10<t)break}}if(0<t)return n/t/1e6}return navigator.connection&&(t=navigator.connection.downlink,typeof t=="number")?t:5}var $h=null,td=null;function ll(t){return t.nodeType===9?t:t.ownerDocument}function F_(t){switch(t){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function H_(t,n){if(t===0)switch(n){case"svg":return 1;case"math":return 2;default:return 0}return t===1&&n==="foreignObject"?0:t}function G_(t,n,a,o){return a=ll(a).createElement(t),a[Tn]=o,a[Ln]=n,Bn(a,t,n),zt(a),a}function ed(t,n){return t==="textarea"||t==="noscript"||typeof n.children=="string"||typeof n.children=="number"||typeof n.children=="bigint"||typeof n.dangerouslySetInnerHTML=="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}var nd=null;function sE(){var t=window.event;return t&&t.type==="popstate"?t===nd?!1:(nd=t,!0):(nd=null,!1)}var id=typeof setTimeout=="function"?setTimeout:void 0,rE=typeof clearTimeout=="function"?clearTimeout:void 0,V_=typeof Promise=="function"?Promise:void 0,k_=typeof requestAnimationFrame=="function"?requestAnimationFrame:id,oE=typeof queueMicrotask=="function"?queueMicrotask:typeof V_<"u"?function(t){return V_.resolve(null).then(t).catch(lE)}:id;function lE(t){setTimeout(function(){throw t})}function os(t){return t==="head"}function X_(t,n){var a=n,o=0;do{var u=a.nextSibling;if(t.removeChild(a),u&&u.nodeType===8)if(a=u.data,a==="/$"||a==="/&"){if(o===0){t.removeChild(u),Kr(n);return}o--}else if(a==="$"||a==="$?"||a==="$~"||a==="$!"||a==="&")o++;else if(a==="html")fd(t.ownerDocument.documentElement);else if(a==="head"){a=t.ownerDocument.head,fd(a);for(var f=a.firstChild;f;){var _=f.nextSibling,R=f.nodeName;f[wt]||R==="SCRIPT"||R==="STYLE"||R==="LINK"&&f.rel.toLowerCase()==="stylesheet"||a.removeChild(f),f=_}}else a==="body"&&fd(t.ownerDocument.body);a=u}while(a);Kr(n)}function q_(t,n){var a=t;t=0;do{var o=a.nextSibling;if(a.nodeType===1?n?(a._stashedDisplay=a.style.display,a.style.display="none"):(a.style.display=a._stashedDisplay||"",a.getAttribute("style")===""&&a.removeAttribute("style")):a.nodeType===3&&(n?(a._stashedText=a.nodeValue,a.nodeValue=""):a.nodeValue=a._stashedText||""),o&&o.nodeType===8)if(a=o.data,a==="/$"){if(t===0)break;t--}else a!=="$"&&a!=="$?"&&a!=="$~"&&a!=="$!"||t++;a=o}while(a)}function W_(t,n,a){if(n=CSS.escape(n)!==n?"r-"+btoa(n).replace(/=/g,""):n,t.style.viewTransitionName=n,a!=null&&(t.style.viewTransitionClass=a),a=getComputedStyle(t),a.display==="inline"){if(n=t.getClientRects(),n.length===1)var o=1;else for(var u=o=0;u<n.length;u++){var f=n[u];0<f.width&&0<f.height&&o++}o===1&&(t=t.style,t.display=n.length===1?"inline-block":"block",t.marginTop="-"+a.paddingTop,t.marginBottom="-"+a.paddingBottom)}}function Y_(t,n){t=t.style,n=n.style;var a=n!=null?n.hasOwnProperty("viewTransitionName")?n.viewTransitionName:n.hasOwnProperty("view-transition-name")?n["view-transition-name"]:null:null;t.viewTransitionName=a==null||typeof a=="boolean"?"":(""+a).trim(),a=n!=null?n.hasOwnProperty("viewTransitionClass")?n.viewTransitionClass:n.hasOwnProperty("view-transition-class")?n["view-transition-class"]:null:null,t.viewTransitionClass=a==null||typeof a=="boolean"?"":(""+a).trim(),t.display==="inline-block"&&(n==null?t.display=t.margin="":(a=n.display,t.display=a==null||typeof a=="boolean"?"":a,a=n.margin,a!=null?t.margin=a:(a=n.hasOwnProperty("marginTop")?n.marginTop:n["margin-top"],t.marginTop=a==null||typeof a=="boolean"?"":a,n=n.hasOwnProperty("marginBottom")?n.marginBottom:n["margin-bottom"],t.marginBottom=n==null||typeof n=="boolean"?"":n)))}function uE(t,n,a){return a=a.ownerDocument.defaultView,{rect:t,abs:n.position==="absolute"||n.position==="fixed",clip:n.clipPath!=="none"||n.overflow!=="visible"||n.filter!=="none"||n.mask!=="none"||n.mask!=="none"||n.borderRadius!=="0px",view:0<=t.bottom&&0<=t.right&&t.top<=a.innerHeight&&t.left<=a.innerWidth}}function ad(t){var n=t.getBoundingClientRect(),a=getComputedStyle(t);return uE(n,a,t)}function cE(t){return t.documentElement.clientHeight}function fE(t){this.addEventListener("load",t),this.addEventListener("error",t)}function hE(t,n,a,o,u,f,_,R,B){var Z=n.nodeType===9?n:n.ownerDocument;try{var ot=Z.startViewTransition({update:function(){var j=Z.defaultView,rt=j.navigation&&j.navigation.transition,Ht=Z.fonts.status;o();var Qt=[];if(Ht==="loaded"&&(cE(Z),Z.fonts.status==="loading"&&Qt.push(Z.fonts.ready)),Ht=Qt.length,t!==null)for(var ve=t.suspenseyImages,K=0,k=0;k<ve.length;k++){var tt=ve[k];if(!tt.complete){var _t=tt.getBoundingClientRect();if(0<_t.bottom&&0<_t.right&&_t.top<j.innerHeight&&_t.left<j.innerWidth){if(K+=pv(tt),K>Ku){Qt.length=Ht;break}tt=new Promise(fE.bind(tt)),Qt.push(tt)}}}if(0<Qt.length)return j=Promise.race([Promise.all(Qt),new Promise(function(jt){return setTimeout(jt,500)})]).then(u,u),(rt?Promise.allSettled([rt.finished,j]):j).then(f,f);if(u(),rt)return rt.finished.then(f,f);f()},types:a});Z.__reactViewTransition=ot;var vt=[];return ot.ready.then(function(){for(var j=Z.documentElement.getAnimations({subtree:!0}),rt=0;rt<j.length;rt++){var Ht=j[rt],Qt=Ht.effect,ve=Qt.pseudoElement;if(ve!=null&&ve.startsWith("::view-transition")){vt.push(Ht),Ht=Qt.getKeyframes();for(var K=ve=void 0,k=!0,tt=0;tt<Ht.length;tt++){var _t=Ht[tt],jt=_t.width;if(ve===void 0)ve=jt;else if(ve!==jt){k=!1;break}if(jt=_t.height,K===void 0)K=jt;else if(K!==jt){k=!1;break}delete _t.width,delete _t.height,_t.transform==="none"&&delete _t.transform}k&&ve!==void 0&&K!==void 0&&(Qt.setKeyframes(Ht),k=getComputedStyle(Qt.target,Qt.pseudoElement),k.width!==ve||k.height!==K)&&(k=Ht[0],k.width=ve,k.height=K,k=Ht[Ht.length-1],k.width=ve,k.height=K,Qt.setKeyframes(Ht))}}_()},function(j){Z.__reactViewTransition===ot&&(Z.__reactViewTransition=null);try{typeof j=="object"&&j!==null&&j.name==="InvalidStateError"&&(j.message==="View transition was skipped because document visibility state is hidden."||j.message==="Skipping view transition because document visibility state has become hidden."||j.message==="Skipping view transition because viewport size changed."||j.message==="Transition was aborted because of invalid state")&&(j=null),j!==null&&B(j)}finally{o(),u(),_()}}),ot.finished.finally(function(){for(var j=0;j<vt.length;j++)vt[j].cancel();Z.__reactViewTransition===ot&&(Z.__reactViewTransition=null),R()}),ot}catch{return o(),u(),_(),null}}function Ys(t,n){this._scope=document.documentElement,this._selector="::view-transition-"+t+"("+n+")"}Ys.prototype.animate=function(t,n){return n=typeof n=="number"?{duration:n}:E({},n),n.pseudoElement=this._selector,this._scope.animate(t,n)},Ys.prototype.getAnimations=function(){for(var t=this._scope,n=this._selector,a=t.getAnimations({subtree:!0}),o=[],u=0;u<a.length;u++){var f=a[u].effect;f!==null&&f.target===t&&f.pseudoElement===n&&o.push(a[u])}return o},Ys.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function j_(t){return{name:t,group:new Ys("group",t),imagePair:new Ys("image-pair",t),old:new Ys("old",t),new:new Ys("new",t)}}function di(t){this._fragmentFiber=t,this._observers=this._eventListeners=null}di.prototype.addEventListener=function(t,n,a){var o=null,u=null;if(!(a!=null&&typeof a!="boolean"&&(o=a.signal||null,o!==null&&o.aborted))){this._eventListeners===null&&(this._eventListeners=[]);var f=this._eventListeners;if(Z_(f,t,n,a)===-1){var _=this,R=n;a!=null&&typeof a!="boolean"&&a.once===!0&&(R=function(B){_.removeEventListener(t,n,a),typeof n=="function"?n.call(this,B):n.handleEvent(B)}),o!==null&&(u=_.removeEventListener.bind(_,t,n,a),o.addEventListener("abort",u,{once:!0}),u=o.removeEventListener.bind(o,"abort",u)),o=kr(a),f.push({type:t,listener:n,optionsOrUseCapture:a,attachedListener:R,cleanup:u}),g(this._fragmentFiber.child,!1,dE,t,R,o)}this._eventListeners=f}};function dE(t,n,a,o){return x(t).addEventListener(n,a,o),!1}di.prototype.removeEventListener=function(t,n,a){var o=this._eventListeners;if(o!==null&&(n=Z_(o,t,n,a),n!==-1)){var u=o[n];a=u.attachedListener;var f=u.cleanup;u=kr(u.optionsOrUseCapture),g(this._fragmentFiber.child,!1,pE,t,a,u),o.splice(n,1),f!==null&&f()}};function pE(t,n,a,o){return x(t).removeEventListener(n,a,o),!1}function kr(t){return t!=null&&typeof t!="boolean"&&(t.once===!0||t.signal instanceof AbortSignal)?{capture:t.capture,passive:t.passive}:t}function K_(t){return t==null?"c=0":typeof t=="boolean"?"c="+(t?"1":"0"):"c="+(t.capture?"1":"0")}function Z_(t,n,a,o){if(t.length===0)return-1;o=K_(o);for(var u=0;u<t.length;u++){var f=t[u];if(f.type===n&&f.listener===a&&K_(f.optionsOrUseCapture)===o)return u}return-1}di.prototype.dispatchEvent=function(t){var n=v(this._fragmentFiber);if(n===null)return!0;n=x(n);var a=this._eventListeners;if(a!==null&&0<a.length||!t.bubbles){var o=n.nodeType===9?n.createComment(""):document.createTextNode("");if(a)for(var u=0;u<a.length;u++){var f=a[u];o.addEventListener(f.type,f.attachedListener,kr(f.optionsOrUseCapture))}if(n.appendChild(o),t=o.dispatchEvent(t),a)for(u=0;u<a.length;u++)f=a[u],o.removeEventListener(f.type,f.attachedListener,kr(f.optionsOrUseCapture));return n.removeChild(o),t}return n.dispatchEvent(t)},di.prototype.focus=function(t){g(this._fragmentFiber.child,!0,Q_,t,void 0,void 0)};function Q_(t,n){return t.tag===6?!1:(t=x(t),AE(t,n))}di.prototype.focusLast=function(t){var n=[];g(this._fragmentFiber.child,!0,sd,n,void 0,void 0);for(var a=n.length-1;0<=a&&!Q_(n[a],t);a--);};function sd(t,n){return n.push(t),!1}di.prototype.blur=function(){var t=v(this._fragmentFiber);t!==null&&(t=x(t),t=ll(t).activeElement,t!==null&&g(this._fragmentFiber.child,!1,mE,t,void 0,void 0))};function mE(t,n){return t.tag===6?!1:(t=x(t),t===n||t.contains(n)?(n.blur(),!0):!1)}di.prototype.observeUsing=function(t){this._observers===null&&(this._observers=new Set),this._observers.add(t),g(this._fragmentFiber.child,!1,gE,t,void 0,void 0)};function gE(t,n){return t.tag===6||(t=x(t),n.observe(t)),!1}di.prototype.unobserveUsing=function(t){var n=this._observers;if(n!==null&&n.has(t)){n.delete(t),g(this._fragmentFiber.child,!1,_E,t,void 0,void 0);for(var a=n=0;a<Fi.length;a++){var o=Fi[a];o.fragmentInstance===this&&o.observer===t?t.unobserve(o.instance):Fi[n++]=o}Fi.length=n}};function _E(t,n){return t.tag===6||(t=x(t),n.unobserve(t)),!1}var Fi=[],rd=!1;function vE(t,n,a){Fi.push({fragmentInstance:t,observer:n,instance:a}),rd||(rd=!0,RE(function(){rd=!1;var o=Fi;Fi=[];for(var u=0;u<o.length;u++){var f=o[u];f.observer.unobserve(f.instance)}}))}di.prototype.getClientRects=function(){var t=[];return g(this._fragmentFiber.child,!1,xE,t,void 0,void 0),t};function xE(t,n){if(t.tag===6){t=t.stateNode;var a=t.ownerDocument.createRange();a.selectNodeContents(t),n.push.apply(n,a.getClientRects())}else t=x(t),n.push.apply(n,t.getClientRects());return!1}di.prototype.getRootNode=function(t){var n=v(this._fragmentFiber);return n===null?this:x(n).getRootNode(t)},di.prototype.compareDocumentPosition=function(t){var n=v(this._fragmentFiber);if(n===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var a=[];g(this._fragmentFiber.child,!1,sd,a,void 0,void 0);var o=x(n);if(a.length===0){if(a=o,M(this._fragmentFiber)){t:{for(n=this._fragmentFiber.return;n!==null;){if(n.tag===4){n=n.stateNode.containerInfo;break t}if(n.tag===3||n.tag===5||n.tag===27)break;n=n.return}n=null}n!=null&&(a=n)}n=this._fragmentFiber;var u=o=a.compareDocumentPosition(t);return a===t?u=Node.DOCUMENT_POSITION_CONTAINS:o&Node.DOCUMENT_POSITION_CONTAINED_BY&&(a=b(n)[1],a===null?u=Node.DOCUMENT_POSITION_PRECEDING:(t=x(a).compareDocumentPosition(t),u=t===0||t&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),u|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}n=x(a[0]),u=x(a[a.length-1]);var f=M(this._fragmentFiber)?n.parentElement:o;if(f==null)return Node.DOCUMENT_POSITION_DISCONNECTED;o=f.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_CONTAINED_BY,f=f.compareDocumentPosition(u)&Node.DOCUMENT_POSITION_CONTAINED_BY;var _=n.compareDocumentPosition(t),R=u.compareDocumentPosition(t),B=_&Node.DOCUMENT_POSITION_CONTAINED_BY||R&Node.DOCUMENT_POSITION_CONTAINED_BY;return R=o&&f&&_&Node.DOCUMENT_POSITION_FOLLOWING&&R&Node.DOCUMENT_POSITION_PRECEDING,n=o&&n===t||f&&u===t||B||R?Node.DOCUMENT_POSITION_CONTAINED_BY:!o&&n===t||!f&&u===t?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:_,n&Node.DOCUMENT_POSITION_DISCONNECTED||n&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||SE(n,this._fragmentFiber,a[0],a[a.length-1],t)?n:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function SE(t,n,a,o,u){var f=Ft(u);if(t&Node.DOCUMENT_POSITION_CONTAINED_BY){if(a=!!f)t:{for(;f!==null;){if(f.tag===7&&(f===n||f.alternate===n)){a=!0;break t}f=f.return}a=!1}return a}if(t&Node.DOCUMENT_POSITION_CONTAINS){if(f===null)return f=u.ownerDocument,u===f||u===f.documentElement||u===f.body;t:{for(f=n,n=v(n);f!==null;){if(!(f.tag!==5&&f.tag!==3&&f.tag!==27||f!==n&&f.alternate!==n)){f=!0;break t}f=f.return}f=!1}return f}return t&Node.DOCUMENT_POSITION_PRECEDING?((n=!!f)&&!(n=f===a)&&(n=I(a,f,z),n===null?n=!1:(g(n,!0,P,f,a),f=y,y=null,n=f!==null)),n):t&Node.DOCUMENT_POSITION_FOLLOWING?((n=!!f)&&!(n=f===o)&&(n=I(o,f,z),n===null?n=!1:(g(n,!0,L,f,o),f=y,w=y=null,n=f!==null)),n):!1}function J_(t,n){var a=t.ownerDocument.createRange();a.selectNodeContents(t),t=a.getBoundingClientRect(),window.scrollTo(window.scrollX+t.left,n?window.scrollY+t.top:window.scrollY+t.bottom-window.innerHeight)}di.prototype.scrollIntoView=function(t){if(typeof t=="object")throw Error(s(566));var n=[];g(this._fragmentFiber.child,!1,sd,n,void 0,void 0);var a=t!==!1;if(n.length===0){var o=b(this._fragmentFiber);if(o=a?o[1]||o[0]||v(this._fragmentFiber):o[0]||o[1],o===null)return;if(o.tag===6){t=x(o),J_(t,a);return}if(o=x(o),o.nodeType!==9){if(o.nodeType===11){a="host"in o?o.host:null,a!==null&&a.scrollIntoView(t);return}o.scrollIntoView(t)}}for(o=a?n.length-1:0;o!==(a?-1:n.length);){var u=n[o];u.tag===6?(u=x(u),J_(u,a)):x(u).scrollIntoView(t),o+=a?-1:1}};function yE(t,n){return t=x(t),$_(t,n),!1}function $_(t,n){t.reactFragments==null&&(t.reactFragments=new Set),t.reactFragments.add(n)}function tv(t,n){var a=n._eventListeners;if(a!==null)for(var o=0;o<a.length;o++){var u=a[o];t.addEventListener(u.type,u.attachedListener,kr(u.optionsOrUseCapture))}t.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){for(var _=0,R=0;R<Fi.length;R++){var B=Fi[R];(B.fragmentInstance!==n||B.observer!==f||B.instance!==t)&&(Fi[_++]=B)}Fi.length=_,f.observe(t)}),$_(t,n))}function ME(t,n){var a=n._eventListeners;if(a!==null)for(var o=0;o<a.length;o++){var u=a[o];t.removeEventListener(u.type,u.attachedListener,kr(u.optionsOrUseCapture))}t.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){typeof f.rootMargin=="string"?vE(n,f,t):f.unobserve(t)}),t.reactFragments!=null&&t.reactFragments.delete(n))}function od(t){var n=t.firstChild;for(n&&n.nodeType===10&&(n=n.nextSibling);n;){var a=n;switch(n=n.nextSibling,a.nodeName){case"HTML":case"HEAD":case"BODY":od(a),Dt(a);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(a.rel.toLowerCase()==="stylesheet")continue}t.removeChild(a)}}function EE(t,n,a,o){for(;t.nodeType===1;){var u=a;if(t.nodeName.toLowerCase()!==n.toLowerCase()){if(!o&&(t.nodeName!=="INPUT"||t.type!=="hidden"))break}else if(o){if(!t[wt])switch(n){case"meta":if(!t.hasAttribute("itemprop"))break;return t;case"link":if(f=t.getAttribute("rel"),f==="stylesheet"&&t.hasAttribute("data-precedence"))break;if(f!==u.rel||t.getAttribute("href")!==(u.href==null||u.href===""?null:u.href)||t.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin)||t.getAttribute("title")!==(u.title==null?null:u.title))break;return t;case"style":if(t.hasAttribute("data-precedence"))break;return t;case"script":if(f=t.getAttribute("src"),(f!==(u.src==null?null:u.src)||t.getAttribute("type")!==(u.type==null?null:u.type)||t.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin))&&f&&t.hasAttribute("async")&&!t.hasAttribute("itemprop"))break;return t;default:return t}}else if(n==="input"&&t.type==="hidden"){var f=u.name==null?null:""+u.name;if(u.type==="hidden"&&t.getAttribute("name")===f)return t}else return t;if(t=Ai(t.nextSibling),t===null)break}return null}function TE(t,n,a){if(n==="")return null;for(;t.nodeType!==3;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!a||(t=Ai(t.nextSibling),t===null))return null;return t}function ev(t,n){for(;t.nodeType!==8;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!n||(t=Ai(t.nextSibling),t===null))return null;return t}function ld(t){return t.data==="$?"||t.data==="$~"}function ud(t){return t.data==="$!"||t.data==="$?"&&t.ownerDocument.readyState!=="loading"}function bE(t,n){var a=t.ownerDocument;if(t.data==="$~")t._reactRetry=n;else if(t.data!=="$?"||a.readyState!=="loading")n();else{var o=function(){n(),a.removeEventListener("DOMContentLoaded",o)};a.addEventListener("DOMContentLoaded",o),t._reactRetry=o}}function Ai(t){for(;t!=null;t=t.nextSibling){var n=t.nodeType;if(n===1||n===3)break;if(n===8){if(n=t.data,n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"||n==="F!"||n==="F")break;if(n==="/$"||n==="/&")return null}}return t}var cd=null;function nv(t){t=t.nextSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="/$"||a==="/&"){if(n===0)return Ai(t.nextSibling);n--}else a!=="$"&&a!=="$!"&&a!=="$?"&&a!=="$~"&&a!=="&"||n++}t=t.nextSibling}return null}function iv(t){t=t.previousSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="$"||a==="$!"||a==="$?"||a==="$~"||a==="&"){if(n===0)return t;n--}else a!=="/$"&&a!=="/&"||n++}t=t.previousSibling}return null}function AE(t,n){function a(){o=!0}if(t.ownerDocument.activeElement===t)return!0;var o=!1;try{t.ownerDocument.addEventListener("focus",a,!0),(t.focus||HTMLElement.prototype.focus).call(t,n)}finally{t.ownerDocument.removeEventListener("focus",a,!0)}return o}function RE(t){k_(function(){k_(function(n){return t(n)})})}function av(t,n,a){switch(n=ll(a),t){case"html":if(t=n.documentElement,!t)throw Error(s(452));return t;case"head":if(t=n.head,!t)throw Error(s(453));return t;case"body":if(t=n.body,!t)throw Error(s(454));return t;default:throw Error(s(451))}}function sv(t,n,a){for(var o in a){var u=a[o];a.hasOwnProperty(o)&&u!=null&&We(t,n,o,null,nE,u)}a.dangerouslySetInnerHTML!=null&&(t.textContent=""),t.onclick===qi&&(t.onclick=null),Dt(t)}function fd(t){for(var n=t.attributes;n.length;)t.removeAttributeNode(n[0]);Dt(t)}var Ri=new Map,rv=new Set;function ul(t){if(typeof t.getRootNode=="function"){var n=t.getRootNode();if(n.nodeType===9||n.nodeType===11)return n}return t.nodeType===9?t:t.ownerDocument}var ba=Nt.d;Nt.d={f:CE,r:NE,D:wE,C:DE,L:UE,m:LE,X:PE,S:OE,M:IE};function CE(){var t=ba.f(),n=Hu();return t||n}function NE(t){var n=Kt(t);n!==null&&n.tag===5&&n.type==="form"?l0(n):ba.r(t)}var Xr=typeof document>"u"?null:document;function ov(t,n,a){var o=Xr;if(o&&typeof n=="string"&&n){var u=xi(n);u='link[rel="'+t+'"][href="'+u+'"]',typeof a=="string"&&(u+='[crossorigin="'+a+'"]'),rv.has(u)||(rv.add(u),t={rel:t,crossOrigin:a,href:n},o.querySelector(u)===null&&(n=o.createElement("link"),Bn(n,"link",t),zt(n),o.head.appendChild(n)))}}function wE(t){ba.D(t),ov("dns-prefetch",t,null)}function DE(t,n){ba.C(t,n),ov("preconnect",t,n)}function UE(t,n,a){ba.L(t,n,a);var o=Xr;if(o&&t&&n){var u='link[rel="preload"][as="'+xi(n)+'"]';n==="image"&&a&&a.imageSrcSet?(u+='[imagesrcset="'+xi(a.imageSrcSet)+'"]',typeof a.imageSizes=="string"&&(u+='[imagesizes="'+xi(a.imageSizes)+'"]')):u+='[href="'+xi(t)+'"]';var f=u;switch(n){case"style":f=qr(t);break;case"script":f=Wr(t)}if(!(Ri.has(f)||(t=E({rel:"preload",href:n==="image"&&a&&a.imageSrcSet?void 0:t,as:n},a),Ri.set(f,t),o.querySelector(u)!==null||n==="style"&&o.querySelector(cl(f))||n==="script"&&o.querySelector(fl(f))))){var _=o.createElement("link");Bn(_,"link",t),n==="style"&&(_[Wt]=!0,_.onload=_.onerror=function(){ye(_)}),zt(_),o.head.appendChild(_)}}}function LE(t,n){ba.m(t,n);var a=Xr;if(a&&t){var o=n&&typeof n.as=="string"?n.as:"script",u='link[rel="modulepreload"][as="'+xi(o)+'"][href="'+xi(t)+'"]',f=u;switch(o){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":f=Wr(t)}if(!Ri.has(f)&&(t=E({rel:"modulepreload",href:t},n),Ri.set(f,t),a.querySelector(u)===null)){switch(o){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(a.querySelector(fl(f)))return}o=a.createElement("link"),Bn(o,"link",t),zt(o),a.head.appendChild(o)}}}function OE(t,n,a){ba.S(t,n,a);var o=Xr;if(o&&t){var u=pe(o).hoistableStyles,f=qr(t);n=n||"default";var _=u.get(f);if(!_){var R={loading:0,preload:null};if(_=o.querySelector(cl(f)))R.loading=5;else{t=E({rel:"stylesheet",href:t,"data-precedence":n},a),(a=Ri.get(f))&&hd(t,a);var B=_=o.createElement("link");zt(B),Bn(B,"link",t),B._p=new Promise(function(Z,ot){B.onload=Z,B.onerror=ot}),B.addEventListener("load",function(){R.loading|=1}),B.addEventListener("error",function(){R.loading|=2}),R.loading|=4,Yu(_,n,o)}_={type:"stylesheet",instance:_,count:1,state:R},u.set(f,_)}}}function PE(t,n){ba.X(t,n);var a=Xr;if(a&&t){var o=pe(a).hoistableScripts,u=Wr(t),f=o.get(u);f||(f=a.querySelector(fl(u)),f||(t=E({src:t,async:!0},n),(n=Ri.get(u))&&dd(t,n),f=a.createElement("script"),zt(f),Bn(f,"link",t),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},o.set(u,f))}}function IE(t,n){ba.M(t,n);var a=Xr;if(a&&t){var o=pe(a).hoistableScripts,u=Wr(t),f=o.get(u);f||(f=a.querySelector(fl(u)),f||(t=E({src:t,async:!0,type:"module"},n),(n=Ri.get(u))&&dd(t,n),f=a.createElement("script"),zt(f),Bn(f,"link",t),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},o.set(u,f))}}function lv(t,n,a,o){var u=(u=kt.current)?ul(u):null;if(!u)throw Error(s(446));switch(t){case"meta":case"title":return null;case"style":return typeof a.precedence=="string"&&typeof a.href=="string"?(a=qr(a.href),n=pe(u).hoistableStyles,o=n.get(a),o||(o={type:"style",instance:null,count:0,state:null},n.set(a,o)),o):{type:"void",instance:null,count:0,state:null};case"link":if(a.rel==="stylesheet"&&typeof a.href=="string"&&typeof a.precedence=="string"){t=qr(a.href);var f=pe(u).hoistableStyles,_=f.get(t);if(_||(u=u.ownerDocument||u,_={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},f.set(t,_),(f=u.querySelector(cl(t)))?f._p||(_.instance=f,_.state.loading=5):(f=Ri.get(t),f||(f={rel:"preload",as:"style",href:a.href,crossOrigin:a.crossOrigin,integrity:a.integrity,media:a.media,hrefLang:a.hrefLang,referrerPolicy:a.referrerPolicy},Ri.set(t,f)),zE(u,t,f,_.state))),n&&o===null)throw Error(s(528,""));return _}if(n&&o!==null)throw Error(s(529,""));return null;case"script":return n=a.async,a=a.src,typeof a=="string"&&n&&typeof n!="function"&&typeof n!="symbol"?(a=Wr(a),n=pe(u).hoistableScripts,o=n.get(a),o||(o={type:"script",instance:null,count:0,state:null},n.set(a,o)),o):{type:"void",instance:null,count:0,state:null};default:throw Error(s(444,t))}}function qr(t){return'href="'+xi(t)+'"'}function cl(t){return'link[rel="stylesheet"]['+t+"]"}function uv(t){return E({},t,{"data-precedence":t.precedence,precedence:null})}function zE(t,n,a,o){if(n=t.querySelector('link[rel="preload"][as="style"]['+n+"]")){if(n[Wt]!==!0){o.loading=1;return}}else n=t.createElement("link"),n[Wt]=!0,n.onload=n.onerror=ye.bind(null,n),Bn(n,"link",a),zt(n),t.head.appendChild(n);o.preload=n,n.addEventListener("load",function(){return o.loading|=1}),n.addEventListener("error",function(){return o.loading|=2})}function Wr(t){return'[src="'+xi(t)+'"]'}function fl(t){return"script[async]"+t}function cv(t,n,a){if(n.count++,n.instance===null)switch(n.type){case"style":var o=t.querySelector('style[data-href~="'+xi(a.href)+'"]');if(o)return n.instance=o,zt(o),o;var u=E({},a,{"data-href":a.href,"data-precedence":a.precedence,href:null,precedence:null});return o=(t.ownerDocument||t).createElement("style"),zt(o),Bn(o,"style",u),Yu(o,a.precedence,t),n.instance=o;case"stylesheet":u=qr(a.href);var f=t.querySelector(cl(u));if(f)return n.state.loading|=4,n.instance=f,zt(f),f;o=uv(a),(u=Ri.get(u))&&hd(o,u),f=(t.ownerDocument||t).createElement("link"),zt(f);var _=f;return _._p=new Promise(function(R,B){_.onload=R,_.onerror=B}),Bn(f,"link",o),n.state.loading|=4,Yu(f,a.precedence,t),n.instance=f;case"script":return f=Wr(a.src),(u=t.querySelector(fl(f)))?(n.instance=u,zt(u),u):(o=a,(u=Ri.get(f))&&(o=E({},a),dd(o,u)),t=t.ownerDocument||t,u=t.createElement("script"),zt(u),Bn(u,"link",o),t.head.appendChild(u),n.instance=u);case"void":return null;default:throw Error(s(443,n.type))}else n.type==="stylesheet"&&(n.state.loading&4)===0&&(o=n.instance,n.state.loading|=4,Yu(o,a.precedence,t));return n.instance}function Yu(t,n,a){for(var o=a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),u=o.length?o[o.length-1]:null,f=u,_=0;_<o.length;_++){var R=o[_];if(R.dataset.precedence===n)f=R;else if(f!==u)break}f?f.parentNode.insertBefore(t,f.nextSibling):(n=a.nodeType===9?a.head:a,n.insertBefore(t,n.firstChild))}function hd(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.title==null&&(t.title=n.title)}function dd(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.integrity==null&&(t.integrity=n.integrity)}var ju=null;function fv(t,n,a){if(ju===null){var o=new Map,u=ju=new Map;u.set(a,o)}else u=ju,o=u.get(a),o||(o=new Map,u.set(a,o));if(o.has(t))return o;for(o.set(t,null),a=a.getElementsByTagName(t),u=0;u<a.length;u++){var f=a[u];if(!(f[wt]||f[Tn]||t==="link"&&f.getAttribute("rel")==="stylesheet")&&f.namespaceURI!=="http://www.w3.org/2000/svg"){var _=f.getAttribute(n)||"";_=t+_;var R=o.get(_);R?R.push(f):o.set(_,[f])}}return o}function pd(t,n,a){t=t.ownerDocument||t,t.head.insertBefore(a,n==="title"?t.querySelector("head > title"):null)}function BE(t,n,a){if(a===1||n.itemProp!=null)return!1;switch(t){case"meta":case"title":return!0;case"style":if(typeof n.precedence!="string"||typeof n.href!="string"||n.href==="")break;return!0;case"link":if(typeof n.rel!="string"||typeof n.href!="string"||n.href===""||n.onLoad||n.onError)break;return n.rel==="stylesheet"?(t=n.disabled,typeof n.precedence=="string"&&t==null):!0;case"script":if(n.async&&typeof n.async!="function"&&typeof n.async!="symbol"&&!n.onLoad&&!n.onError&&n.src&&typeof n.src=="string")return!0}return!1}function hv(t,n){return t==="img"&&n.src!=null&&n.src!==""&&n.onLoad==null&&n.loading!=="lazy"}function dv(t){return!(t.type==="stylesheet"&&(t.state.loading&3)===0)}function pv(t){return(t.width||100)*(t.height||100)*(typeof devicePixelRatio=="number"?devicePixelRatio:1)*.25}function mv(t,n){typeof n.decode=="function"&&(t.imgCount++,n.complete||(t.imgBytes+=pv(n),t.suspenseyImages.push(n)),t=GE.bind(t),n.decode().then(t,t))}function FE(t,n,a,o){if(a.type==="stylesheet"&&(typeof o.media!="string"||matchMedia(o.media).matches!==!1)&&(a.state.loading&4)===0){if(a.instance===null){var u=qr(o.href),f=n.querySelector(cl(u));if(f){n=f._p,n!==null&&typeof n=="object"&&typeof n.then=="function"&&(t.count++,t=hl.bind(t),n.then(t,t)),a.state.loading|=4,a.instance=f,zt(f);return}f=n.ownerDocument||n,o=uv(o),(u=Ri.get(u))&&hd(o,u),f=f.createElement("link"),zt(f);var _=f;_._p=new Promise(function(R,B){_.onload=R,_.onerror=B}),Bn(f,"link",o),a.instance=f}t.stylesheets===null&&(t.stylesheets=new Map),t.stylesheets.set(a,n),(n=a.state.preload)&&(a.state.loading&3)===0&&(t.count++,a=hl.bind(t),n.addEventListener("load",a),n.addEventListener("error",a))}}var Ku=0;function HE(t,n){return t.stylesheets&&t.count===0&&Qu(t,t.stylesheets),0<t.count||0<t.imgCount?function(a){var o=setTimeout(function(){if(t.stylesheets&&Qu(t,t.stylesheets),t.unsuspend){var f=t.unsuspend;t.unsuspend=null,f()}},6e4+n);0<t.imgBytes&&Ku===0&&(Ku=62500*aE());var u=setTimeout(function(){if(t.waitingForImages=!1,t.count===0&&(t.stylesheets&&Qu(t,t.stylesheets),t.unsuspend)){var f=t.unsuspend;t.unsuspend=null,f()}},(t.imgBytes>Ku?50:800)+n);return t.unsuspend=a,function(){t.unsuspend=null,clearTimeout(o),clearTimeout(u)}}:null}function gv(t){if(t.count===0&&(t.imgCount===0||!t.waitingForImages)){if(t.stylesheets)Qu(t,t.stylesheets);else if(t.unsuspend){var n=t.unsuspend;t.unsuspend=null,n()}}}function hl(){this.count--,gv(this)}function GE(){this.imgCount--,gv(this)}var Zu=null;function Qu(t,n){t.stylesheets=null,t.unsuspend!==null&&(t.count++,Zu=new Map,n.forEach(VE,t),Zu=null,hl.call(t))}function VE(t,n){if(!(n.state.loading&4)){var a=Zu.get(t);if(a)var o=a.get(null);else{a=new Map,Zu.set(t,a);for(var u=t.querySelectorAll("link[data-precedence],style[data-precedence]"),f=0;f<u.length;f++){var _=u[f];(_.nodeName==="LINK"||_.getAttribute("media")!=="not all")&&(a.set(_.dataset.precedence,_),o=_)}o&&a.set(null,o)}u=n.instance,_=u.getAttribute("data-precedence"),f=a.get(_)||o,f===o&&a.set(null,u),a.set(_,u),this.count++,o=hl.bind(this),u.addEventListener("load",o),u.addEventListener("error",o),f?f.parentNode.insertBefore(u,f.nextSibling):(t=t.nodeType===9?t.head:t,t.insertBefore(u,t.firstChild)),n.state.loading|=4}}var Yr={$$typeof:et,Provider:null,Consumer:null,_currentValue:xe,_currentValue2:xe,_threadCount:0};function kE(t,n,a,o,u,f,_,R,B){this.tag=1,this.containerInfo=t,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=lr(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=lr(0),this.hiddenUpdates=lr(null),this.identifierPrefix=o,this.onUncaughtError=u,this.onCaughtError=f,this.onRecoverableError=_,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=B,this.transitionTypes=null,this.incompleteTransitions=new Map}function _v(t,n,a,o,u,f,_,R,B,Z,ot,vt){return t=new kE(t,n,a,_,B,Z,ot,vt,R),n=1,f===!0&&(n|=24),f=Qn(3,null,null,n),t.current=f,f.stateNode=t,n=Nf(),n.refCount++,t.pooledCache=n,n.refCount++,f.memoizedState={element:o,isDehydrated:a,cache:n},Lf(f),t}function vv(t){return t?(t=xr,t):xr}function xv(t,n,a,o,u,f){u=vv(u),o.context===null?o.context=u:o.pendingContext=u,o=Ka(n),o.payload={element:a},f=f===void 0?null:f,f!==null&&(o.callback=f),a=Za(t,o,n),a!==null&&(ei(a,t,n),ko(a,t,n))}function Sv(t,n){if(t=t.memoizedState,t!==null&&t.dehydrated!==null){var a=t.retryLane;t.retryLane=a!==0&&a<n?a:n}}function md(t,n){Sv(t,n),(t=t.alternate)&&Sv(t,n)}function yv(t){if(t.tag===13||t.tag===31){var n=ws(t,67108864);n!==null&&ei(n,t,67108864),md(t,67108864)}}function Mv(t){if(t.tag===13||t.tag===31){var n=hi();n=Ao(n);var a=ws(t,n);a!==null&&ei(a,t,n),md(t,n)}}var jr=!0;function XE(t,n,a,o){var u=Mt.T;Mt.T=null;var f=Nt.p;try{Nt.p=2,gd(t,n,a,o)}finally{Nt.p=f,Mt.T=u}}function qE(t,n,a,o){var u=Mt.T;Mt.T=null;var f=Nt.p;try{Nt.p=8,gd(t,n,a,o)}finally{Nt.p=f,Mt.T=u}}function gd(t,n,a,o){if(jr){var u=_d(o);if(u===null)Qh(t,n,o,Ju,a),Tv(t,o);else if(YE(u,t,n,a,o))o.stopPropagation();else if(Tv(t,o),n&4&&-1<WE.indexOf(t)){for(;u!==null;){var f=Kt(u);if(f!==null)switch(f.tag){case 3:if(f=f.stateNode,f.current.memoizedState.isDehydrated){var _=Ui(f.pendingLanes);if(_!==0){var R=f;for(R.pendingLanes|=2,R.entangledLanes|=2;_;){var B=1<<31-Yt(_);R.entanglements[1]|=B,_&=~B}ea(f),(Be&6)===0&&(zu=dt()+500,sl(0))}}break;case 31:case 13:R=ws(f,2),R!==null&&ei(R,f,2),Hu(),md(f,2)}if(f=_d(o),f===null&&Qh(t,n,o,Ju,a),f===u)break;u=f}u!==null&&o.stopPropagation()}else Qh(t,n,o,null,a)}}function _d(t){return t=ef(t),vd(t)}var Ju=null;function vd(t){if(Ju=null,t=Ft(t),t!==null){var n=c(t);if(n===null)t=null;else{var a=n.tag;if(a===13){if(t=h(n),t!==null)return t;t=null}else if(a===31){if(t=d(n),t!==null)return t;t=null}else if(a===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;t=null}else n!==t&&(t=null)}}return Ju=t,null}function Ev(t){switch(t){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(gt()){case Lt:return 2;case H:return 8;case mt:case pt:return 32;case Ot:return 268435456;default:return 32}default:return 32}}var xd=!1,ls=null,us=null,cs=null,dl=new Map,pl=new Map,fs=[],WE="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function Tv(t,n){switch(t){case"focusin":case"focusout":ls=null;break;case"dragenter":case"dragleave":us=null;break;case"mouseover":case"mouseout":cs=null;break;case"pointerover":case"pointerout":dl.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":pl.delete(n.pointerId)}}function ml(t,n,a,o,u,f){return t===null||t.nativeEvent!==f?(t={blockedOn:n,domEventName:a,eventSystemFlags:o,nativeEvent:f,targetContainers:[u]},n!==null&&(n=Kt(n),n!==null&&yv(n)),t):(t.eventSystemFlags|=o,n=t.targetContainers,u!==null&&n.indexOf(u)===-1&&n.push(u),t)}function YE(t,n,a,o,u){switch(n){case"focusin":return ls=ml(ls,t,n,a,o,u),!0;case"dragenter":return us=ml(us,t,n,a,o,u),!0;case"mouseover":return cs=ml(cs,t,n,a,o,u),!0;case"pointerover":var f=u.pointerId;return dl.set(f,ml(dl.get(f)||null,t,n,a,o,u)),!0;case"gotpointercapture":return f=u.pointerId,pl.set(f,ml(pl.get(f)||null,t,n,a,o,u)),!0}return!1}function bv(t){var n=Ft(t.target);if(n!==null){var a=c(n);if(a!==null){if(n=a.tag,n===13){if(n=h(a),n!==null){t.blockedOn=n,Bl(t.priority,function(){Mv(a)});return}}else if(n===31){if(n=d(a),n!==null){t.blockedOn=n,Bl(t.priority,function(){Mv(a)});return}}else if(n===3&&a.stateNode.current.memoizedState.isDehydrated){t.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}t.blockedOn=null}function $u(t){if(t.blockedOn!==null)return!1;for(var n=t.targetContainers;0<n.length;){var a=_d(t.nativeEvent);if(a===null){a=t.nativeEvent;var o=new a.constructor(a.type,a);tf=o,a.target.dispatchEvent(o),tf=null}else return n=Kt(a),n!==null&&yv(n),t.blockedOn=a,!1;n.shift()}return!0}function Av(t,n,a){$u(t)&&a.delete(n)}function jE(){xd=!1,ls!==null&&$u(ls)&&(ls=null),us!==null&&$u(us)&&(us=null),cs!==null&&$u(cs)&&(cs=null),dl.forEach(Av),pl.forEach(Av)}function tc(t,n){t.blockedOn===n&&(t.blockedOn=null,xd||(xd=!0,r.unstable_scheduleCallback(r.unstable_NormalPriority,jE)))}var ec=null;function Rv(t){ec!==t&&(ec=t,r.unstable_scheduleCallback(r.unstable_NormalPriority,function(){ec===t&&(ec=null);for(var n=0;n<t.length;n+=3){var a=t[n],o=t[n+1],u=t[n+2];if(typeof o!="function"){if(vd(o||a)===null)continue;break}var f=Kt(a);f!==null&&(t.splice(n,3),n-=3,th(f,{pending:!0,data:u,method:a.method,action:o},o,u))}}))}function Kr(t){function n(B){return tc(B,t)}ls!==null&&tc(ls,t),us!==null&&tc(us,t),cs!==null&&tc(cs,t),dl.forEach(n),pl.forEach(n);for(var a=0;a<fs.length;a++){var o=fs[a];o.blockedOn===t&&(o.blockedOn=null)}for(;0<fs.length&&(a=fs[0],a.blockedOn===null);)bv(a),a.blockedOn===null&&fs.shift();if(a=(t.ownerDocument||t).$$reactFormReplay,a!=null)for(o=0;o<a.length;o+=3){var u=a[o],f=a[o+1],_=u[Ln]||null;if(typeof f=="function")_||Rv(a);else if(_){var R=null;if(f&&f.hasAttribute("formAction")){if(u=f,_=f[Ln]||null)R=_.formAction;else if(vd(u)!==null)continue}else R=_.action;typeof R=="function"?a[o+1]=R:(a.splice(o,3),o-=3),Rv(a)}}}function Cv(){function t(f){f.canIntercept&&f.info==="react-transition"&&f.intercept({handler:function(){return new Promise(function(_){return u=_})},focusReset:"manual",scroll:"manual"})}function n(){u!==null&&(u(),u=null),o||setTimeout(a,20)}function a(){if(!o&&!navigation.transition){var f=navigation.currentEntry;f&&f.url!=null&&navigation.navigate(f.url,{state:f.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var o=!1,u=null;return navigation.addEventListener("navigate",t),navigation.addEventListener("navigatesuccess",n),navigation.addEventListener("navigateerror",n),setTimeout(a,100),function(){o=!0,navigation.removeEventListener("navigate",t),navigation.removeEventListener("navigatesuccess",n),navigation.removeEventListener("navigateerror",n),u!==null&&(u(),u=null)}}}function Sd(t){this._internalRoot=t}nc.prototype.render=Sd.prototype.render=function(t){var n=this._internalRoot;if(n===null)throw Error(s(409));var a=n.current,o=hi();xv(a,o,t,n,null,null)},nc.prototype.unmount=Sd.prototype.unmount=function(){var t=this._internalRoot;if(t!==null){this._internalRoot=null;var n=t.containerInfo;xv(t.current,2,null,t,null,null),Hu(),n[C]=null}};function nc(t){this._internalRoot=t}nc.prototype.unstable_scheduleHydration=function(t){if(t){var n=Ro();t={blockedOn:null,target:t,priority:n};for(var a=0;a<fs.length&&n!==0&&n<fs[a].priority;a++);fs.splice(a,0,t),a===0&&bv(t)}};var Nv=e.version;if(Nv!=="19.3.1")throw Error(s(527,Nv,"19.3.1"));Nt.findDOMNode=function(t){var n=t._reactInternals;if(n===void 0)throw typeof t.render=="function"?Error(s(188)):(t=Object.keys(t).join(","),Error(s(268,t)));return t=p(n),t=t!==null?S(t):null,t=t===null?null:t.stateNode,t};var KE={bundleType:0,version:"19.3.1",rendererPackageName:"react-dom",currentDispatcherRef:Mt,reconcilerVersion:"19.3.1"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var ic=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!ic.isDisabled&&ic.supportsFiber)try{Jt=ic.inject(KE),ae=ic}catch{}}return _l.createRoot=function(t,n){if(!l(t))throw Error(s(299));var a=!1,o="",u=v0,f=x0,_=S0;return n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(o=n.identifierPrefix),n.onUncaughtError!==void 0&&(u=n.onUncaughtError),n.onCaughtError!==void 0&&(f=n.onCaughtError),n.onRecoverableError!==void 0&&(_=n.onRecoverableError)),n=_v(t,1,!1,null,null,a,o,null,u,f,_,Cv),t[C]=n.current,Zh(t),new Sd(n)},_l.hydrateRoot=function(t,n,a){if(!l(t))throw Error(s(299));var o=!1,u="",f=v0,_=x0,R=S0,B=null;return a!=null&&(a.unstable_strictMode===!0&&(o=!0),a.identifierPrefix!==void 0&&(u=a.identifierPrefix),a.onUncaughtError!==void 0&&(f=a.onUncaughtError),a.onCaughtError!==void 0&&(_=a.onCaughtError),a.onRecoverableError!==void 0&&(R=a.onRecoverableError),a.formState!==void 0&&(B=a.formState)),n=_v(t,1,!0,n,a??null,o,u,B,f,_,R,Cv),n.context=vv(null),a=n.current,o=hi(),o=Ao(o),u=Ka(o),u.callback=null,Za(a,u,o),a=o,n.current.lanes=a,Fa(n,a),ea(n),t[C]=n.current,Zh(t),new nc(n)},_l.version="19.3.1",_l}var Fv;function sT(){if(Fv)return Ed.exports;Fv=1;function r(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(r)}catch(e){console.error(e)}}return r(),Ed.exports=aT(),Ed.exports}var rT=sT();const oT=1300,Cl=1550,Zx=3e3,Qx=620,Jx=5.2,Pc=20,$x=3500,lT=150,uT=900,Aa={noiDung:[0,800],khoiHien:{lech:12,dai:500},ma:[0,600],iconBay:[200,1e3],thuNet:[750,1100],khungTron:[750,1050],bienDang:[800,1300]},js={veNet:[0,550],khungMo:[250,550],iconVe:[450,1050],khoiTan:{tu:350,lech:10,dai:450},noiDungHien:[350,1e3],chu:[550,1550]},wi={noiDungRa:"cubic-bezier(.4,0,.2,1)",khoiHien:"ease-out",iconRa:"cubic-bezier(.3,0,.2,1)",net:"cubic-bezier(.45,0,.25,1)",bienDang:"cubic-bezier(.65,0,.35,1)",iconVe:"cubic-bezier(.5,0,.2,1)",khoiTan:"ease-out",noiDungHien:"cubic-bezier(.2,.7,.2,1)",thanh:"cubic-bezier(.2,.8,.2,1)"};function tS(r,e){return Zx-(e-r)}function cT(r){return r>=Cl?{loai:"du",k:1}:r>=Qx?{loai:"rut",k:r/Cl}:{loai:"bo",k:0}}const eS="(max-width: 700px)",fT="(prefers-reduced-motion: reduce)",Hv=(r,e)=>typeof r.matchMedia=="function"&&r.matchMedia(e).matches;function hT(r=window){return typeof r.Element?.prototype.animate!="function"?"khong-animate":Hv(r,eS)?"hep":Hv(r,fT)?"giam-chuyen-dong":r.document.visibilityState==="hidden"?"an":r.__ppSettings?.__vfxAn===!0?"vfxAn":null}function dT(r=window){return hT(r)===null}const nS="pp.chuyenApp.skeleton.",Gv=6,iS=(r,e)=>({x:r,y:e,w:0,h:0,r:8,trong:!0,o:0});function aS(r){const e=r[2];return e&&e.o?[e.x+e.w/2,e.y+e.h/2]:[50,50]}function rm(r){const[e,i]=aS(r),s=r.slice(0,Pc).map(l=>({...l}));for(;s.length<Pc;)s.push(iS(e,i));return s}function pT(r,e,i){if(r.hasAttribute("data-vfx-tron"))return 999;const s=getComputedStyle(r),l=s.borderTopLeftRadius||(s.borderRadius||"").trim().split(/[\s/]+/)[0]||"0",c=parseFloat(l)||0,h=l.trim().endsWith("%")?c>=50?1/0:c/100*Math.min(e,i):c;return h>=Math.min(e,i)/2?999:h}function Rd(r,e,i,s){const l=r.getBoundingClientRect();return!(l.width>0&&l.height>0)||l.left>=e||l.top>=i||l.left+l.width<=0||l.top+l.height<=0?null:{x:l.left/e*100,y:l.top/i*100,w:l.width/e*100,h:l.height/i*100,r:pT(r,l.width,l.height),trong:s,o:1}}function sS(r,e,i){const s=[];for(let m=0;m<Gv;m++){const p=r.querySelector(`[data-vfx-khoi="${m}"]`);s.push(p?Rd(p,e,i,!1):null)}const l=Pc-Gv,c=[];for(const m of Array.from(r.querySelectorAll('[data-vfx-khoi="trong"],[data-vfx-khoi-con]'))){if(c.length>=l)break;if(m.closest("[data-vfx-khoi-bo]"))continue;if(m.getAttribute("data-vfx-khoi")==="trong"){const g=Rd(m,e,i,!0);g&&c.push(g)}const p=parseInt(m.getAttribute("data-vfx-khoi-con")??"",10);if(!(p>0))continue;let S=0;for(const g of Array.from(m.children)){if(S>=p||c.length>=l)break;if(g.getAttribute("aria-hidden")==="true")continue;const v=Rd(g,e,i,!0);v&&(c.push(v),S++)}}const[h,d]=aS(s);return rm([...s.map(m=>m??{...iS(h,d),trong:!1}),...c])}const mT={planner:[[0,0,100,8,0,0],[3,15,15,66,14,0],[21,11,58,74,16,0],[82,15,15,66,14,0],[8,88,84,9,14,0],[6,1.8,28,4.4,10,1],[23.5,14.5,20,4.2,6,1],[23.5,21,17,13.5,10,1],[41.4,21,17,13.5,10,1],[59.3,21,17.2,13.5,10,1],[23.5,37.5,53,26,10,1],[23.5,67,53,4,6,1],[23.5,73,53,4,6,1],[23.5,79,36,4,6,1]],flowdeck:[[0,0,100,8,0,0],[1,10,15,72,12,0],[17,10,63,72,12,0],[81,10,18,72,12,0],[1,84,98,14,12,0],[6,1.8,22,4.4,10,1],[2.5,15,12,4.6,7,1],[2.5,21,12,4.6,7,1],[2.5,27,12,4.6,7,1],[19,41,9.5,9,8,1],[31,41,10,9,8,1],[43.5,41,10,9,8,1],[57,26,11.5,9,8,1],[57,56,11.5,9,8,1],[70.5,41,8.5,9,8,1],[82.5,15,15,4.6,7,1],[82.5,22,15,10,8,1]],autozalo:[[0,0,100,8,0,0],[2,10,30,20,16,0],[34,10,32,48,16,0],[68,10,30,25,16,0],[2,60,96,38,16,0],[6,1.8,18,4.4,10,1],[2,32,30,26,16,0],[68,37,30,21,16,0],[43,15.5,14,22.4,999,1],[4,66.5,92,4,6,1],[4,72.5,92,4,6,1],[4,78.5,92,4,6,1],[4,84.5,70,4,6,1],[4,15,12,8,10,1],[17.5,15,12,8,10,1],[70,15.5,26,15,10,1]]};function gT(r){return rm(mT[r].map(([e,i,s,l,c,h])=>({x:e,y:i,w:s,h:l,r:c,trong:h===1,o:1})))}const _T={nen:"#14161a",khoi:"#262b33",khoiTrong:"#333a44"},vT={nen:"#eceef2",khoi:"#dfe3e8",khoiTrong:"#cbd1d9"};function xT(r){const e=document.documentElement.getAttribute("data-theme");if(e==="dark"||e==="light")return e;if(r==="flowdeck"){try{const s=localStorage.getItem("fd_theme");if(s==="dark"||s==="light")return s}catch{}return"dark"}const i=window.__ppSettings?.["ui.theme"];return i==="dark"||i==="light"?i:typeof matchMedia=="function"&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}function rS(r,e){const i=getComputedStyle(r),s=xT(e)==="dark"?_T:vT,l=c=>i.getPropertyValue(c).trim();return{nen:l("--vfx-nen")||s.nen,khoi:l("--vfx-khoi")||s.khoi,khoiTrong:l("--vfx-khoi-trong")||s.khoiTrong}}function ST(r,e){try{localStorage.setItem(nS+r,JSON.stringify(e))}catch{}}function yT(r){try{const e=localStorage.getItem(nS+r);if(!e)return null;const i=JSON.parse(e),s=i.mau;return!Array.isArray(i.khoi)||!s||typeof s.nen!="string"||typeof s.khoi!="string"||typeof s.khoiTrong!="string"?null:{khoi:rm(i.khoi),mau:s}}catch{return null}}const Cd='<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"',oS={planner:`${Cd} stroke="#E48AA9" stroke-width="1.6"><path d="M3.6 9.3L.6 4.8 5.4 2.2 8.9 6.1"/><path d="M6.6 3.3H18.4"/><path d="M6.6 3.3L8.9 6.1H16.2L18.4 3.3"/><path d="M20.6 8L23.4 4.8 18.6 2.2 16.2 6.1"/><rect x="3.6" y="9.3" width="15.2" height="12.3" rx="1.1"/><path d="M18.8 9.3L21.2 7.7V18.6L18.8 21.6"/><rect x="5.4" y="11.6" width="3" height="2.6" rx=".6"/><rect x="5.4" y="16" width="3" height="2.6" rx=".6"/><path d="M10.2 12.9H16.4"/><path d="M10.2 17.3H16.4"/></svg>`,flowdeck:`${Cd} stroke="#6366F1" stroke-width="2"><rect x="2.5" y="3.5" width="7" height="6" rx="1.8"/><rect x="14.5" y="3.5" width="7" height="6" rx="1.8"/><rect x="14.5" y="14.5" width="7" height="6" rx="1.8"/><path d="M9.5 6.5h5"/><path d="M6 9.5v4a4 4 0 0 0 4 4h4.5"/></svg>`,autozalo:`${Cd} stroke="#0068FF" stroke-width="2"><path d="M3.5 7a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H12l-4.5 3.5V17h-1a3 3 0 0 1-3-3z"/><path d="M13 7.2l-2.6 3.6h3.4l-2.6 3.6"/></svg>`},lS=3,MT=.35,om=r=>Array.from(r.querySelectorAll("path,rect,line,circle,polyline"));function uS(r,e,i,s){const l=om(r),c=l.length,h=c>1?MT*i/(c-1):0,d=i-h*(c-1);return l.map((m,p)=>{const S=m.getTotalLength();m.style.strokeDasharray=`${S} ${S+6}`;const g=[{strokeDashoffset:0},{strokeDashoffset:S+lS}];return m.animate(s?g:[...g].reverse(),{delay:e+(s?c-1-p:p)*h,duration:d,easing:wi.net,fill:"both"})})}const ET=(r,e,i)=>uS(r,e,i,!0),TT=(r,e,i)=>uS(r,e,i,!1);function bT(r){for(const e of om(r)){const i=e.getTotalLength();e.style.strokeDasharray=`${i} ${i+6}`,e.style.strokeDashoffset=String(i+lS)}}function AT(r){for(const e of om(r))e.style.strokeDasharray="",e.style.strokeDashoffset=""}const hp="pp-chuyen-app",cS={left:12,top:10,width:27,height:27},fS=cS.width*Jx,RT="pp-chuyen-app-an",vl=(r,e,i)=>{const s=r.createElement("div");return s.setAttribute("data-vfx-lop",e),Object.assign(s.style,i),s};function hS(r=document){let e=r.getElementById(hp);if(!e){e=vl(r,"goc",{position:"fixed",inset:"0",zIndex:"2147483647",pointerEvents:"none",overflow:"hidden"}),e.id=hp,e.setAttribute("aria-hidden","true");for(let h=0;h<Pc;h++)e.append(vl(r,"khoi",{position:"absolute",opacity:"0"}));const c=vl(r,"bay",{position:"absolute",transformOrigin:"50% 50%"});c.append(vl(r,"khung-tron",{position:"absolute",inset:"-16%",borderRadius:"50%",opacity:"0"}),vl(r,"icon",{position:"absolute",inset:"0"})),e.append(c),(r.body??r.documentElement).append(e)}const i=e,s=c=>i.querySelector(`[data-vfx-lop="${c}"]`),l={goc:i,khoi:Array.from(i.querySelectorAll('[data-vfx-lop="khoi"]')),bay:s("bay"),khungTron:s("khung-tron"),icon:s("icon"),ve(c,h){i.style.backgroundColor=h.nen,l.khungTron.style.backgroundColor=h.khoiTrong,l.khoi.forEach((d,m)=>{const p=c[m];if(!p){d.style.opacity="0";return}Object.assign(d.style,{left:`${p.x}%`,top:`${p.y}%`,width:`${p.w}%`,height:`${p.h}%`,borderRadius:`${p.r}px`,opacity:String(p.o),backgroundColor:p.trong?h.khoiTrong:h.khoi})})},datIcon(c,h){l.icon.innerHTML=oS[c];const d=l.icon.querySelector("svg");d&&(Object.assign(d.style,{width:"100%",height:"100%",display:"block",overflow:"visible"}),h==="an"?bT(d):AT(d))},datHop(c){Object.assign(l.bay.style,{left:`${c.trai}px`,top:`${c.tren}px`,width:`${c.co}px`,height:`${c.co}px`})},go(){i.remove()}};return l}function dS(r,e,i,s){const l=r??cS,c=s??l.width*Jx,h=l.left+l.width/2-e/2,d=l.top+l.height/2-i/2;return{trai:(e-c)/2,tren:(i-c)/2,co:c,bienGoc:`translate(${h}px, ${d}px) scale(${l.width/c})`}}function pS(r=document){r.documentElement.removeAttribute("data-vfx"),r.getElementById(RT)?.remove()}const Nd="ABCDEFGHJKLMNPQRSTUVWXYZ0123456789",CT={planner:"en",flowdeck:"vi",autozalo:"vi"},lm={vi:{nghin:".",le:",",locale:"vi-VN"},en:{nghin:",",le:".",locale:"en-US"}},NT={vi:/^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?$/,en:/^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?$/};function mS(r,e="vi"){const i=r.search(/\d/);if(i<0)return null;let s=r.length-1;for(;s>i&&!/\d/.test(r[s]);)s--;const l=r.slice(i,s+1),c=NT[e].exec(l);if(!c)return null;const h=c[2]?.length??0,d=c[1].split(lm[e].nghin).join("");return{truoc:r.slice(0,i),so:parseFloat(d+(h?"."+c[2]:"")),thapPhan:h,sau:r.slice(s+1)}}function wT(r,e,i=!0,s="vi"){return r.toLocaleString(lm[s].locale,{minimumFractionDigits:e,maximumFractionDigits:e,useGrouping:i})}function DT(r,e,i="vi"){const s=mS(r,i);if(!s||e>=1)return r;const{nghin:l,le:c}=lm[i],h=r.slice(s.truoc.length).split(c)[0]??"";return s.truoc+wT(s.so*e,s.thapPhan,h.includes(l)||h.length<=3,i)+s.sau}function UT(r,e){return e>=1?r:r.replace(/\d/g,i=>String(Math.floor(e*+i)))}const gS=(r,e)=>r.replace(/[A-Za-z0-9]/g,()=>Nd[Math.min(Nd.length-1,Math.floor(e()*Nd.length))]);function LT(r,e,i){if(e>=1)return r;const s=Math.floor(e*r.length);return r.slice(0,s)+gS(r.slice(s),i)}function OT(r,e,i){const s=Math.min(r.length,Math.ceil(e*r.length));return r.slice(0,r.length-s)+gS(r.slice(r.length-s),i)}function _S(r,e,i){const s=r.getBoundingClientRect();return s.width>0&&s.height>0&&s.left<e&&s.top<i&&s.left+s.width>0&&s.top+s.height>0}function vS(r,e,i,s,l={}){const c=l.bayGio??(()=>performance.now()),h=l.khung??(y=>requestAnimationFrame(y)),d=l.r??Math.random,m=l.kieu??"vi",p=window.innerWidth,S=window.innerHeight,g=[];for(const y of Array.from(r.querySelectorAll('[data-vfx="so"],[data-vfx="ngay"],[data-vfx="ma"]'))){const w=y.getAttribute("data-vfx");if(e==="ra"&&w!=="ma"||y.closest("[data-vfx-tinh],input,textarea,[contenteditable]"))continue;const P=y.firstChild;if(y.childNodes.length!==1||!P||P.nodeType!==Node.TEXT_NODE||!_S(y,p,S))continue;const L=P.nodeValue??"";w==="so"&&!mS(L,m)||g.push({nut:P,goc:L,loai:w,ghi:L})}const v=(y,w)=>y.loai==="so"?DT(y.goc,w,m):y.loai==="ngay"?UT(y.goc,w):e==="vao"?LT(y.goc,w,d):OT(y.goc,w,d),M=(y,w)=>{y.nut.nodeValue=w,y.ghi=w};if(e==="vao")for(const y of g)M(y,v(y,0));const b=[...g];let N=!1;const x=()=>{if(N)return;const y=c(),w=Math.min(1,Math.max(0,(y-i)/s)),P=1-(1-w)**3;for(let L=g.length-1;L>=0;L--){const z=g[L];if(z.nut.nodeValue!==z.ghi){g.splice(L,1);continue}y<i||M(z,w>=1&&e==="vao"?z.goc:v(z,w>=1?1:P))}if(w>=1){g.length=0;return}g.length&&h(x)};return g.length&&h(x),{huy(){N=!0;for(const y of b)y.nut.nodeValue===y.ghi&&M(y,y.goc);g.length=0}}}const PT="pp.chuyenApp.noi";function IT(r){try{sessionStorage.setItem(PT,JSON.stringify(r))}catch{}}let wd=!1;const Dd=r=>({delay:r[0],duration:r[1]-r[0]}),Vv=(r,e)=>({left:`${r.x}%`,top:`${r.y}%`,width:`${r.w}%`,height:`${r.h}%`,borderRadius:`${r.r}px`,opacity:r.o,backgroundColor:r.trong?e.khoiTrong:e.khoi});function zT(r,e,i,s){if(!dT())return s(i),Promise.resolve();if(wd)return Promise.resolve();wd=!0;const l=document,c=l.documentElement,h=l.getElementById("root"),d=l.querySelector("[data-vfx-icon-goc]");let m=null,p=null,S=null,g=0;const v=b=>{b.persisted&&M()};function M(){clearTimeout(g),removeEventListener("pageshow",v);try{S?.huy()}catch{}try{p?.cancel()}catch{}m?.go(),h?.removeAttribute("inert"),h?.removeAttribute("aria-busy"),d?.style.removeProperty("visibility"),wd=!1}return new Promise(b=>{try{const N=Date.now(),x=innerWidth,y=innerHeight,w=sS(l,x,y),P=rS(c,r),L=yT(e),z=L?.khoi??gT(e),I=L?.mau??P,E=dS(d?.getBoundingClientRect()??null,x,y,fS);g=window.setTimeout(M,$x),h?.setAttribute("inert",""),h?.setAttribute("aria-busy","true");const D=m=hS(l);D.ve(w,P),D.goc.style.backgroundColor="transparent";for(const lt of D.khoi)lt.style.opacity="0";D.datIcon(r,"hien"),D.datHop(E),D.khungTron.style.opacity="0",D.bay.style.transform=E.bienGoc,d?.style.setProperty("visibility","hidden");const[J,F]=Aa.noiDung;p=h?.animate([{opacity:1,transform:"none"},{opacity:0,transform:"scale(.97)"}],{duration:F-J,easing:wi.noiDungRa,fill:"forwards"})??null,D.goc.animate([{backgroundColor:"transparent"},{backgroundColor:P.nen}],{duration:F-J,easing:wi.noiDungRa,fill:"forwards"}),D.khoi.forEach((lt,G)=>lt.animate([{opacity:0,transform:"scale(1.03)"},{opacity:w[G]?.o??0,transform:"none"}],{delay:Aa.khoiHien.lech*G,duration:Aa.khoiHien.dai,easing:wi.khoiHien,fill:"both"})),S=vS(l,"ra",performance.now(),Aa.ma[1]-Aa.ma[0]),D.bay.animate([{transform:E.bienGoc},{transform:"none"}],{...Dd(Aa.iconBay),easing:wi.iconRa,fill:"both"});const X=D.icon.querySelector("svg");if(X){const[lt,G]=Aa.thuNet;ET(X,lt,G-lt)}D.khungTron.animate([{opacity:0},{opacity:1}],{...Dd(Aa.khungTron),easing:wi.net,fill:"both"});const $={...Dd(Aa.bienDang),easing:wi.bienDang,fill:"forwards"};D.khoi.forEach((lt,G)=>{const et=w[G],Y=z[G];et&&Y&&lt.animate([Vv(et,P),Vv(Y,I)],$)}),D.goc.animate([{backgroundColor:P.nen},{backgroundColor:I.nen}],$),D.khungTron.animate([{backgroundColor:P.khoiTrong},{backgroundColor:I.khoiTrong}],$),window.setTimeout(()=>{try{IT({tu:r,den:e,t0:N,khoi:z,mau:I}),addEventListener("pageshow",v),s(i)}catch(lt){console.error("pp-vfx:",lt),M()}b()},oT)}catch(N){console.debug("pp-vfx lỗi cảnh out:",N),M(),s(i),b()}})}function BT(r,e,i,s,l){const c=Array.from(r.querySelectorAll('[data-vfx-thanh="x"],[data-vfx-thanh="y"]')).filter(d=>!d.closest("[data-vfx-tinh]")&&_S(d,s,l)),h=c.length>1?Math.min(100,.2*i)/(c.length-1):0;return c.map((d,m)=>{const p=d.getAttribute("data-vfx-thanh")==="y";return d.style.transformOrigin=p?"50% 100%":"0 50%",d.animate([{transform:p?"scaleY(0)":"scaleX(0)"},{transform:"none"}],{delay:e+m*h,duration:.8*i,easing:wi.thanh,fill:"backwards"})})}let $s=null,mo=null,Oa=null,kv=!1,go=!1,Ss=null,Ic=0,um=0,cm=0,xS=0,SS=0,Xv=0,Nl=[],Al=[],dp=null;const Yc=()=>document.getElementById("root"),FT=()=>typeof matchMedia=="function"&&matchMedia(eS).matches,yS=r=>parseFloat(r.style.opacity)||0;function fm(){if(!(!$s||Oa||FT()))try{ST($s,{khoi:sS(document,innerWidth,innerHeight),mau:rS(document.documentElement,$s)})}catch{}}function fo(){for(const e of[Ic,um,cm,xS,SS])clearTimeout(e);Ss?.disconnect(),Ss=null;for(const e of[...Nl,...Al])try{e.cancel()}catch{}Nl=[],Al=[];try{dp?.huy()}catch{}dp=null,Oa?.go(),Oa=null,pS();const r=Yc();r?.removeAttribute("inert"),r?.removeAttribute("aria-busy")}function Ud(){if(go||!Oa||!mo)return;go=!0,clearTimeout(Ic),clearTimeout(um),clearTimeout(cm),Ss?.disconnect(),Ss=null;const r=cT(tS(mo.t0,Date.now()));if(r.loai==="bo"){fo();return}try{HT(r.k)}catch(e){console.debug("pp-vfx lỗi cảnh in:",e),fo()}}function HT(r){const e=Oa,i=Yc(),s=innerWidth,l=innerHeight,c=b=>b*r,h=b=>({delay:c(b[0]),duration:c(b[1]-b[0])});for(const b of Nl)b.cancel();Nl=[];const d=e.icon.querySelector("svg");d&&Al.push(...TT(d,0,c(js.veNet[1]-js.veNet[0]))),e.khungTron.animate([{opacity:1},{opacity:0}],{...h(js.khungMo),easing:wi.net,fill:"both"});const m=document.querySelector("[data-vfx-icon-goc]"),p={...h(js.iconVe),easing:wi.iconVe,fill:"both"};if(m){const b=dS(m.getBoundingClientRect(),s,l,fS);e.datHop(b),e.bay.animate([{transform:"none"},{transform:b.bienGoc}],p)}else e.bay.animate([{opacity:1},{opacity:0}],p);const{tu:S,lech:g,dai:v}=js.khoiTan;e.khoi.forEach((b,N)=>b.animate([{opacity:yS(b)},{opacity:0}],{delay:c(S+g*N),duration:c(v),easing:wi.khoiTan,fill:"both"}));const M={...h(js.noiDungHien),easing:wi.noiDungHien,fill:"both"};if(e.goc.animate([{backgroundColor:e.goc.style.backgroundColor||"transparent"},{backgroundColor:"transparent"}],M),i){Al.push(i.animate([{opacity:0,transform:"scale(.985)"},{opacity:1,transform:"none"}],M));const[b,N]=js.chu;dp=vS(i,"vao",performance.now()+c(b),c(N-b),{kieu:$s?CT[$s]:"vi"}),Al.push(...BT(i,c(b),c(N-b),s,l))}SS=window.setTimeout(GT,c(Cl))}function GT(){const r=mo?.t0??Date.now();fo(),fm();try{performance.mark("pp-vfx-xong")}catch{}console.debug("pp-vfx xong sau",Date.now()-r,"ms")}function VT(r){if($s)return;$s=r,addEventListener("resize",()=>{clearTimeout(Xv),Xv=window.setTimeout(fm,300)});const e=window.__ppVfx;if(!e||e.app!==r||!document.getElementById(hp)){e&&pS();return}mo=e;try{const i=Oa=hS(document),s=Yc();s?.setAttribute("inert",""),s?.setAttribute("aria-busy","true");const l={duration:uT,iterations:1/0,easing:"ease-in-out"};Nl=[...i.khoi.map(h=>{const d=yS(h);return h.animate([{opacity:d},{opacity:d*.62},{opacity:d}],l)}),i.khungTron.animate([{opacity:1},{opacity:.62},{opacity:1}],l)];const c=Date.now();cm=window.setTimeout(()=>{go||(go=!0,fo())},e.t0+Zx-Qx-c),xS=window.setTimeout(fo,e.t0+$x-c)}catch(i){console.debug("pp-vfx lỗi khi chờ:",i),fo()}}function kT(){if(kv)return;if(kv=!0,Oa&&mo&&!go){const s=tS(mo.t0,Date.now());if(s<=Cl){if(Ud(),Oa)return}else um=window.setTimeout(Ud,s-Cl)}const r=()=>{Ss?.disconnect(),Ss=null,Oa&&!go?Ud():fm()},e=()=>{clearTimeout(Ic),Ic=window.setTimeout(r,lT)},i=Yc();i&&typeof MutationObserver=="function"&&(Ss=new MutationObserver(e),Ss.observe(i,{childList:!0,subtree:!0,characterData:!0})),e()}class uo extends Error{constructor(e,i={},s){super(e),this.chiTiet=i,this.status=s,this.name="LoiApi"}chiTiet;status;get khoa(){return this.chiTiet.khoa}get cho_ms(){return this.chiTiet.cho_ms}}async function sn(r,e={}){let i;try{i=await fetch(`/api/${r}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(e??{})})}catch{throw new uo("Không kết nối được tới ProductPlanner. App còn chạy không?")}const s=await i.text();let l;try{l=s?JSON.parse(s):{}}catch{throw new uo(`Phản hồi không đọc được (HTTP ${i.status})`,{},i.status)}if(l&&typeof l=="object"&&"error"in l&&l.error){const c=l,h={};throw typeof c.khoa=="string"&&(h.khoa=c.khoa),typeof c.cho_ms=="number"&&(h.cho_ms=c.cho_ms),c.chua_port===!0&&(h.chua_port=!0),c.can_xac_nhan===!0&&(h.can_xac_nhan=!0),typeof c.ma_loi=="number"&&(h.ma_loi=c.ma_loi),new uo(String(c.error),h,i.status)}if(!i.ok)throw new uo(`HTTP ${i.status}`,{},i.status);return l}const fn={trangThai:()=>sn("autozalo_trang_thai"),ketNoi:()=>sn("autozalo_ket_noi"),dangNhap:()=>sn("autozalo_dang_nhap"),batDauNghe:()=>sn("autozalo_bat_dau_nghe"),ngat:()=>sn("autozalo_ngat"),danhMuc:()=>sn("autozalo_danh_muc"),goi:r=>sn("autozalo_goi",r),huy:r=>sn("autozalo_huy",{id_goi:r}),poll:r=>sn("autozalo_poll",{since:r}),suKienList:(r={})=>sn("autozalo_su_kien_list",r),suKienXoa:()=>sn("autozalo_su_kien_xoa"),thongKe:()=>sn("autozalo_thong_ke"),nhatKy:()=>sn("autozalo_nhat_ky"),caiDatGet:()=>sn("autozalo_cai_dat_get"),caiDatSet:(r,e,i)=>sn("autozalo_cai_dat_set",{khoa:r,gia_tri:e,xac_nhan:i}),capNhatKiem:()=>sn("autozalo_cap_nhat_kiem"),capNhatLichSu:()=>sn("autozalo_cap_nhat_lich_su"),phieuPort:()=>sn("autozalo_phieu_port"),dongBoList:()=>sn("autozalo_dong_bo_list"),dongBoTin:(r,e,i)=>sn("autozalo_dong_bo_tin",{partition:r,truoc:e,so:i}),dongBoXoa:()=>sn("autozalo_dong_bo_xoa"),uiSettings:()=>sn("ui_settings"),uiSettingsSet:r=>sn("ui_settings_set",{values:r})},qv={minimumFractionDigits:1,maximumFractionDigits:1},ni=r=>r.toLocaleString("vi-VN"),XT=r=>r>=1048576?`${(r/1048576).toLocaleString("vi-VN",qv)} MB`:`${(r/1024).toLocaleString("vi-VN",qv)} KB`,co=r=>`${r.slice(8,10)}/${r.slice(5,7)}`,qT=r=>{const e=new Date(r),i=s=>String(s).padStart(2,"0");return`${i(e.getHours())}:${i(e.getMinutes())} ${i(e.getDate())}/${i(e.getMonth()+1)}`},zc=r=>{if(r==null)return"?";const e=new Date(r),i=s=>String(s).padStart(2,"0");return`${i(e.getHours())}:${i(e.getMinutes())} ${i(e.getDate())}/${i(e.getMonth()+1)}/${e.getFullYear()}`},Ld=50,WT=200,YT=3;function Wv(r){const e=r["ui.azTenNhom"],i={};if(!e||typeof e!="object"||Array.isArray(e))return i;for(const[s,l]of Object.entries(e)){if(!/^\d{1,40}$/.test(s)||!l||typeof l!="object")continue;const{ten:c,luc:h}=l;typeof c=="string"&&c.trim()&&typeof h=="number"&&Number.isInteger(h)&&h>=0&&(i[s]={ten:c,luc:h})}return i}const MS=(r,e)=>e[r]?.ten??r,jT=r=>new Promise(e=>{setTimeout(e,r)});async function KT(r){for(let e=1;;e++)try{return(await fn.goi({ham:"getGroupInfo",tham_so:{groupId:r}})).ket_qua}catch(i){if(e<YT&&i instanceof uo&&typeof i.cho_ms=="number"){await jT(i.cho_ms+50);continue}throw i}}async function ZT(r,e,i){const s={...e};let l=0,c=0,h=null;const d=Math.ceil(r.length/Ld);for(let m=0;m<r.length;m+=Ld){const p=r.slice(m,m+Ld);try{const S=await KT(p),g=S&&typeof S=="object"?S.gridInfoMap:void 0,v=g&&typeof g=="object"?g:{};for(const M of p){const b=v[M]?.name;typeof b=="string"&&b.trim()&&(s[M]={ten:[...b.trim()].slice(0,WT).join(""),luc:i},l++)}}catch(S){c++,c===1&&(h=S)}}if(d>0&&c===d)throw h;return{map:s,dien:l,tong:r.length}}function QT({nhom:r,map:e,dangNhap:i,onLuu:s}){const[l,c]=bt.useState(!1),[h,d]=bt.useState(""),[m,p]=bt.useState(""),S=async v=>{const M=r.map(b=>b.thread_id).filter(b=>v||!e[b]);if(d(""),p(""),!M.length){d("Mọi nhóm đã có tên");return}c(!0);try{const b=await ZT(M,e,Date.now());await s(b.map),d(`Đã điền ${b.dien}/${b.tong} tên`)}catch(b){p(b.message)}finally{c(!1)}},g=!i||l;return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"dong",children:[T.jsx("span",{className:"sp",children:"Tên chỉ để hiển thị (Top 3 nhóm, Sự kiện trực tiếp); autozalo.db chỉ lưu groupID."}),T.jsx("button",{type:"button",className:"btn",disabled:g,onClick:()=>{S(!1)},children:"Lấy tên nhóm từ Zalo"}),T.jsx("button",{type:"button",className:"btn",disabled:g,onClick:()=>{S(!0)},children:"Lấy lại tất cả"})]}),!i&&T.jsx("div",{className:"muted",children:"Cần kết nối và đăng nhập Zalo"}),l&&T.jsx("div",{className:"muted",children:"Đang lấy tên nhóm…"}),h&&T.jsx("div",{className:"muted",role:"status",children:h}),m&&T.jsx("div",{className:"loi",role:"alert",children:m}),r.length?T.jsxs("table",{className:"bang-ten-nhom","aria-label":"Tên nhóm",children:[T.jsx("thead",{children:T.jsxs("tr",{children:[T.jsx("th",{children:"Group ID"}),T.jsx("th",{children:"Tên nhóm"}),T.jsx("th",{children:"Tin nhận"}),T.jsx("th",{children:"Lấy lúc"})]})}),T.jsx("tbody",{children:r.map(v=>{const M=e[v.thread_id];return T.jsxs("tr",{children:[T.jsx("td",{className:"mono",children:v.thread_id}),T.jsx("td",{children:M?M.ten:T.jsx("span",{className:"muted",children:"chưa có"})}),T.jsx("td",{children:ni(v.so_tin)}),T.jsx("td",{children:M?zc(M.luc):""})]},v.thread_id)})})]}):T.jsx("div",{className:"muted",children:"Chưa có nhóm nào có tin nhận."})]})}const Od=r=>r.trim().normalize("NFC");function JT({dm:r,cong:e,onDong:i,onDoiKhoa:s,nhom:l,tenNhom:c,dangNhap:h,onTenNhom:d}){const[m,p]=bt.useState(null),[S,g]=bt.useState(""),[v,M]=bt.useState(null),[b,N]=bt.useState(""),[x,y]=bt.useState(!1),[w,P]=bt.useState("");bt.useEffect(()=>{fn.caiDatGet().then(p,F=>g(F.message))},[]);const L=F=>r?.ham.filter(X=>X.khoa===F).length??0,z=async(F,X,$)=>{try{return p(await fn.caiDatSet(F,X,$)),g(""),!0}catch(lt){return g(lt.message),!1}},I=async()=>{if(!x){y(!0),P("");return}y(!1);try{const F=await fn.dongBoXoa();P(`Đã xoá ${F.da_xoa.lan} lần đồng bộ, ${F.da_xoa.hoi_thoai} hội thoại, ${F.da_xoa.tin} tin`),g("")}catch(F){g(F.message)}},E=async F=>{await z(`mo_khoa.${F}`,!0,Od(b))&&(M(null),N(""),s())},D=async F=>{await z(`mo_khoa.${F}`,!1)&&s()},J=(F,X,$,lt)=>T.jsxs("label",{className:"dong",children:[T.jsx("span",{className:"sp",children:X}),T.jsx("input",{defaultValue:$,type:lt?"number":"text",className:lt?"o-so":"mono",onBlur:G=>{const et=G.target.value.trim();et!==String($)&&z(F,lt?Number(et):et)}},String($))]},F);return T.jsx("div",{className:"lop mo",onClick:F=>{F.target===F.currentTarget&&i()},children:T.jsxs("div",{className:"hop",role:"dialog","aria-modal":"true","aria-label":"Cài đặt AutoZalo",children:[T.jsx("h2",{children:"Cài đặt AutoZalo"}),T.jsx("div",{className:"muted",children:"Khoá theo nhóm (mức B). Mở một nhóm phải gõ đúng tên nhóm; nhóm Phá huỷ còn hỏi lại tên hàm ở mỗi lần gọi."}),S&&T.jsx("div",{className:"loi",role:"alert",children:S}),m?T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"dong",children:[T.jsx("button",{type:"button",role:"switch","aria-checked":"true","aria-label":"Đọc",className:"sw on",disabled:!0}),T.jsx("span",{className:"k",style:{background:"var(--doc)"},children:"Đọc"}),T.jsxs("span",{className:"sp",children:[L("doc")," hàm"]}),T.jsx("span",{className:"muted",children:"luôn mở"})]}),m.nhom_khoa.map(F=>{const X=m.mo_khoa[F.ma]===!0;return T.jsxs("div",{children:[T.jsxs("div",{className:"dong",children:[T.jsx("button",{type:"button",role:"switch","aria-checked":X,"aria-label":F.nhan,className:`sw${X?" on":""}`,onClick:()=>{X?D(F.ma):(M(v===F.ma?null:F.ma),N(""))}}),T.jsx("span",{className:"k",style:{background:`var(--${F.ma})`},children:F.nhan}),T.jsxs("span",{className:"sp",children:[L(F.ma)," hàm"]}),T.jsx("span",{className:"muted",children:X?"đang mở":"đang khoá"})]}),v===F.ma&&T.jsxs("div",{className:"go-ten",children:[T.jsxs("label",{htmlFor:`go-${F.ma}`,children:['Gõ đúng "',F.nhan,'" để mở nhóm này']}),T.jsx("input",{id:`go-${F.ma}`,autoComplete:"off",value:b,onChange:$=>N($.target.value)}),T.jsx("button",{type:"button",className:"btn chinh",disabled:Od(b)!==Od(F.nhan),onClick:()=>{E(F.ma)},children:"Mở khoá"}),T.jsx("button",{type:"button",className:"btn",onClick:()=>M(null),children:"Thôi"})]})]},F.ma)}),T.jsx("h2",{className:"muc",children:"Giới hạn tần suất"}),J("gioi_han.moi_giay","Chung: số lời gọi mỗi giây",m.gioi_han.moi_giay,!0),J("gioi_han.don_toi_da","Chung: dồn tối đa",m.gioi_han.don_toi_da,!0),J("gioi_han.tra_sdt_moi_gio","Tra số điện thoại (findUser, findUserByUsername, getMultiUsersByPhones): lần mỗi giờ",m.gioi_han.tra_sdt_moi_gio,!0),T.jsx("h2",{className:"muc",children:"Chrome Automating"}),J("chrome.shortcut","Shortcut (trống = mặc định Auto\\automation_erp\\Automating - Chrome.lnk)",m.chrome.shortcut??"",!1),T.jsxs("div",{className:"dong",children:[T.jsx("span",{className:"sp",children:"Cổng CDP"}),T.jsx("input",{className:"o-so",value:e??9222,disabled:!0,readOnly:!0})]}),T.jsx("h2",{className:"muc",children:"Sự kiện"}),T.jsxs("div",{className:"dong",children:[T.jsx("button",{type:"button",role:"switch","aria-checked":m.luu_su_kien,"aria-label":"Lưu sự kiện",className:`sw${m.luu_su_kien?" on":""}`,onClick:()=>{z("luu_su_kien",!m.luu_su_kien)}}),T.jsx("span",{className:"sp",children:"Lưu sự kiện vào autozalo.db (giữ 30 ngày / 50.000 dòng)"})]}),T.jsx("h2",{className:"muc",children:"Đồng bộ từ điện thoại"}),T.jsxs("div",{className:"dong",children:[T.jsx("span",{className:"sp",children:"Dữ liệu syncMessages giữ trong autozalo.db tới khi xoá (không dựng lại được nếu điện thoại không còn tin)"}),T.jsx("button",{type:"button",className:`btn${x?" nguy":""}`,onClick:()=>{I()},children:x?"Bấm lần nữa để xoá":"Xoá dữ liệu đồng bộ"})]}),w&&T.jsx("div",{className:"muted",children:w})]}):T.jsx("div",{className:"muted trong",children:"Đang tải…"}),T.jsx("h2",{className:"muc",children:"Tên nhóm"}),T.jsx(QT,{nhom:l,map:c,dangNhap:h,onLuu:d}),T.jsx("div",{className:"nut-cuoi",children:T.jsx("button",{type:"button",className:"btn",onClick:i,children:"Đóng"})})]})})}const pp=r=>`${r.slice(8,10)}/${r.slice(5,7)}/${r.slice(0,4)}`,Yv=r=>`${pp(r)} ${r.slice(11,16)}`,ac=r=>r?r.slice(0,7):"—";function $T({onDong:r,onDaKiem:e}){const[i,s]=bt.useState(null),[l,c]=bt.useState(!1),[h,d]=bt.useState(""),[m,p]=bt.useState(""),S=()=>fn.capNhatLichSu().then(s,N=>d(N.message));bt.useEffect(()=>{S()},[]);const g=async()=>{c(!0),d(""),p("");try{await fn.capNhatKiem()}catch(N){d(N.message)}finally{await S(),c(!1),e()}},v=async()=>{d(""),p("");try{p((await fn.phieuPort()).tep)}catch(N){d(N.message)}},M=i?.lan_kiem??null,b=i?.moi_nhat??null;return T.jsx("div",{className:"lop mo",onClick:N=>{N.target===N.currentTarget&&r()},children:T.jsxs("div",{className:"hop",role:"dialog","aria-modal":"true","aria-label":"Cập nhật zca-js",children:[T.jsx("h2",{children:"Cập nhật zca-js"}),i?T.jsxs("div",{className:"meta",children:[T.jsx("span",{children:"Mốc đã port"}),T.jsx("b",{children:`${ac(i.moc.commit)} · ${i.moc.phien_ban}`}),T.jsx("span",{children:"Mới nhất trên main"}),T.jsx("b",{children:b?`${ac(b.head)} · ${pp(b.head_luc)} · ${b.head_tieu_de}`:ac(M?.head)}),T.jsx("span",{children:"npm"}),T.jsx("b",{children:b?.npm??M?.npm??"—"}),T.jsx("span",{children:"Kiểm lần cuối"}),T.jsx("b",{children:M?`${Yv(M.gio)} · ${M.tu_dong?"tự động":"bấm tay"} · ${M.ok?"xong":`lỗi: ${M.loi??""}`}`:"chưa kiểm"})]}):!h&&T.jsx("p",{className:"muted",children:"Đang tải…"}),i&&!M&&T.jsx("p",{className:"muted",children:"Chưa kiểm lần nào."}),i&&M?.ok&&M.head===i.moc.commit&&!b&&T.jsx("p",{className:"muted",children:"Không đổi — main vẫn ở mốc đã port."}),b&&T.jsxs(T.Fragment,{children:[T.jsx("h2",{className:"muc",children:`Commit mới (${b.tong_commit})`}),T.jsx("table",{children:T.jsx("tbody",{children:b.commit.map(N=>T.jsxs("tr",{children:[T.jsx("td",{children:T.jsx("code",{children:N.sha.slice(0,7)})}),T.jsx("td",{children:pp(N.luc)}),T.jsx("td",{children:N.tieu_de})]},N.sha))})}),b.commit.length<b.tong_commit&&T.jsx("p",{className:"muted",children:`GitHub chỉ trả ${b.commit.length}/${b.tong_commit} commit`}),T.jsx("h2",{className:"muc",children:"File đổi → phần cần port lại"}),b.file.length?T.jsxs("table",{children:[T.jsx("thead",{children:T.jsxs("tr",{children:[T.jsx("th",{children:"File zca-js"}),T.jsx("th",{children:"Trạng thái"}),T.jsx("th",{children:"Ảnh hưởng"})]})}),T.jsx("tbody",{children:b.file.map(N=>T.jsxs("tr",{className:N.uu_tien?"uu-tien":void 0,children:[T.jsx("td",{children:T.jsx("code",{children:N.duong})}),T.jsx("td",{children:N.trang_thai}),T.jsx("td",{children:N.anh_huong})]},N.duong))})]}):T.jsx("p",{className:"muted",children:"Không có file nguồn nào đổi."}),b.cay_cat_bot&&T.jsx("p",{className:"muted",children:"GitHub cắt bớt cây file: danh sách có thể thiếu"})]}),i&&i.cac_lan.length>0&&T.jsxs("details",{children:[T.jsx("summary",{children:`Các lần kiểm có thay đổi (${i.cac_lan.length})`}),T.jsx("ul",{children:i.cac_lan.map((N,x)=>T.jsx("li",{children:`${N.gio?Yv(N.gio):"—"} · ${ac(N.head)} · ${N.so_file} file`},x))})]}),h&&T.jsx("div",{className:"loi",role:"alert",children:h}),m&&T.jsx("p",{className:"muted",role:"status",children:`Đã lập phiếu: ${m}`}),T.jsxs("div",{className:"nut-cuoi",children:[T.jsx("button",{type:"button",className:"btn",disabled:l,onClick:()=>{g()},children:l?"Đang kiểm tra…":"Kiểm tra ngay"}),T.jsx("button",{type:"button",className:"btn chinh",disabled:!b?.file.length,onClick:()=>{v()},children:"Lập phiếu port"}),T.jsx("button",{type:"button",className:"btn",onClick:r,children:"Đóng"})]})]})})}const tb={xong:"xong",loi:"lỗi",huy:"đã huỷ"},eb=r=>`Lần gần nhất: ${zc(r.bat_dau)} · ${tb[r.trang_thai??""]??"?"} · ${r.so_hoi_thoai??0} hội thoại · ${r.so_tin??0} tin`;function nb({onDong:r}){const[e,i]=bt.useState(null),[s,l]=bt.useState(""),[c,h]=bt.useState(null),[d,m]=bt.useState([]),[p,S]=bt.useState(!1),[g,v]=bt.useState(!1);bt.useEffect(()=>{fn.dongBoList().then(i,x=>l(x.message))},[]);const M=async(x,y)=>{v(!0);try{const w=await fn.dongBoTin(x,y);m(P=>y===void 0?w.items:[...P,...w.items]),S(w.con),l("")}catch(w){l(w.message)}finally{v(!1)}},b=x=>{h(x),m([]),S(!1),M(x)},N=d.length?d[d.length-1]:null;return T.jsx("div",{className:"lop mo",onClick:x=>{x.target===x.currentTarget&&r()},children:T.jsxs("div",{className:"hop rong",role:"dialog","aria-modal":"true","aria-label":"Dữ liệu đồng bộ",children:[T.jsx("h2",{children:"Dữ liệu đồng bộ từ điện thoại"}),e?.lan[0]&&T.jsx("div",{className:"muted",children:eb(e.lan[0])}),s&&T.jsx("div",{className:"loi",role:"alert",children:s}),e?e.hoi_thoai.length?T.jsxs("div",{className:"dong-bo",children:[T.jsx("ul",{className:"ds-ht",role:"listbox","aria-label":"Hội thoại đã đồng bộ",children:e.hoi_thoai.map(x=>T.jsxs("li",{role:"option","aria-selected":c===x.partition,className:c===x.partition?"on":"",onClick:()=>b(x.partition),children:[T.jsx("span",{className:"mono",children:x.thread_id??x.partition}),T.jsxs("span",{className:"muted",children:[x.thread_type==="group"?"Nhóm":"Cá nhân"," · ",x.so_tin," tin · ",zc(x.last_ts)]})]},x.partition))}),T.jsx("div",{className:"ds-tin","aria-label":"Tin đã đồng bộ",children:c?T.jsxs(T.Fragment,{children:[!d.length&&!g&&T.jsx("p",{className:"muted",children:"Không có tin."}),d.map(x=>T.jsxs("div",{className:"tin-db",children:[T.jsxs("div",{className:"muted",children:[zc(x.ts)," · ",T.jsx("span",{className:"mono",children:x.uid_from??"?"})]}),T.jsx("div",{children:x.content})]},x.khoa)),p&&N&&T.jsx("button",{type:"button",className:"btn",disabled:g,onClick:()=>{M(c,N.ts??void 0)},children:"Tải thêm"})]}):T.jsx("p",{className:"muted",children:"Chọn một hội thoại."})})]}):T.jsx("div",{className:"muted trong",children:"Chưa có dữ liệu đồng bộ. Chạy syncMessages (nhóm Phiên) để lấy tin từ điện thoại."}):T.jsx("div",{className:"muted trong",children:"Đang tải…"}),T.jsx("div",{className:"nut-cuoi",children:T.jsx("button",{type:"button",className:"btn",onClick:r,children:"Đóng"})})]})})}const ES={doc:"Đọc",gui:"Gửi tin/file",rieng:"Ghi riêng tư",cong_khai:"Ghi công khai",pha_huy:"Phá huỷ",phien:"Phiên",nang_cao:"Nâng cao",chrome:"Chrome đảm nhiệm"},jv=["Tin nhắn","Hội thoại","Nhóm & cộng đồng","Bình chọn · Ghi chú · Nhắc hẹn","Bạn bè & liên hệ","Hồ sơ & tài khoản","Kinh doanh","Sticker & GIF","Phiên & nâng cao"];function ib(r){const e=i=>r.filter(s=>s.trang_thai_ham===i).length;return`${r.length} hàm · ${e("chay")} chạy được · ${e("chua_port")} chưa port · ${e("khoa")} khoá · ${e("chrome")} Chrome đảm nhiệm`}function TS(r,e){const i=[];let s=0;for(let l=0;l<r.length;l++){const c=r[l];if(c==="="&&r[l+1]===">"){l++;continue}"<([{".includes(c)?s++:">)]}".includes(c)?s--:c===e&&s===0&&i.push(l)}return i}function bS(r){const e=[-1,...TS(r,","),r.length];return e.slice(1).map((i,s)=>r.slice(e[s]+1,i).trim()).filter(Boolean).map(ab)}function ab(r){const e=/^([A-Za-z_$][\w$]*)(\??)\s*(?::\s*([\s\S]*))?$/.exec(r);if(!e)return{ten:r,tuyChon:!1,kieu:"",macDinh:""};const i=e[3]??"",s=TS(i,"=")[0],[l,c]=s===void 0?[i.trim(),""]:[i.slice(0,s).trim(),i.slice(s+1).trim()];return{ten:e[1],tuyChon:e[2]==="?"||c!=="",kieu:l,macDinh:c}}function mp(r){const e=r.trim();return e==="boolean"?"chon_bool":/\bThreadType\b/.test(e)?"chon_thread":/AttachmentSource|filePath|Buffer/.test(e)?"tep":e==="number"?"so":e===""||/^string(\s*\|\s*string\[\])?$/.test(e)?"chu":"json"}const sb={User:0,Group:1};function rb(r,e,i={}){const s={},l=(c,h)=>{try{return s[c.ten]=JSON.parse(h),null}catch{return`JSON của ${c.ten} hỏng`}};for(const c of r){if(mp(c.kieu)==="tep"){const m=i[c.ten];if(typeof m=="string")return{thamSo:s,loi:m};m&&(s[c.ten]=m);continue}const h=(e[c.ten]??"").trim();if(h==="")continue;let d=null;switch(mp(c.kieu)){case"chon_bool":s[c.ten]=h==="true";break;case"chon_thread":s[c.ten]=sb[h]??Number(h);break;case"so":{const m=Number(h);Number.isFinite(m)?s[c.ten]=m:d=`${c.ten} phải là số`;break}case"chu":c.kieu.includes("[]")&&h.startsWith("[")?d=l(c,h):s[c.ten]=h;break;case"json":d=l(c,h);break}if(d)return{thamSo:s,loi:d}}return{thamSo:s,loi:null}}const Kv=10;function ob(r){return new Promise((e,i)=>{const s=new FileReader;s.onload=()=>{const l=String(s.result);e({ten:r.name,mime:r.type||"application/octet-stream",base64:l.slice(l.indexOf(",")+1)})},s.onerror=()=>i(s.error),s.readAsDataURL(r)})}const lb=r=>`${Math.max(1,Math.round(r/1024)).toLocaleString("vi-VN")} KB`;function ub({ds:r,giaTri:e,onDoi:i,tep:s,onTep:l,phienTep:c}){const h=async(d,m)=>{if(!m){l(d,null);return}if(m.size>Kv*1024*1024){l(d,`Tệp ${m.name} quá ${Kv} MB`);return}try{l(d,await ob(m))}catch{l(d,`Không đọc được tệp ${m.name}`)}};return T.jsx("div",{className:"thamso",children:r.map(d=>{const m=`ts-${d.ten}`,p=e[d.ten]??"",S=M=>i({...e,[d.ten]:M.target.value}),g=d.macDinh?`(mặc định ${d.macDinh})`:"—";let v;switch(mp(d.kieu)){case"chon_bool":v=T.jsxs("select",{id:m,value:p,onChange:S,children:[T.jsx("option",{value:"",children:g}),T.jsx("option",{value:"false",children:"false"}),T.jsx("option",{value:"true",children:"true"})]});break;case"chon_thread":v=T.jsxs("select",{id:m,value:p,onChange:S,children:[T.jsx("option",{value:"",children:g}),T.jsx("option",{value:"User",children:"User"}),T.jsx("option",{value:"Group",children:"Group"})]});break;case"tep":{const M=s[d.ten];v=T.jsxs("div",{className:"o-tep",children:[T.jsx("input",{id:m,type:"file",onChange:b=>{h(d.ten,b.target.files?.[0])}},`${d.ten}-${c}`),typeof M=="string"?T.jsx("span",{className:"loi",role:"alert",children:M}):M&&T.jsxs("small",{className:"muted",children:[M.ten," · ",M.mime," · ",lb(M.base64.length*3/4)]})]});break}case"so":v=T.jsx("input",{id:m,type:"number",value:p,placeholder:d.macDinh,onChange:S});break;case"chu":v=T.jsx("input",{id:m,value:p,placeholder:d.macDinh||(d.kieu.includes("[]")?'chuỗi, hoặc mảng JSON ["…", "…"]':""),onChange:S});break;default:v=T.jsx("textarea",{id:m,rows:3,className:"mono",value:p,placeholder:`JSON — ${d.kieu}${d.macDinh?` = ${d.macDinh}`:""}`,onChange:S})}return T.jsxs(bt.Fragment,{children:[T.jsxs("label",{htmlFor:m,children:[d.ten,d.tuyChon&&T.jsx("span",{className:"muted",children:" (tuỳ chọn)"}),T.jsxs("small",{className:"mono",children:[d.kieu,d.macDinh?` = ${d.macDinh}`:""]})]}),v]},d.ten)})})}const cb=[["tat","Tất cả"],["chay","Chạy được"],["chua_port","Chưa port"],["khoa","Đang khoá"]];function AS({ham:r}){return r.trang_thai_ham==="chay"?null:r.trang_thai_ham==="chua_port"?T.jsx("span",{className:"k chua-port",children:"Chưa port"}):T.jsx("span",{className:"k",style:{background:`var(--${r.khoa})`},children:ES[r.khoa]??r.khoa})}function fb({ham:r,chon:e,onChon:i,cuon:s,onCuon:l}){const[c,h]=bt.useState(""),[d,m]=bt.useState("tat"),[p,S]=bt.useState(new Set),g=bt.useRef(null),v=bt.useRef(s);bt.useEffect(()=>{g.current&&(g.current.scrollTop=v.current)},[]);const M=bt.useMemo(()=>{const x=c.trim().toLowerCase();return r.filter(y=>(d==="tat"||y.trang_thai_ham===d)&&(!x||[y.ten,y.nhan,y.mo_ta,...y.endpoint].join(" ").toLowerCase().includes(x)))},[r,c,d]),b=[...jv,...new Set(r.map(x=>x.nhom).filter(x=>!jv.includes(x)))],N=x=>S(y=>{const w=new Set(y);return w.has(x)?w.delete(x):w.add(x),w});return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"tim",children:[T.jsx("input",{placeholder:"Tìm hàm (tên, mô tả, endpoint)…","aria-label":"Tìm hàm",value:c,onChange:x=>h(x.target.value)}),T.jsx("div",{className:"loc",children:cb.map(([x,y])=>T.jsx("button",{type:"button",className:`btn${d===x?" on":""}`,"aria-pressed":d===x,onClick:()=>m(x),children:y},x))}),T.jsx("div",{className:"tong",children:ib(r)}),T.jsxs("div",{className:"tong",children:["đang hiện ",M.length]})]}),T.jsxs("div",{className:"ds",ref:g,role:"listbox","aria-label":"Hàm zca-js",onScroll:x=>l(x.currentTarget.scrollTop),children:[b.map(x=>{const y=M.filter(P=>P.nhom===x).sort((P,L)=>P.ten.localeCompare(L.ten));if(!y.length)return null;const w=!p.has(x);return T.jsxs("div",{role:"group","aria-label":x,children:[T.jsxs("button",{type:"button",className:"nhom","aria-expanded":w,onClick:()=>N(x),children:[T.jsx("span",{children:x}),T.jsxs("span",{children:[y.length," · ",y.filter(P=>P.trang_thai_ham==="chay").length," chạy được"]})]}),w&&y.map(P=>T.jsxs("div",{role:"option","aria-selected":P.ten===e,tabIndex:0,className:`ham${P.ten===e?" on":""}`,onClick:()=>i(P.ten),onKeyDown:L=>{(L.key==="Enter"||L.key===" ")&&(L.preventDefault(),i(P.ten))},children:[T.jsx("span",{className:"t mono",children:P.ten})," ",T.jsx(AS,{ham:P})]},P.ten))]},x)}),!M.length&&T.jsx("div",{className:"muted trong",children:"Không có hàm khớp."})]})]})}const hb={listen:"AutoZalo đọc khung WebSocket của tab chat.zalo.me qua CDP — xem Sự kiện trực tiếp.",login:"Đăng nhập ngay trong Chrome Automating: bấm Đăng nhập ở thanh trên.",loginQR:"Quét QR ngay trong Chrome Automating: bấm Đăng nhập ở thanh trên."};function db({ham:r,form:e,onForm:i,tep:s,onTep:l,phienTep:c,dangChay:h,onChay:d,onHuy:m}){const[p,S]=bt.useState(""),g=r.tham_so?bS(r.tham_so):[],v=r.can_xac_nhan&&r.trang_thai_ham==="chay",M=r.trang_thai_ham==="chay"&&(!v||p===r.ten)&&!h;return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"the",children:[T.jsxs("div",{className:"dau-ham",children:[T.jsx("h1",{className:"mono",children:r.ten}),T.jsx(AS,{ham:r})]}),T.jsx("div",{children:r.nhan}),T.jsx("div",{className:"muted",children:r.mo_ta||"(zca-js không có mô tả)"}),T.jsxs("div",{className:"meta",children:[T.jsx("span",{children:"Nhóm"}),T.jsx("b",{children:r.nhom}),T.jsx("span",{children:"Nguồn zca-js"}),T.jsxs("b",{className:"mono",children:[r.nguon," · blob ",r.blob.slice(0,7)]}),T.jsx("span",{children:"Endpoint"}),T.jsx("b",{className:"mono",children:r.endpoint.length?r.endpoint.map(b=>T.jsx("div",{children:b},b)):"—"}),T.jsx("span",{children:"HTTP"}),T.jsxs("b",{children:[r.phuong_thuc.join("/")||"—",r.ma_hoa_tham_so?" · tham số mã hoá AES":""]})]}),r.trang_thai_ham==="chrome"&&T.jsxs("div",{className:"khoa chrome",children:[T.jsx("b",{children:"Chrome đảm nhiệm."})," ",hb[r.ten]??""]}),r.trang_thai_ham==="khoa"&&T.jsxs("div",{className:"khoa",children:[T.jsxs("b",{children:["Đang khoá — ",ES[r.khoa]??r.khoa,"."]})," ","Mở trong Cài đặt → Khoá theo nhóm (gõ tên nhóm để xác nhận). Không gửi gì tới Zalo."]}),r.trang_thai_ham==="chua_port"&&T.jsxs("div",{className:"khoa chua-port",children:[T.jsx("b",{children:"Chưa port."})," Hàm có trong zca-js nhưng AutoZalo chưa làm; không gửi gì tới Zalo."]})]}),T.jsxs("div",{className:"the",children:[T.jsx("h2",{children:"Tham số"}),g.length?T.jsx(ub,{ds:g,giaTri:e,onDoi:i,tep:s,onTep:l,phienTep:c}):T.jsx("div",{className:"muted",children:"Không có tham số."}),v&&T.jsxs("div",{className:"xac-nhan",children:[T.jsxs("label",{htmlFor:"xac-nhan",children:['Gõ đúng tên hàm "',r.ten,'" để chạy (nhóm Phá huỷ)']}),T.jsx("input",{id:"xac-nhan",className:"mono",autoComplete:"off",value:p,onChange:b=>S(b.target.value)})]}),T.jsxs("div",{className:"nut",children:[T.jsx("button",{type:"button",className:"btn chinh",disabled:!M,onClick:()=>d(v?p:void 0),children:"Chạy"}),h&&T.jsx("button",{type:"button",className:"btn",onClick:m,children:"Huỷ"}),T.jsx("button",{type:"button",className:"btn",disabled:h,onClick:()=>i({}),children:"Xoá form"})]})]})]})}const pb=r=>new Date(r).toLocaleTimeString("vi-VN",{hour12:!1});function mb({phien:r}){const[e,i]=bt.useState(null),[s,l]=bt.useState("");return bt.useEffect(()=>{let c=!1;return fn.nhatKy().then(h=>{c||(i(h.items),l(""))},h=>{c||l(h.message)}),()=>{c=!0}},[r]),s?T.jsx("div",{className:"loi",role:"alert",children:s}):e?e.length?T.jsx("div",{className:"bang",children:T.jsxs("table",{children:[T.jsx("thead",{children:T.jsxs("tr",{children:[T.jsx("th",{children:"Lúc"}),T.jsx("th",{children:"Hàm"}),T.jsx("th",{children:"Kết quả"}),T.jsx("th",{children:"Mã lỗi"}),T.jsx("th",{children:"ms"}),T.jsx("th",{children:"Tham số"})]})}),T.jsx("tbody",{children:e.map(c=>T.jsxs("tr",{children:[T.jsx("td",{className:"mono",children:pb(c.luc)}),T.jsx("td",{className:"mono",children:c.ham}),T.jsx("td",{children:c.ket_qua}),T.jsx("td",{children:c.ma_loi??""}),T.jsx("td",{children:c.thoi_gian_ms??""}),T.jsx("td",{className:"mono",children:c.tham_so_rut_gon})]},c.id))})]})}):T.jsx("div",{className:"muted trong",children:"Chưa gọi hàm nào."}):T.jsx("div",{className:"muted trong",children:"Đang tải…"})}const gb=r=>String(Math.round(r/100)/10).replace(".",",");function _b(r){return r instanceof uo&&r.cho_ms!==void 0?`${r.message}. Chờ ${gb(r.cho_ms)} s rồi chạy lại.`:r.message}function vb(r){switch(r.loai){case"dien_thoai":return r.chu;case"hoi_thoai":return`${r.tong} hội thoại`;case"tin":return`${r.tin} tin (${r.hoi_thoai}/${r.tong_hoi_thoai} hội thoại)`}}function xb({chay:r,phienNhatKy:e,tienTrinh:i=null}){const[s,l]=bt.useState("kq"),c=(h,d)=>T.jsx("button",{type:"button",role:"tab","aria-selected":s===h,className:s===h?"on":"",onClick:()=>l(h),children:d});return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"tab",role:"tablist",children:[c("kq","Kết quả"),c("nk","Nhật ký gọi")]}),s==="nk"?T.jsx(mb,{phien:e}):T.jsx(Sb,{chay:r,tienTrinh:i})]})}function Sb({chay:r,tienTrinh:e}){switch(r.loai){case"cho":return T.jsx("pre",{className:"muted",children:"Chọn một hàm rồi bấm Chạy."});case"dang_chay":return T.jsxs(T.Fragment,{children:[T.jsxs("pre",{className:"muted",children:["Đang chạy ",r.ham,"…"]}),r.ham==="syncMessages"&&e&&T.jsx("div",{className:"tien-trinh",role:"status",children:vb(e)})]});case"xong":return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"dau-kq",children:[T.jsx("b",{className:"mono",children:r.ham})," · ",r.ms," ms"]}),T.jsx("pre",{children:JSON.stringify(r.ketQua,null,2)})]});case"loi":return T.jsxs(T.Fragment,{children:[T.jsx("div",{className:"dau-kq",children:T.jsx("b",{className:"mono",children:r.ham})}),T.jsx("div",{className:"loi",role:"alert",children:_b(r.loi)})]})}}const hm="187",yb=0,Zv=1,Mb=2,Cc=1,Eb=2,Tl=3,er=0,ai=1,Ua=2,ho=0,Rl=1,Qv=2,Jv=3,$v=4,Tb=5,lo=100,bb=101,Ab=102,Rb=103,Cb=104,Nb=200,wb=201,Db=202,Ub=203,RS=204,CS=205,Lb=206,Ob=207,Pb=208,Ib=209,zb=210,Bb=211,Fb=212,Hb=213,Gb=214,gp=0,_p=1,vp=2,wl=3,xp=4,Sp=5,yp=6,Mp=7,NS=0,Vb=1,kb=2,Pa=0,wS=1,DS=2,US=3,LS=4,OS=5,PS=6,IS=7,zS=300,_o=301,Dl=302,Pd=303,Id=304,Ep=1e3,La=1001,Tp=1002,Hn=1003,Xb=1004,sc=1005,ii=1006,zd=1007,ys=1008,Di=1009,BS=1010,FS=1011,Ul=1012,dm=1013,ua=1014,ra=1015,ca=1016,pm=1017,mm=1018,vo=1020,HS=35902,GS=35899,VS=1021,kS=1022,oa=1023,Es=1026,Ms=1027,XS=1028,gm=1029,nr=1030,_m=1031,vm=1033,Nc=33776,wc=33777,Dc=33778,Uc=33779,bp=35840,Ap=35841,Rp=35842,Cp=35843,Np=36196,wp=37492,Dp=37496,Up=37488,Lp=37489,Bc=37490,Op=37491,Pp=37808,Ip=37809,zp=37810,Bp=37811,Fp=37812,Hp=37813,Gp=37814,Vp=37815,kp=37816,Xp=37817,qp=37818,Wp=37819,Yp=37820,jp=37821,Kp=36492,Zp=36494,Qp=36495,Jp=36283,$p=36284,Fc=36285,tm=36286,qb=3200,tx=0,Wb=1,xs="",Ni="srgb",Hc="srgb-linear",Gc="linear",Ye="srgb",Bd=7680,Yb=519,jb=512,Kb=513,Zb=514,qS=515,Qb=516,Jb=517,WS=518,YS=519,$b=35044,ex="300 es",Xi=2e3,Vc=2001;function t1(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function kc(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function e1(){const r=kc("canvas");return r.style.display="block",r}const nx={};function ix(...r){const e="THREE."+r.shift();console.log(e,...r)}function jS(r){const e=r[0];if(typeof e=="string"&&e.startsWith("TSL:")){const i=r[1];i&&i.isStackTrace?r[0]+=" "+i.getLocation():r[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return r}function fe(...r){r=jS(r);const e="THREE."+r.shift();{const i=r[0];i&&i.isStackTrace?console.warn(i.getError(e)):console.warn(e,...r)}}function Fe(...r){r=jS(r);const e="THREE."+r.shift();{const i=r[0];i&&i.isStackTrace?console.error(i.getError(e)):console.error(e,...r)}}function Lc(...r){const e=r.join(" ");e in nx||(nx[e]=!0,fe(...r))}function n1(r,e,i){return new Promise(function(s,l){function c(){switch(r.clientWaitSync(e,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:l();break;case r.TIMEOUT_EXPIRED:setTimeout(c,i);break;default:s()}}setTimeout(c,i)})}const i1={[gp]:gp,[vp]:yp,[xp]:xp,[wl]:Sp,[_p]:_p,[yp]:vp,[Mp]:Mp,[Sp]:wl};class ar{addEventListener(e,i){this._listeners===void 0&&(this._listeners={});const s=this._listeners;s[e]===void 0&&(s[e]=[]),s[e].indexOf(i)===-1&&s[e].push(i)}hasEventListener(e,i){const s=this._listeners;return s===void 0?!1:s[e]!==void 0&&s[e].indexOf(i)!==-1}removeEventListener(e,i){const s=this._listeners;if(s===void 0)return;const l=s[e];if(l!==void 0){const c=l.indexOf(i);c!==-1&&l.splice(c,1)}}dispatchEvent(e){const i=this._listeners;if(i===void 0)return;const s=i[e.type];if(s!==void 0){e.target=this;const l=s.slice(0);for(let c=0,h=l.length;c<h;c++)l[c].call(this,e);e.target=null}}}const Vn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Fd=Math.PI/180,em=180/Math.PI;function Ll(){const r=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0,s=Math.random()*4294967295|0;return(Vn[r&255]+Vn[r>>8&255]+Vn[r>>16&255]+Vn[r>>24&255]+"-"+Vn[e&255]+Vn[e>>8&255]+"-"+Vn[e>>16&15|64]+Vn[e>>24&255]+"-"+Vn[i&63|128]+Vn[i>>8&255]+"-"+Vn[i>>16&255]+Vn[i>>24&255]+Vn[s&255]+Vn[s>>8&255]+Vn[s>>16&255]+Vn[s>>24&255]).toLowerCase()}function De(r,e,i){return Math.max(e,Math.min(i,r))}function a1(r,e){return(r%e+e)%e}function Hd(r,e,i){return(1-i)*r+i*e}function s1(r){return Math.pow(2,Math.floor(Math.log(r)/Math.LN2))}function xm(r){switch(r.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function r1(r,e){if(e.constructor===Float32Array)return r;const i=xm(e);if(i===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(r/i,-1)}function o1(r,e){if(e.constructor===Float32Array)return r;const i=xm(e);if(i===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(r*i)}const Tm=class Tm{constructor(e=0,i=0){this.x=e,this.y=i}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,i){return this.x=e,this.y=i,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const i=this.x,s=this.y,l=e.elements;return this.x=l[0]*i+l[3]*s+l[6],this.y=l[1]*i+l[4]*s+l[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,i){return this.x=De(this.x,e.x,i.x),this.y=De(this.y,e.y,i.y),this}clampScalar(e,i){return this.x=De(this.x,e,i),this.y=De(this.y,e,i),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(De(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const s=this.dot(e)/i;return Math.acos(De(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,s=this.y-e.y;return i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this}rotateAround(e,i){const s=Math.cos(i),l=Math.sin(i),c=this.x-e.x,h=this.y-e.y;return this.x=c*s-h*l+e.x,this.y=c*l+h*s+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Tm.prototype.isVector2=!0;let Pe=Tm;class yo{constructor(e=0,i=0,s=0,l=1){this.isQuaternion=!0,this._x=e,this._y=i,this._z=s,this._w=l}static slerpFlat(e,i,s,l,c,h,d){let m=s[l+0],p=s[l+1],S=s[l+2],g=s[l+3],v=c[h+0],M=c[h+1],b=c[h+2],N=c[h+3];if(g!==N||m!==v||p!==M||S!==b){let x=m*v+p*M+S*b+g*N;x<0&&(v=-v,M=-M,b=-b,N=-N,x=-x);let y=1-d;if(x<.9995){const w=Math.acos(x),P=Math.sin(w);y=Math.sin(y*w)/P,d=Math.sin(d*w)/P,m=m*y+v*d,p=p*y+M*d,S=S*y+b*d,g=g*y+N*d}else{m=m*y+v*d,p=p*y+M*d,S=S*y+b*d,g=g*y+N*d;const w=1/Math.sqrt(m*m+p*p+S*S+g*g);m*=w,p*=w,S*=w,g*=w}}e[i]=m,e[i+1]=p,e[i+2]=S,e[i+3]=g}static multiplyQuaternionsFlat(e,i,s,l,c,h){const d=s[l],m=s[l+1],p=s[l+2],S=s[l+3],g=c[h],v=c[h+1],M=c[h+2],b=c[h+3];return e[i]=d*b+S*g+m*M-p*v,e[i+1]=m*b+S*v+p*g-d*M,e[i+2]=p*b+S*M+d*v-m*g,e[i+3]=S*b-d*g-m*v-p*M,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,i,s,l){return this._x=e,this._y=i,this._z=s,this._w=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,i=!0){const s=e._x,l=e._y,c=e._z,h=e._order,d=Math.cos,m=Math.sin,p=d(s/2),S=d(l/2),g=d(c/2),v=m(s/2),M=m(l/2),b=m(c/2);switch(h){case"XYZ":this._x=v*S*g+p*M*b,this._y=p*M*g-v*S*b,this._z=p*S*b+v*M*g,this._w=p*S*g-v*M*b;break;case"YXZ":this._x=v*S*g+p*M*b,this._y=p*M*g-v*S*b,this._z=p*S*b-v*M*g,this._w=p*S*g+v*M*b;break;case"ZXY":this._x=v*S*g-p*M*b,this._y=p*M*g+v*S*b,this._z=p*S*b+v*M*g,this._w=p*S*g-v*M*b;break;case"ZYX":this._x=v*S*g-p*M*b,this._y=p*M*g+v*S*b,this._z=p*S*b-v*M*g,this._w=p*S*g+v*M*b;break;case"YZX":this._x=v*S*g+p*M*b,this._y=p*M*g+v*S*b,this._z=p*S*b-v*M*g,this._w=p*S*g-v*M*b;break;case"XZY":this._x=v*S*g-p*M*b,this._y=p*M*g-v*S*b,this._z=p*S*b+v*M*g,this._w=p*S*g+v*M*b;break;default:fe("Quaternion: .setFromEuler() encountered an unknown order: "+h)}return i===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,i){const s=i/2,l=Math.sin(s);return this._x=e.x*l,this._y=e.y*l,this._z=e.z*l,this._w=Math.cos(s),this._onChangeCallback(),this}setFromRotationMatrix(e){const i=e.elements,s=i[0],l=i[4],c=i[8],h=i[1],d=i[5],m=i[9],p=i[2],S=i[6],g=i[10],v=s+d+g;if(v>0){const M=.5/Math.sqrt(v+1);this._w=.25/M,this._x=(S-m)*M,this._y=(c-p)*M,this._z=(h-l)*M}else if(s>d&&s>g){const M=2*Math.sqrt(1+s-d-g);this._w=(S-m)/M,this._x=.25*M,this._y=(l+h)/M,this._z=(c+p)/M}else if(d>g){const M=2*Math.sqrt(1+d-s-g);this._w=(c-p)/M,this._x=(l+h)/M,this._y=.25*M,this._z=(m+S)/M}else{const M=2*Math.sqrt(1+g-s-d);this._w=(h-l)/M,this._x=(c+p)/M,this._y=(m+S)/M,this._z=.25*M}return this._onChangeCallback(),this}setFromUnitVectors(e,i){let s=e.dot(i)+1;return s<1e-8?(s=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=s):(this._x=0,this._y=-e.z,this._z=e.y,this._w=s)):(this._x=e.y*i.z-e.z*i.y,this._y=e.z*i.x-e.x*i.z,this._z=e.x*i.y-e.y*i.x,this._w=s),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(De(this.dot(e),-1,1)))}rotateTowards(e,i){const s=this.angleTo(e);if(s===0)return this;const l=Math.min(1,i/s);return this.slerp(e,l),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,i){const s=e._x,l=e._y,c=e._z,h=e._w,d=i._x,m=i._y,p=i._z,S=i._w;return this._x=s*S+h*d+l*p-c*m,this._y=l*S+h*m+c*d-s*p,this._z=c*S+h*p+s*m-l*d,this._w=h*S-s*d-l*m-c*p,this._onChangeCallback(),this}slerp(e,i){let s=e._x,l=e._y,c=e._z,h=e._w,d=this.dot(e);d<0&&(s=-s,l=-l,c=-c,h=-h,d=-d);let m=1-i;if(d<.9995){const p=Math.acos(d),S=Math.sin(p);m=Math.sin(m*p)/S,i=Math.sin(i*p)/S,this._x=this._x*m+s*i,this._y=this._y*m+l*i,this._z=this._z*m+c*i,this._w=this._w*m+h*i,this._onChangeCallback()}else this._x=this._x*m+s*i,this._y=this._y*m+l*i,this._z=this._z*m+c*i,this._w=this._w*m+h*i,this.normalize();return this}slerpQuaternions(e,i,s){return this.copy(e).slerp(i,s)}random(){const e=2*Math.PI*Math.random(),i=2*Math.PI*Math.random(),s=Math.random(),l=Math.sqrt(1-s),c=Math.sqrt(s);return this.set(l*Math.sin(e),l*Math.cos(e),c*Math.sin(i),c*Math.cos(i))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,i=0){return this._x=e[i],this._y=e[i+1],this._z=e[i+2],this._w=e[i+3],this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._w,e}fromBufferAttribute(e,i){return this._x=e.getX(i),this._y=e.getY(i),this._z=e.getZ(i),this._w=e.getW(i),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const bm=class bm{constructor(e=0,i=0,s=0){this.x=e,this.y=i,this.z=s}set(e,i,s){return s===void 0&&(s=this.z),this.x=e,this.y=i,this.z=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,i){return this.x=e.x*i.x,this.y=e.y*i.y,this.z=e.z*i.z,this}applyEuler(e){return this.applyQuaternion(ax.setFromEuler(e))}applyAxisAngle(e,i){return this.applyQuaternion(ax.setFromAxisAngle(e,i))}applyMatrix3(e){const i=this.x,s=this.y,l=this.z,c=e.elements;return this.x=c[0]*i+c[3]*s+c[6]*l,this.y=c[1]*i+c[4]*s+c[7]*l,this.z=c[2]*i+c[5]*s+c[8]*l,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const i=this.x,s=this.y,l=this.z,c=e.elements,h=1/(c[3]*i+c[7]*s+c[11]*l+c[15]);return this.x=(c[0]*i+c[4]*s+c[8]*l+c[12])*h,this.y=(c[1]*i+c[5]*s+c[9]*l+c[13])*h,this.z=(c[2]*i+c[6]*s+c[10]*l+c[14])*h,this}applyQuaternion(e){const i=this.x,s=this.y,l=this.z,c=e.x,h=e.y,d=e.z,m=e.w,p=2*(h*l-d*s),S=2*(d*i-c*l),g=2*(c*s-h*i);return this.x=i+m*p+h*g-d*S,this.y=s+m*S+d*p-c*g,this.z=l+m*g+c*S-h*p,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const i=this.x,s=this.y,l=this.z,c=e.elements;return this.x=c[0]*i+c[4]*s+c[8]*l,this.y=c[1]*i+c[5]*s+c[9]*l,this.z=c[2]*i+c[6]*s+c[10]*l,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,i){return this.x=De(this.x,e.x,i.x),this.y=De(this.y,e.y,i.y),this.z=De(this.z,e.z,i.z),this}clampScalar(e,i){return this.x=De(this.x,e,i),this.y=De(this.y,e,i),this.z=De(this.z,e,i),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(De(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,i){const s=e.x,l=e.y,c=e.z,h=i.x,d=i.y,m=i.z;return this.x=l*m-c*d,this.y=c*h-s*m,this.z=s*d-l*h,this}projectOnVector(e){const i=e.lengthSq();if(i===0)return this.set(0,0,0);const s=e.dot(this)/i;return this.copy(e).multiplyScalar(s)}projectOnPlane(e){return Gd.copy(this).projectOnVector(e),this.sub(Gd)}reflect(e){return this.sub(Gd.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const s=this.dot(e)/i;return Math.acos(De(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,s=this.y-e.y,l=this.z-e.z;return i*i+s*s+l*l}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,i,s){const l=Math.sin(i)*e;return this.x=l*Math.sin(s),this.y=Math.cos(i)*e,this.z=l*Math.cos(s),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,i,s){return this.x=e*Math.sin(i),this.y=s,this.z=e*Math.cos(i),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this}setFromMatrixScale(e){const i=this.setFromMatrixColumn(e,0).length(),s=this.setFromMatrixColumn(e,1).length(),l=this.setFromMatrixColumn(e,2).length();return this.x=i,this.y=s,this.z=l,this}setFromMatrixColumn(e,i){return this.fromArray(e.elements,i*4)}setFromMatrix3Column(e,i){return this.fromArray(e.elements,i*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,i=Math.random()*2-1,s=Math.sqrt(1-i*i);return this.x=s*Math.cos(e),this.y=i,this.z=s*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};bm.prototype.isVector3=!0;let ft=bm;const Gd=new ft,ax=new yo,Am=class Am{constructor(e,i,s,l,c,h,d,m,p){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,i,s,l,c,h,d,m,p)}set(e,i,s,l,c,h,d,m,p){const S=this.elements;return S[0]=e,S[1]=l,S[2]=d,S[3]=i,S[4]=c,S[5]=m,S[6]=s,S[7]=h,S[8]=p,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],this}extractBasis(e,i,s){return e.setFromMatrix3Column(this,0),i.setFromMatrix3Column(this,1),s.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const i=e.elements;return this.set(i[0],i[4],i[8],i[1],i[5],i[9],i[2],i[6],i[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const s=e.elements,l=i.elements,c=this.elements,h=s[0],d=s[3],m=s[6],p=s[1],S=s[4],g=s[7],v=s[2],M=s[5],b=s[8],N=l[0],x=l[3],y=l[6],w=l[1],P=l[4],L=l[7],z=l[2],I=l[5],E=l[8];return c[0]=h*N+d*w+m*z,c[3]=h*x+d*P+m*I,c[6]=h*y+d*L+m*E,c[1]=p*N+S*w+g*z,c[4]=p*x+S*P+g*I,c[7]=p*y+S*L+g*E,c[2]=v*N+M*w+b*z,c[5]=v*x+M*P+b*I,c[8]=v*y+M*L+b*E,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[3]*=e,i[6]*=e,i[1]*=e,i[4]*=e,i[7]*=e,i[2]*=e,i[5]*=e,i[8]*=e,this}determinant(){const e=this.elements,i=e[0],s=e[1],l=e[2],c=e[3],h=e[4],d=e[5],m=e[6],p=e[7],S=e[8];return i*h*S-i*d*p-s*c*S+s*d*m+l*c*p-l*h*m}invert(){const e=this.elements,i=e[0],s=e[1],l=e[2],c=e[3],h=e[4],d=e[5],m=e[6],p=e[7],S=e[8],g=S*h-d*p,v=d*m-S*c,M=p*c-h*m,b=i*g+s*v+l*M;if(b===0)return this.set(0,0,0,0,0,0,0,0,0);const N=1/b;return e[0]=g*N,e[1]=(l*p-S*s)*N,e[2]=(d*s-l*h)*N,e[3]=v*N,e[4]=(S*i-l*m)*N,e[5]=(l*c-d*i)*N,e[6]=M*N,e[7]=(s*m-p*i)*N,e[8]=(h*i-s*c)*N,this}transpose(){let e;const i=this.elements;return e=i[1],i[1]=i[3],i[3]=e,e=i[2],i[2]=i[6],i[6]=e,e=i[5],i[5]=i[7],i[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const i=this.elements;return e[0]=i[0],e[1]=i[3],e[2]=i[6],e[3]=i[1],e[4]=i[4],e[5]=i[7],e[6]=i[2],e[7]=i[5],e[8]=i[8],this}setUvTransform(e,i,s,l,c,h,d){const m=Math.cos(c),p=Math.sin(c);return this.set(s*m,s*p,-s*(m*h+p*d)+h+e,-l*p,l*m,-l*(-p*h+m*d)+d+i,0,0,1),this}scale(e,i){return Lc("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Vd.makeScale(e,i)),this}rotate(e){return Lc("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Vd.makeRotation(-e)),this}translate(e,i){return Lc("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Vd.makeTranslation(e,i)),this}makeTranslation(e,i){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,i,0,0,1),this}makeRotation(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,s,i,0,0,0,1),this}makeScale(e,i){return this.set(e,0,0,0,i,0,0,0,1),this}equals(e){const i=this.elements,s=e.elements;for(let l=0;l<9;l++)if(i[l]!==s[l])return!1;return!0}fromArray(e,i=0){for(let s=0;s<9;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){const s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Am.prototype.isMatrix3=!0;let he=Am;const Vd=new he,sx=new he().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),rx=new he().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function l1(){const r={enabled:!0,workingColorSpace:Hc,spaces:{},convert:function(l,c,h){return this.enabled===!1||c===h||!c||!h||(this.spaces[c].transfer===Ye&&(l.r=Ia(l.r),l.g=Ia(l.g),l.b=Ia(l.b)),this.spaces[c].primaries!==this.spaces[h].primaries&&(l.applyMatrix3(this.spaces[c].toXYZ),l.applyMatrix3(this.spaces[h].fromXYZ)),this.spaces[h].transfer===Ye&&(l.r=po(l.r),l.g=po(l.g),l.b=po(l.b))),l},workingToColorSpace:function(l,c){return this.convert(l,this.workingColorSpace,c)},colorSpaceToWorking:function(l,c){return this.convert(l,c,this.workingColorSpace)},getPrimaries:function(l){return this.spaces[l].primaries},getTransfer:function(l){return l===xs?Gc:this.spaces[l].transfer},getToneMappingMode:function(l){return this.spaces[l].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(l,c=this.workingColorSpace){return l.fromArray(this.spaces[c].luminanceCoefficients)},define:function(l){Object.assign(this.spaces,l)},_getMatrix:function(l,c,h){return l.copy(this.spaces[h].fromXYZ).multiply(this.spaces[c].toXYZ)},_getDrawingBufferColorSpace:function(l){return this.spaces[l].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(l=this.workingColorSpace){return this.spaces[l].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],i=[.2126,.7152,.0722],s=[.3127,.329];return r.define({[Hc]:{primaries:e,whitePoint:s,transfer:Gc,toXYZ:sx,fromXYZ:rx,luminanceCoefficients:i,workingColorSpaceConfig:{unpackColorSpace:Ni},outputColorSpaceConfig:{drawingBufferColorSpace:Ni}},[Ni]:{primaries:e,whitePoint:s,transfer:Ye,toXYZ:sx,fromXYZ:rx,luminanceCoefficients:i,outputColorSpaceConfig:{drawingBufferColorSpace:Ni}}}),r}const we=l1();function Ia(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function po(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}let Zr;class u1{static getDataURL(e,i="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let s;if(e instanceof HTMLCanvasElement)s=e;else{Zr===void 0&&(Zr=kc("canvas")),Zr.width=e.width,Zr.height=e.height;const l=Zr.getContext("2d");e instanceof ImageData?l.putImageData(e,0,0):l.drawImage(e,0,0,e.width,e.height),s=Zr}return s.toDataURL(i)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const i=kc("canvas");i.width=e.width,i.height=e.height;const s=i.getContext("2d");s.drawImage(e,0,0,e.width,e.height);const l=s.getImageData(0,0,e.width,e.height),c=l.data;for(let h=0;h<c.length;h++)c[h]=Ia(c[h]/255)*255;return s.putImageData(l,0,0),i}else if(e.data){const i=e.data.slice(0);for(let s=0;s<i.length;s++)i instanceof Uint8Array||i instanceof Uint8ClampedArray?i[s]=Math.floor(Ia(i[s]/255)*255):i[s]=Ia(i[s]);return{data:i,width:e.width,height:e.height}}else return fe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let c1=0;class Sm{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:c1++}),this.uuid=Ll(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const i=this.data;return typeof HTMLVideoElement<"u"&&i instanceof HTMLVideoElement?e.set(i.videoWidth,i.videoHeight,0):typeof VideoFrame<"u"&&i instanceof VideoFrame?e.set(i.displayWidth,i.displayHeight,0):i!==null?e.set(i.width||0,i.height||0,i.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const s={uuid:this.uuid,url:""},l=this.data;if(l!==null){let c;if(Array.isArray(l)){c=[];for(let h=0,d=l.length;h<d;h++)l[h].isDataTexture?c.push(kd(l[h].image)):c.push(kd(l[h]))}else c=kd(l);s.url=c}return i||(e.images[this.uuid]=s),s}}function kd(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?u1.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(fe("Texture: Unable to serialize Texture."),{})}let f1=0;const Xd=new ft;class Kn extends ar{constructor(e=Kn.DEFAULT_IMAGE,i=Kn.DEFAULT_MAPPING,s=La,l=La,c=ii,h=ys,d=oa,m=Di,p=Kn.DEFAULT_ANISOTROPY,S=xs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:f1++}),this.uuid=Ll(),this.name="",this.source=new Sm(e),this.mipmaps=[],this.mapping=i,this.channel=0,this.wrapS=s,this.wrapT=l,this.magFilter=c,this.minFilter=h,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=m,this.offset=new Pe(0,0),this.repeat=new Pe(1,1),this.center=new Pe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new he,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=S,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Xd).x}get height(){return this.source.getSize(Xd).y}get depth(){return this.source.getSize(Xd).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const i in e){const s=e[i];if(s===void 0){fe(`Texture.setValues(): parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){fe(`Texture.setValues(): property '${i}' does not exist.`);continue}l&&s&&l.isVector2&&s.isVector2||l&&s&&l.isVector3&&s.isVector3||l&&s&&l.isMatrix3&&s.isMatrix3?l.copy(s):this[i]=s}}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const s={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(s.userData=this.userData),i||(e.textures[this.uuid]=s),s}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==zS)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ep:e.x=e.x-Math.floor(e.x);break;case La:e.x=e.x<0?0:1;break;case Tp:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ep:e.y=e.y-Math.floor(e.y);break;case La:e.y=e.y<0?0:1;break;case Tp:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Kn.DEFAULT_IMAGE=null;Kn.DEFAULT_MAPPING=zS;Kn.DEFAULT_ANISOTROPY=1;const Rm=class Rm{constructor(e=0,i=0,s=0,l=1){this.x=e,this.y=i,this.z=s,this.w=l}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,i,s,l){return this.x=e,this.y=i,this.z=s,this.w=l,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;case 3:this.w=i;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this.w=e.w+i.w,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this.w+=e.w*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this.w=e.w-i.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const i=this.x,s=this.y,l=this.z,c=this.w,h=e.elements;return this.x=h[0]*i+h[4]*s+h[8]*l+h[12]*c,this.y=h[1]*i+h[5]*s+h[9]*l+h[13]*c,this.z=h[2]*i+h[6]*s+h[10]*l+h[14]*c,this.w=h[3]*i+h[7]*s+h[11]*l+h[15]*c,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const i=Math.sqrt(1-e.w*e.w);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let i,s,l,c;const m=e.elements,p=m[0],S=m[4],g=m[8],v=m[1],M=m[5],b=m[9],N=m[2],x=m[6],y=m[10];if(Math.abs(S-v)<.01&&Math.abs(g-N)<.01&&Math.abs(b-x)<.01){if(Math.abs(S+v)<.1&&Math.abs(g+N)<.1&&Math.abs(b+x)<.1&&Math.abs(p+M+y-3)<.1)return this.set(1,0,0,0),this;i=Math.PI;const P=(p+1)/2,L=(M+1)/2,z=(y+1)/2,I=(S+v)/4,E=(g+N)/4,D=(b+x)/4;return P>L&&P>z?P<.01?(s=0,l=.707106781,c=.707106781):(s=Math.sqrt(P),l=I/s,c=E/s):L>z?L<.01?(s=.707106781,l=0,c=.707106781):(l=Math.sqrt(L),s=I/l,c=D/l):z<.01?(s=.707106781,l=.707106781,c=0):(c=Math.sqrt(z),s=E/c,l=D/c),this.set(s,l,c,i),this}let w=Math.sqrt((x-b)*(x-b)+(g-N)*(g-N)+(v-S)*(v-S));return Math.abs(w)<.001&&(w=1),this.x=(x-b)/w,this.y=(g-N)/w,this.z=(v-S)/w,this.w=Math.acos((p+M+y-1)/2),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this.w=i[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,i){return this.x=De(this.x,e.x,i.x),this.y=De(this.y,e.y,i.y),this.z=De(this.z,e.z,i.z),this.w=De(this.w,e.w,i.w),this}clampScalar(e,i){return this.x=De(this.x,e,i),this.y=De(this.y,e,i),this.z=De(this.z,e,i),this.w=De(this.w,e,i),this}clampLength(e,i){const s=this.length();return this.divideScalar(s||1).multiplyScalar(De(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this.w+=(e.w-this.w)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this.w=e.w+(i.w-e.w)*s,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this.w=e[i+3],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e[i+3]=this.w,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this.w=e.getW(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Rm.prototype.isVector4=!0;let hn=Rm;class h1 extends ar{constructor(e=1,i=1,s={}){super(),s=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ii,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},s),this.isRenderTarget=!0,this.width=e,this.height=i,this.depth=s.depth,this.scissor=new hn(0,0,e,i),this.scissorTest=!1,this.viewport=new hn(0,0,e,i),this.textures=[];const l=s.count;for(let c=0;c<l;c++)this.textures[c]=new Kn({width:e,height:i,depth:s.depth}),this.textures[c].isRenderTargetTexture=!0,this.textures[c].renderTarget=this;this._setTextureOptions(s),this.depthBuffer=s.depthBuffer,this.stencilBuffer=s.stencilBuffer,this.resolveColorBuffer=s.resolveColorBuffer,this.resolveDepthBuffer=s.resolveDepthBuffer,this.resolveStencilBuffer=s.resolveStencilBuffer,this.storeMultisampledColorBuffer=s.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=s.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=s.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=s.depthTexture,this.samples=s.samples,this.multiview=s.multiview,this.useArrayDepthTexture=s.useArrayDepthTexture}_setTextureOptions(e={}){const i={minFilter:ii,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(i.mapping=e.mapping),e.wrapS!==void 0&&(i.wrapS=e.wrapS),e.wrapT!==void 0&&(i.wrapT=e.wrapT),e.wrapR!==void 0&&(i.wrapR=e.wrapR),e.magFilter!==void 0&&(i.magFilter=e.magFilter),e.minFilter!==void 0&&(i.minFilter=e.minFilter),e.format!==void 0&&(i.format=e.format),e.type!==void 0&&(i.type=e.type),e.anisotropy!==void 0&&(i.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(i.colorSpace=e.colorSpace),e.flipY!==void 0&&(i.flipY=e.flipY),e.generateMipmaps!==void 0&&(i.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(i.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(i.internalFormat=e.internalFormat);for(let s=0;s<this.textures.length;s++)this.textures[s].setValues(i)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,i,s=1){if(this.width!==e||this.height!==i||this.depth!==s){this.width=e,this.height=i,this.depth=s;for(let l=0,c=this.textures.length;l<c;l++)this.textures[l].image.width=e,this.textures[l].image.height=i,this.textures[l].image.depth=s,this.textures[l].isData3DTexture!==!0&&(this.textures[l].isArrayTexture=this.textures[l].image.depth>1);this.dispose()}this.viewport.set(0,0,e,i),this.scissor.set(0,0,e,i)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let i=0,s=e.textures.length;i<s;i++){this.textures[i]=e.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;const l=Object.assign({},e.textures[i].image);this.textures[i].source=new Sm(l)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const i=e.depthTexture.clone();i.renderTarget=null,this.depthTexture=i}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class la extends h1{constructor(e=1,i=1,s={}){super(e,i,s),this.isWebGLRenderTarget=!0}}class KS extends Kn{constructor(e=null,i=1,s=1,l=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:i,height:s,depth:l},this.magFilter=Hn,this.minFilter=Hn,this.wrapR=La,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class d1 extends Kn{constructor(e=null,i=1,s=1,l=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:i,height:s,depth:l},this.magFilter=Hn,this.minFilter=Hn,this.wrapR=La,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Wc=class Wc{constructor(e,i,s,l,c,h,d,m,p,S,g,v,M,b,N,x){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,i,s,l,c,h,d,m,p,S,g,v,M,b,N,x)}set(e,i,s,l,c,h,d,m,p,S,g,v,M,b,N,x){const y=this.elements;return y[0]=e,y[4]=i,y[8]=s,y[12]=l,y[1]=c,y[5]=h,y[9]=d,y[13]=m,y[2]=p,y[6]=S,y[10]=g,y[14]=v,y[3]=M,y[7]=b,y[11]=N,y[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Wc().fromArray(this.elements)}copy(e){const i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],i[9]=s[9],i[10]=s[10],i[11]=s[11],i[12]=s[12],i[13]=s[13],i[14]=s[14],i[15]=s[15],this}copyPosition(e){const i=this.elements,s=e.elements;return i[12]=s[12],i[13]=s[13],i[14]=s[14],this}setFromMatrix3(e){const i=e.elements;return this.set(i[0],i[3],i[6],0,i[1],i[4],i[7],0,i[2],i[5],i[8],0,0,0,0,1),this}extractBasis(e,i,s){return this.determinantAffine()===0?(e.set(1,0,0),i.set(0,1,0),s.set(0,0,1),this):(e.setFromMatrixColumn(this,0),i.setFromMatrixColumn(this,1),s.setFromMatrixColumn(this,2),this)}makeBasis(e,i,s){return this.set(e.x,i.x,s.x,0,e.y,i.y,s.y,0,e.z,i.z,s.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const i=this.elements,s=e.elements,l=1/Qr.setFromMatrixColumn(e,0).length(),c=1/Qr.setFromMatrixColumn(e,1).length(),h=1/Qr.setFromMatrixColumn(e,2).length();return i[0]=s[0]*l,i[1]=s[1]*l,i[2]=s[2]*l,i[3]=0,i[4]=s[4]*c,i[5]=s[5]*c,i[6]=s[6]*c,i[7]=0,i[8]=s[8]*h,i[9]=s[9]*h,i[10]=s[10]*h,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromEuler(e){const i=this.elements,s=e.x,l=e.y,c=e.z,h=Math.cos(s),d=Math.sin(s),m=Math.cos(l),p=Math.sin(l),S=Math.cos(c),g=Math.sin(c);if(e.order==="XYZ"){const v=h*S,M=h*g,b=d*S,N=d*g;i[0]=m*S,i[4]=-m*g,i[8]=p,i[1]=M+b*p,i[5]=v-N*p,i[9]=-d*m,i[2]=N-v*p,i[6]=b+M*p,i[10]=h*m}else if(e.order==="YXZ"){const v=m*S,M=m*g,b=p*S,N=p*g;i[0]=v+N*d,i[4]=b*d-M,i[8]=h*p,i[1]=h*g,i[5]=h*S,i[9]=-d,i[2]=M*d-b,i[6]=N+v*d,i[10]=h*m}else if(e.order==="ZXY"){const v=m*S,M=m*g,b=p*S,N=p*g;i[0]=v-N*d,i[4]=-h*g,i[8]=b+M*d,i[1]=M+b*d,i[5]=h*S,i[9]=N-v*d,i[2]=-h*p,i[6]=d,i[10]=h*m}else if(e.order==="ZYX"){const v=h*S,M=h*g,b=d*S,N=d*g;i[0]=m*S,i[4]=b*p-M,i[8]=v*p+N,i[1]=m*g,i[5]=N*p+v,i[9]=M*p-b,i[2]=-p,i[6]=d*m,i[10]=h*m}else if(e.order==="YZX"){const v=h*m,M=h*p,b=d*m,N=d*p;i[0]=m*S,i[4]=N-v*g,i[8]=b*g+M,i[1]=g,i[5]=h*S,i[9]=-d*S,i[2]=-p*S,i[6]=M*g+b,i[10]=v-N*g}else if(e.order==="XZY"){const v=h*m,M=h*p,b=d*m,N=d*p;i[0]=m*S,i[4]=-g,i[8]=p*S,i[1]=v*g+N,i[5]=h*S,i[9]=M*g-b,i[2]=b*g-M,i[6]=d*S,i[10]=N*g+v}return i[3]=0,i[7]=0,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromQuaternion(e){return this.compose(p1,e,m1)}lookAt(e,i,s){const l=this.elements;return pi.subVectors(e,i),pi.lengthSq()===0&&(pi.z=1),pi.normalize(),ds.crossVectors(s,pi),ds.lengthSq()===0&&(Math.abs(s.z)===1?pi.x+=1e-4:pi.z+=1e-4,pi.normalize(),ds.crossVectors(s,pi)),ds.normalize(),rc.crossVectors(pi,ds),l[0]=ds.x,l[4]=rc.x,l[8]=pi.x,l[1]=ds.y,l[5]=rc.y,l[9]=pi.y,l[2]=ds.z,l[6]=rc.z,l[10]=pi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const s=e.elements,l=i.elements,c=this.elements,h=s[0],d=s[4],m=s[8],p=s[12],S=s[1],g=s[5],v=s[9],M=s[13],b=s[2],N=s[6],x=s[10],y=s[14],w=s[3],P=s[7],L=s[11],z=s[15],I=l[0],E=l[4],D=l[8],J=l[12],F=l[1],X=l[5],$=l[9],lt=l[13],G=l[2],et=l[6],Y=l[10],q=l[14],ct=l[3],at=l[7],ht=l[11],yt=l[15];return c[0]=h*I+d*F+m*G+p*ct,c[4]=h*E+d*X+m*et+p*at,c[8]=h*D+d*$+m*Y+p*ht,c[12]=h*J+d*lt+m*q+p*yt,c[1]=S*I+g*F+v*G+M*ct,c[5]=S*E+g*X+v*et+M*at,c[9]=S*D+g*$+v*Y+M*ht,c[13]=S*J+g*lt+v*q+M*yt,c[2]=b*I+N*F+x*G+y*ct,c[6]=b*E+N*X+x*et+y*at,c[10]=b*D+N*$+x*Y+y*ht,c[14]=b*J+N*lt+x*q+y*yt,c[3]=w*I+P*F+L*G+z*ct,c[7]=w*E+P*X+L*et+z*at,c[11]=w*D+P*$+L*Y+z*ht,c[15]=w*J+P*lt+L*q+z*yt,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[4]*=e,i[8]*=e,i[12]*=e,i[1]*=e,i[5]*=e,i[9]*=e,i[13]*=e,i[2]*=e,i[6]*=e,i[10]*=e,i[14]*=e,i[3]*=e,i[7]*=e,i[11]*=e,i[15]*=e,this}determinant(){const e=this.elements,i=e[0],s=e[4],l=e[8],c=e[12],h=e[1],d=e[5],m=e[9],p=e[13],S=e[2],g=e[6],v=e[10],M=e[14],b=e[3],N=e[7],x=e[11],y=e[15],w=m*M-p*v,P=d*M-p*g,L=d*v-m*g,z=h*M-p*S,I=h*v-m*S,E=h*g-d*S;return i*(N*w-x*P+y*L)-s*(b*w-x*z+y*I)+l*(b*P-N*z+y*E)-c*(b*L-N*I+x*E)}determinantAffine(){const e=this.elements,i=e[0],s=e[4],l=e[8],c=e[1],h=e[5],d=e[9],m=e[2],p=e[6],S=e[10];return i*(h*S-d*p)-s*(c*S-d*m)+l*(c*p-h*m)}transpose(){const e=this.elements;let i;return i=e[1],e[1]=e[4],e[4]=i,i=e[2],e[2]=e[8],e[8]=i,i=e[6],e[6]=e[9],e[9]=i,i=e[3],e[3]=e[12],e[12]=i,i=e[7],e[7]=e[13],e[13]=i,i=e[11],e[11]=e[14],e[14]=i,this}setPosition(e,i,s){const l=this.elements;return e.isVector3?(l[12]=e.x,l[13]=e.y,l[14]=e.z):(l[12]=e,l[13]=i,l[14]=s),this}invert(){const e=this.elements,i=e[0],s=e[1],l=e[2],c=e[3],h=e[4],d=e[5],m=e[6],p=e[7],S=e[8],g=e[9],v=e[10],M=e[11],b=e[12],N=e[13],x=e[14],y=e[15],w=i*d-s*h,P=i*m-l*h,L=i*p-c*h,z=s*m-l*d,I=s*p-c*d,E=l*p-c*m,D=S*N-g*b,J=S*x-v*b,F=S*y-M*b,X=g*x-v*N,$=g*y-M*N,lt=v*y-M*x,G=w*lt-P*$+L*X+z*F-I*J+E*D;if(G===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const et=1/G;return e[0]=(d*lt-m*$+p*X)*et,e[1]=(l*$-s*lt-c*X)*et,e[2]=(N*E-x*I+y*z)*et,e[3]=(v*I-g*E-M*z)*et,e[4]=(m*F-h*lt-p*J)*et,e[5]=(i*lt-l*F+c*J)*et,e[6]=(x*L-b*E-y*P)*et,e[7]=(S*E-v*L+M*P)*et,e[8]=(h*$-d*F+p*D)*et,e[9]=(s*F-i*$-c*D)*et,e[10]=(b*I-N*L+y*w)*et,e[11]=(g*L-S*I-M*w)*et,e[12]=(d*J-h*X-m*D)*et,e[13]=(i*X-s*J+l*D)*et,e[14]=(N*P-b*z-x*w)*et,e[15]=(S*z-g*P+v*w)*et,this}scale(e){const i=this.elements,s=e.x,l=e.y,c=e.z;return i[0]*=s,i[4]*=l,i[8]*=c,i[1]*=s,i[5]*=l,i[9]*=c,i[2]*=s,i[6]*=l,i[10]*=c,i[3]*=s,i[7]*=l,i[11]*=c,this}getMaxScaleOnAxis(){const e=this.elements,i=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],s=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],l=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(i,s,l))}makeTranslation(e,i,s){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,i,0,0,1,s,0,0,0,1),this}makeRotationX(e){const i=Math.cos(e),s=Math.sin(e);return this.set(1,0,0,0,0,i,-s,0,0,s,i,0,0,0,0,1),this}makeRotationY(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,0,s,0,0,1,0,0,-s,0,i,0,0,0,0,1),this}makeRotationZ(e){const i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,0,s,i,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,i){const s=Math.cos(i),l=Math.sin(i),c=1-s,h=e.x,d=e.y,m=e.z,p=c*h,S=c*d;return this.set(p*h+s,p*d-l*m,p*m+l*d,0,p*d+l*m,S*d+s,S*m-l*h,0,p*m-l*d,S*m+l*h,c*m*m+s,0,0,0,0,1),this}makeScale(e,i,s){return this.set(e,0,0,0,0,i,0,0,0,0,s,0,0,0,0,1),this}makeShear(e,i,s,l,c,h){return this.set(1,s,c,0,e,1,h,0,i,l,1,0,0,0,0,1),this}compose(e,i,s){const l=this.elements,c=i._x,h=i._y,d=i._z,m=i._w,p=c+c,S=h+h,g=d+d,v=c*p,M=c*S,b=c*g,N=h*S,x=h*g,y=d*g,w=m*p,P=m*S,L=m*g,z=s.x,I=s.y,E=s.z;return l[0]=(1-(N+y))*z,l[1]=(M+L)*z,l[2]=(b-P)*z,l[3]=0,l[4]=(M-L)*I,l[5]=(1-(v+y))*I,l[6]=(x+w)*I,l[7]=0,l[8]=(b+P)*E,l[9]=(x-w)*E,l[10]=(1-(v+N))*E,l[11]=0,l[12]=e.x,l[13]=e.y,l[14]=e.z,l[15]=1,this}decompose(e,i,s){const l=this.elements;e.x=l[12],e.y=l[13],e.z=l[14];const c=this.determinantAffine();if(c===0)return s.set(1,1,1),i.identity(),this;let h=Qr.set(l[0],l[1],l[2]).length();const d=Qr.set(l[4],l[5],l[6]).length(),m=Qr.set(l[8],l[9],l[10]).length();c<0&&(h=-h),Hi.copy(this);const p=1/h,S=1/d,g=1/m;return Hi.elements[0]*=p,Hi.elements[1]*=p,Hi.elements[2]*=p,Hi.elements[4]*=S,Hi.elements[5]*=S,Hi.elements[6]*=S,Hi.elements[8]*=g,Hi.elements[9]*=g,Hi.elements[10]*=g,i.setFromRotationMatrix(Hi),s.x=h,s.y=d,s.z=m,this}makePerspective(e,i,s,l,c,h,d=Xi,m=!1){const p=this.elements,S=2*c/(i-e),g=2*c/(s-l),v=(i+e)/(i-e),M=(s+l)/(s-l);let b,N;if(m)b=c/(h-c),N=h*c/(h-c);else if(d===Xi)b=-(h+c)/(h-c),N=-2*h*c/(h-c);else if(d===Vc)b=-h/(h-c),N=-h*c/(h-c);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+d);return p[0]=S,p[4]=0,p[8]=v,p[12]=0,p[1]=0,p[5]=g,p[9]=M,p[13]=0,p[2]=0,p[6]=0,p[10]=b,p[14]=N,p[3]=0,p[7]=0,p[11]=-1,p[15]=0,this}makeOrthographic(e,i,s,l,c,h,d=Xi,m=!1){const p=this.elements,S=2/(i-e),g=2/(s-l),v=-(i+e)/(i-e),M=-(s+l)/(s-l);let b,N;if(m)b=1/(h-c),N=h/(h-c);else if(d===Xi)b=-2/(h-c),N=-(h+c)/(h-c);else if(d===Vc)b=-1/(h-c),N=-c/(h-c);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+d);return p[0]=S,p[4]=0,p[8]=0,p[12]=v,p[1]=0,p[5]=g,p[9]=0,p[13]=M,p[2]=0,p[6]=0,p[10]=b,p[14]=N,p[3]=0,p[7]=0,p[11]=0,p[15]=1,this}equals(e){const i=this.elements,s=e.elements;for(let l=0;l<16;l++)if(i[l]!==s[l])return!1;return!0}fromArray(e,i=0){for(let s=0;s<16;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){const s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e[i+9]=s[9],e[i+10]=s[10],e[i+11]=s[11],e[i+12]=s[12],e[i+13]=s[13],e[i+14]=s[14],e[i+15]=s[15],e}};Wc.prototype.isMatrix4=!0;let vn=Wc;const Qr=new ft,Hi=new vn,p1=new ft(0,0,0),m1=new ft(1,1,1),ds=new ft,rc=new ft,pi=new ft,ox=new vn,lx=new yo;class ir{constructor(e=0,i=0,s=0,l=ir.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=i,this._z=s,this._order=l}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,i,s,l=this._order){return this._x=e,this._y=i,this._z=s,this._order=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,i=this._order,s=!0){const l=e.elements,c=l[0],h=l[4],d=l[8],m=l[1],p=l[5],S=l[9],g=l[2],v=l[6],M=l[10];switch(i){case"XYZ":this._y=Math.asin(De(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(-S,M),this._z=Math.atan2(-h,c)):(this._x=Math.atan2(v,p),this._z=0);break;case"YXZ":this._x=Math.asin(-De(S,-1,1)),Math.abs(S)<.9999999?(this._y=Math.atan2(d,M),this._z=Math.atan2(m,p)):(this._y=Math.atan2(-g,c),this._z=0);break;case"ZXY":this._x=Math.asin(De(v,-1,1)),Math.abs(v)<.9999999?(this._y=Math.atan2(-g,M),this._z=Math.atan2(-h,p)):(this._y=0,this._z=Math.atan2(m,c));break;case"ZYX":this._y=Math.asin(-De(g,-1,1)),Math.abs(g)<.9999999?(this._x=Math.atan2(v,M),this._z=Math.atan2(m,c)):(this._x=0,this._z=Math.atan2(-h,p));break;case"YZX":this._z=Math.asin(De(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(-S,p),this._y=Math.atan2(-g,c)):(this._x=0,this._y=Math.atan2(d,M));break;case"XZY":this._z=Math.asin(-De(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(v,p),this._y=Math.atan2(d,c)):(this._x=Math.atan2(-S,M),this._y=0);break;default:fe("Euler: .setFromRotationMatrix() encountered an unknown order: "+i)}return this._order=i,s===!0&&this._onChangeCallback(),this}setFromQuaternion(e,i,s){return ox.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ox,i,s)}setFromVector3(e,i=this._order){return this.set(e.x,e.y,e.z,i)}reorder(e){return lx.setFromEuler(this),this.setFromQuaternion(lx,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ir.DEFAULT_ORDER="XYZ";class ZS{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let g1=0;const ux=new ft,Jr=new yo,Ra=new vn,oc=new ft,xl=new ft,_1=new ft,v1=new yo,cx=new ft(1,0,0),fx=new ft(0,1,0),hx=new ft(0,0,1),dx={type:"added"},x1={type:"removed"},$r={type:"childadded",child:null},qd={type:"childremoved",child:null};class gi extends ar{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:g1++}),this.uuid=Ll(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=gi.DEFAULT_UP.clone();const e=new ft,i=new ir,s=new yo,l=new ft(1,1,1);function c(){s.setFromEuler(i,!1)}function h(){i.setFromQuaternion(s,void 0,!1)}i._onChange(c),s._onChange(h),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:i},quaternion:{configurable:!0,enumerable:!0,value:s},scale:{configurable:!0,enumerable:!0,value:l},modelViewMatrix:{value:new vn},normalMatrix:{value:new he}}),this.matrix=new vn,this.matrixWorld=new vn,this.matrixAutoUpdate=gi.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=gi.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ZS,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,i){this.quaternion.setFromAxisAngle(e,i)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,i){return Jr.setFromAxisAngle(e,i),this.quaternion.multiply(Jr),this}rotateOnWorldAxis(e,i){return Jr.setFromAxisAngle(e,i),this.quaternion.premultiply(Jr),this}rotateX(e){return this.rotateOnAxis(cx,e)}rotateY(e){return this.rotateOnAxis(fx,e)}rotateZ(e){return this.rotateOnAxis(hx,e)}translateOnAxis(e,i){return ux.copy(e).applyQuaternion(this.quaternion),this.position.add(ux.multiplyScalar(i)),this}translateX(e){return this.translateOnAxis(cx,e)}translateY(e){return this.translateOnAxis(fx,e)}translateZ(e){return this.translateOnAxis(hx,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ra.copy(this.matrixWorld).invert())}lookAt(e,i,s){e.isVector3?oc.copy(e):oc.set(e,i,s);const l=this.parent;this.updateWorldMatrix(!0,!1),xl.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ra.lookAt(xl,oc,this.up):Ra.lookAt(oc,xl,this.up),this.quaternion.setFromRotationMatrix(Ra),l&&(Ra.extractRotation(l.matrixWorld),Jr.setFromRotationMatrix(Ra),this.quaternion.premultiply(Jr.invert()))}add(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.add(arguments[i]);return this}return e===this?(Fe("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(dx),$r.child=e,this.dispatchEvent($r),$r.child=null):Fe("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let s=0;s<arguments.length;s++)this.remove(arguments[s]);return this}const i=this.children.indexOf(e);return i!==-1&&(e.parent=null,this.children.splice(i,1),e.dispatchEvent(x1),qd.child=e,this.dispatchEvent(qd),qd.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ra.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ra.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ra),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(dx),$r.child=e,this.dispatchEvent($r),$r.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,i){if(this[e]===i)return this;for(let s=0,l=this.children.length;s<l;s++){const h=this.children[s].getObjectByProperty(e,i);if(h!==void 0)return h}}getObjectsByProperty(e,i,s=[]){this[e]===i&&s.push(this);const l=this.children;for(let c=0,h=l.length;c<h;c++)l[c].getObjectsByProperty(e,i,s);return s}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xl,e,_1),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xl,v1,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const i=this.matrixWorld.elements;return e.set(i[8],i[9],i[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].traverseVisible(e)}traverseAncestors(e){const i=this.parent;i!==null&&(e(i),i.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const i=e.x,s=e.y,l=e.z,c=this.matrix.elements;c[12]+=i-c[0]*i-c[4]*s-c[8]*l,c[13]+=s-c[1]*i-c[5]*s-c[9]*l,c[14]+=l-c[2]*i-c[6]*s-c[10]*l}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const i=this.children;for(let s=0,l=i.length;s<l;s++)i[s].updateMatrixWorld(e)}updateWorldMatrix(e,i,s=!1){const l=this.parent;if(e===!0&&l!==null&&l.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||s)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,s=!0),i===!0){const c=this.children;for(let h=0,d=c.length;h<d;h++)c[h].updateWorldMatrix(!1,!0,s)}}toJSON(e){const i=e===void 0||typeof e=="string",s={};i&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},s.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const l={};l.uuid=this.uuid,l.type=this.type,l.name=this.name,l.castShadow=this.castShadow,l.receiveShadow=this.receiveShadow,l.visible=this.visible,l.frustumCulled=this.frustumCulled,l.renderOrder=this.renderOrder,l.static=this.static,l.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(l.userData=this.userData),l.layers=this.layers.mask,l.matrix=this.matrix.toArray(),l.up=this.up.toArray(),this.pivot!==null&&(l.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(l.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(l.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(l.type="InstancedMesh",l.count=this.count,l.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(l.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(l.type="BatchedMesh",l.perObjectFrustumCulled=this.perObjectFrustumCulled,l.sortObjects=this.sortObjects,l.drawRanges=this._drawRanges,l.reservedRanges=this._reservedRanges,l.geometryInfo=this._geometryInfo.map(d=>({...d,boundingBox:d.boundingBox?d.boundingBox.toJSON():void 0,boundingSphere:d.boundingSphere?d.boundingSphere.toJSON():void 0})),l.instanceInfo=this._instanceInfo.map(d=>({...d})),l.availableInstanceIds=this._availableInstanceIds.slice(),l.availableGeometryIds=this._availableGeometryIds.slice(),l.nextIndexStart=this._nextIndexStart,l.nextVertexStart=this._nextVertexStart,l.geometryCount=this._geometryCount,l.maxInstanceCount=this._maxInstanceCount,l.maxVertexCount=this._maxVertexCount,l.maxIndexCount=this._maxIndexCount,l.geometryInitialized=this._geometryInitialized,l.matricesTexture=this._matricesTexture.toJSON(e),l.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(l.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(l.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(l.boundingBox=this.boundingBox.toJSON()));function c(d,m){return d[m.uuid]===void 0&&(d[m.uuid]=m.toJSON(e)),m.uuid}if(this.isScene)this.background&&(this.background.isColor?l.background=this.background.toJSON():this.background.isTexture&&(l.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(l.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){l.geometry=c(e.geometries,this.geometry);const d=this.geometry.parameters;if(d!==void 0&&d.shapes!==void 0){const m=d.shapes;if(Array.isArray(m))for(let p=0,S=m.length;p<S;p++){const g=m[p];c(e.shapes,g)}else c(e.shapes,m)}}if(this.isSkinnedMesh&&(l.bindMode=this.bindMode,l.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(c(e.skeletons,this.skeleton),l.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const d=[];for(let m=0,p=this.material.length;m<p;m++)d.push(c(e.materials,this.material[m]));l.material=d}else l.material=c(e.materials,this.material);if(this.children.length>0){l.children=[];for(let d=0;d<this.children.length;d++)l.children.push(this.children[d].toJSON(e).object)}if(this.animations.length>0){l.animations=[];for(let d=0;d<this.animations.length;d++){const m=this.animations[d];l.animations.push(c(e.animations,m))}}if(i){const d=h(e.geometries),m=h(e.materials),p=h(e.textures),S=h(e.images),g=h(e.shapes),v=h(e.skeletons),M=h(e.animations),b=h(e.nodes);d.length>0&&(s.geometries=d),m.length>0&&(s.materials=m),p.length>0&&(s.textures=p),S.length>0&&(s.images=S),g.length>0&&(s.shapes=g),v.length>0&&(s.skeletons=v),M.length>0&&(s.animations=M),b.length>0&&(s.nodes=b)}return s.object=l,s;function h(d){const m=[];for(const p in d){const S=d[p];delete S.metadata,m.push(S)}return m}}clone(e){return new this.constructor().copy(this,e)}copy(e,i=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),i===!0)for(let s=0;s<e.children.length;s++){const l=e.children[s];this.add(l.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}gi.DEFAULT_UP=new ft(0,1,0);gi.DEFAULT_MATRIX_AUTO_UPDATE=!0;gi.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class lc extends gi{constructor(){super(),this.isGroup=!0,this.type="Group"}}const S1={type:"move"};class Wd{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new lc,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new lc,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new ft,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new ft),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new lc,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new ft,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new ft,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const i=this._hand;if(i)for(const s of e.hand.values())this._getHandJoint(i,s)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,i,s){let l=null,c=null,h=null;const d=this._targetRay,m=this._grip,p=this._hand;if(e&&i.session.visibilityState!=="visible-blurred"){if(p&&e.hand){h=!0;for(const N of e.hand.values()){const x=i.getJointPose(N,s),y=this._getHandJoint(p,N);x!==null&&(y.matrix.fromArray(x.transform.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale),y.matrixWorldNeedsUpdate=!0,y.jointRadius=x.radius),y.visible=x!==null}const S=p.joints["index-finger-tip"],g=p.joints["thumb-tip"],v=S.position.distanceTo(g.position),M=.02,b=.005;p.inputState.pinching&&v>M+b?(p.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!p.inputState.pinching&&v<=M-b&&(p.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else m!==null&&e.gripSpace&&(c=i.getPose(e.gripSpace,s),c!==null&&(m.matrix.fromArray(c.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,c.linearVelocity?(m.hasLinearVelocity=!0,m.linearVelocity.copy(c.linearVelocity)):m.hasLinearVelocity=!1,c.angularVelocity?(m.hasAngularVelocity=!0,m.angularVelocity.copy(c.angularVelocity)):m.hasAngularVelocity=!1,m.eventsEnabled&&m.dispatchEvent({type:"gripUpdated",data:e,target:this})));d!==null&&(l=i.getPose(e.targetRaySpace,s),l===null&&c!==null&&(l=c),l!==null&&(d.matrix.fromArray(l.transform.matrix),d.matrix.decompose(d.position,d.quaternion,d.scale),d.matrixWorldNeedsUpdate=!0,l.linearVelocity?(d.hasLinearVelocity=!0,d.linearVelocity.copy(l.linearVelocity)):d.hasLinearVelocity=!1,l.angularVelocity?(d.hasAngularVelocity=!0,d.angularVelocity.copy(l.angularVelocity)):d.hasAngularVelocity=!1,this.dispatchEvent(S1)))}return d!==null&&(d.visible=l!==null),m!==null&&(m.visible=c!==null),p!==null&&(p.visible=h!==null),this}_getHandJoint(e,i){if(e.joints[i.jointName]===void 0){const s=new lc;s.matrixAutoUpdate=!1,s.visible=!1,e.joints[i.jointName]=s,e.add(s)}return e.joints[i.jointName]}}const QS={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ps={h:0,s:0,l:0},uc={h:0,s:0,l:0};function Yd(r,e,i){return i<0&&(i+=1),i>1&&(i-=1),i<1/6?r+(e-r)*6*i:i<1/2?e:i<2/3?r+(e-r)*6*(2/3-i):r}class Ve{constructor(e,i,s){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,i,s)}set(e,i,s){if(i===void 0&&s===void 0){const l=e;l&&l.isColor?this.copy(l):typeof l=="number"?this.setHex(l):typeof l=="string"&&this.setStyle(l)}else this.setRGB(e,i,s);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,i=Ni){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,we.colorSpaceToWorking(this,i),this}setRGB(e,i,s,l=we.workingColorSpace){return this.r=e,this.g=i,this.b=s,we.colorSpaceToWorking(this,l),this}setHSL(e,i,s,l=we.workingColorSpace){if(e=a1(e,1),i=De(i,0,1),s=De(s,0,1),i===0)this.r=this.g=this.b=s;else{const c=s<=.5?s*(1+i):s+i-s*i,h=2*s-c;this.r=Yd(h,c,e+1/3),this.g=Yd(h,c,e),this.b=Yd(h,c,e-1/3)}return we.colorSpaceToWorking(this,l),this}setStyle(e,i=Ni){function s(c){c!==void 0&&parseFloat(c)<1&&fe("Color: Alpha component of "+e+" will be ignored.")}let l;if(l=/^(\w+)\(([^\)]*)\)/.exec(e)){let c;const h=l[1],d=l[2];switch(h){case"rgb":case"rgba":if(c=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return s(c[4]),this.setRGB(Math.min(255,parseInt(c[1],10))/255,Math.min(255,parseInt(c[2],10))/255,Math.min(255,parseInt(c[3],10))/255,i);if(c=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return s(c[4]),this.setRGB(Math.min(100,parseFloat(c[1]))/100,Math.min(100,parseFloat(c[2]))/100,Math.min(100,parseFloat(c[3]))/100,i);break;case"hsl":case"hsla":if(c=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return s(c[4]),this.setHSL(parseFloat(c[1])/360,parseFloat(c[2])/100,parseFloat(c[3])/100,i);break;default:fe("Color: Unknown color model "+e)}}else if(l=/^\#([A-Fa-f\d]+)$/.exec(e)){const c=l[1],h=c.length;if(h===3)return this.setRGB(parseInt(c.charAt(0),16)/15,parseInt(c.charAt(1),16)/15,parseInt(c.charAt(2),16)/15,i);if(h===6)return this.setHex(parseInt(c,16),i);fe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,i);return this}setColorName(e,i=Ni){const s=QS[e.toLowerCase()];return s!==void 0?this.setHex(s,i):fe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ia(e.r),this.g=Ia(e.g),this.b=Ia(e.b),this}copyLinearToSRGB(e){return this.r=po(e.r),this.g=po(e.g),this.b=po(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ni){return we.workingToColorSpace(kn.copy(this),e),Math.round(De(kn.r*255,0,255))*65536+Math.round(De(kn.g*255,0,255))*256+Math.round(De(kn.b*255,0,255))}getHexString(e=Ni){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,i=we.workingColorSpace){we.workingToColorSpace(kn.copy(this),i);const s=kn.r,l=kn.g,c=kn.b,h=Math.max(s,l,c),d=Math.min(s,l,c);let m,p;const S=(d+h)/2;if(d===h)m=0,p=0;else{const g=h-d;switch(p=S<=.5?g/(h+d):g/(2-h-d),h){case s:m=(l-c)/g+(l<c?6:0);break;case l:m=(c-s)/g+2;break;case c:m=(s-l)/g+4;break}m/=6}return e.h=m,e.s=p,e.l=S,e}getRGB(e,i=we.workingColorSpace){return we.workingToColorSpace(kn.copy(this),i),e.r=kn.r,e.g=kn.g,e.b=kn.b,e}getStyle(e=Ni){we.workingToColorSpace(kn.copy(this),e);const i=kn.r,s=kn.g,l=kn.b;return e!==Ni?`color(${e} ${i.toFixed(3)} ${s.toFixed(3)} ${l.toFixed(3)})`:`rgb(${Math.round(i*255)},${Math.round(s*255)},${Math.round(l*255)})`}offsetHSL(e,i,s){return this.getHSL(ps),this.setHSL(ps.h+e,ps.s+i,ps.l+s)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,i){return this.r=e.r+i.r,this.g=e.g+i.g,this.b=e.b+i.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,i){return this.r+=(e.r-this.r)*i,this.g+=(e.g-this.g)*i,this.b+=(e.b-this.b)*i,this}lerpColors(e,i,s){return this.r=e.r+(i.r-e.r)*s,this.g=e.g+(i.g-e.g)*s,this.b=e.b+(i.b-e.b)*s,this}lerpHSL(e,i){this.getHSL(ps),e.getHSL(uc);const s=Hd(ps.h,uc.h,i),l=Hd(ps.s,uc.s,i),c=Hd(ps.l,uc.l,i);return this.setHSL(s,l,c),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const i=this.r,s=this.g,l=this.b,c=e.elements;return this.r=c[0]*i+c[3]*s+c[6]*l,this.g=c[1]*i+c[4]*s+c[7]*l,this.b=c[2]*i+c[5]*s+c[8]*l,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,i=0){return this.r=e[i],this.g=e[i+1],this.b=e[i+2],this}toArray(e=[],i=0){return e[i]=this.r,e[i+1]=this.g,e[i+2]=this.b,e}fromBufferAttribute(e,i){return this.r=e.getX(i),this.g=e.getY(i),this.b=e.getZ(i),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const kn=new Ve;Ve.NAMES=QS;class y1 extends gi{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ir,this.environmentIntensity=1,this.environmentRotation=new ir,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,i){return super.copy(e,i),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const i=super.toJSON(e);return this.fog!==null&&(i.object.fog=this.fog.toJSON()),i.object.backgroundBlurriness=this.backgroundBlurriness,i.object.backgroundIntensity=this.backgroundIntensity,i.object.backgroundRotation=this.backgroundRotation.toArray(),i.object.environmentIntensity=this.environmentIntensity,i.object.environmentRotation=this.environmentRotation.toArray(),i}}const Gi=new ft,Ca=new ft,jd=new ft,Na=new ft,to=new ft,eo=new ft,px=new ft,Kd=new ft,Zd=new ft,Qd=new ft,Jd=new hn,$d=new hn,tp=new hn;class ki{constructor(e=new ft,i=new ft,s=new ft){this.a=e,this.b=i,this.c=s}static getNormal(e,i,s,l){l.subVectors(s,i),Gi.subVectors(e,i),l.cross(Gi);const c=l.lengthSq();return c>0?l.multiplyScalar(1/Math.sqrt(c)):l.set(0,0,0)}static getBarycoord(e,i,s,l,c){Gi.subVectors(l,i),Ca.subVectors(s,i),jd.subVectors(e,i);const h=Gi.dot(Gi),d=Gi.dot(Ca),m=Gi.dot(jd),p=Ca.dot(Ca),S=Ca.dot(jd),g=h*p-d*d;if(g===0)return c.set(0,0,0),null;const v=1/g,M=(p*m-d*S)*v,b=(h*S-d*m)*v;return c.set(1-M-b,b,M)}static containsPoint(e,i,s,l){return this.getBarycoord(e,i,s,l,Na)===null?!1:Na.x>=0&&Na.y>=0&&Na.x+Na.y<=1}static getInterpolation(e,i,s,l,c,h,d,m){return this.getBarycoord(e,i,s,l,Na)===null?(m.x=0,m.y=0,"z"in m&&(m.z=0),"w"in m&&(m.w=0),null):(m.setScalar(0),m.addScaledVector(c,Na.x),m.addScaledVector(h,Na.y),m.addScaledVector(d,Na.z),m)}static getInterpolatedAttribute(e,i,s,l,c,h){return Jd.setScalar(0),$d.setScalar(0),tp.setScalar(0),Jd.fromBufferAttribute(e,i),$d.fromBufferAttribute(e,s),tp.fromBufferAttribute(e,l),h.setScalar(0),h.addScaledVector(Jd,c.x),h.addScaledVector($d,c.y),h.addScaledVector(tp,c.z),h}static isFrontFacing(e,i,s,l){return Gi.subVectors(s,i),Ca.subVectors(e,i),Gi.cross(Ca).dot(l)<0}set(e,i,s){return this.a.copy(e),this.b.copy(i),this.c.copy(s),this}setFromPointsAndIndices(e,i,s,l){return this.a.copy(e[i]),this.b.copy(e[s]),this.c.copy(e[l]),this}setFromAttributeAndIndices(e,i,s,l){return this.a.fromBufferAttribute(e,i),this.b.fromBufferAttribute(e,s),this.c.fromBufferAttribute(e,l),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Gi.subVectors(this.c,this.b),Ca.subVectors(this.a,this.b),Gi.cross(Ca).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return ki.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,i){return ki.getBarycoord(e,this.a,this.b,this.c,i)}getInterpolation(e,i,s,l,c){return ki.getInterpolation(e,this.a,this.b,this.c,i,s,l,c)}containsPoint(e){return ki.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return ki.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,i){const s=this.a,l=this.b,c=this.c;let h,d;to.subVectors(l,s),eo.subVectors(c,s),Kd.subVectors(e,s);const m=to.dot(Kd),p=eo.dot(Kd);if(m<=0&&p<=0)return i.copy(s);Zd.subVectors(e,l);const S=to.dot(Zd),g=eo.dot(Zd);if(S>=0&&g<=S)return i.copy(l);const v=m*g-S*p;if(v<=0&&m>=0&&S<=0&&m-S>0)return h=m/(m-S),i.copy(s).addScaledVector(to,h);Qd.subVectors(e,c);const M=to.dot(Qd),b=eo.dot(Qd);if(b>=0&&M<=b)return i.copy(c);const N=M*p-m*b;if(N<=0&&p>=0&&b<=0)return d=p/(p-b),i.copy(s).addScaledVector(eo,d);const x=S*b-M*g;if(x<=0&&g-S>=0&&M-b>=0)return px.subVectors(c,l),d=(g-S)/(g-S+(M-b)),i.copy(l).addScaledVector(px,d);const y=1/(x+N+v);return h=N*y,d=v*y,i.copy(s).addScaledVector(to,h).addScaledVector(eo,d)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Ol{constructor(e=new ft(1/0,1/0,1/0),i=new ft(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=i}set(e,i){return this.min.copy(e),this.max.copy(i),this}setFromArray(e){this.makeEmpty();for(let i=0,s=e.length;i<s;i+=3)this.expandByPoint(Vi.fromArray(e,i));return this}setFromBufferAttribute(e){this.makeEmpty();for(let i=0,s=e.count;i<s;i++)this.expandByPoint(Vi.fromBufferAttribute(e,i));return this}setFromPoints(e){this.makeEmpty();for(let i=0,s=e.length;i<s;i++)this.expandByPoint(e[i]);return this}setFromCenterAndSize(e,i){const s=Vi.copy(i).multiplyScalar(.5);return this.min.copy(e).sub(s),this.max.copy(e).add(s),this}setFromObject(e,i=!1){return this.makeEmpty(),this.expandByObject(e,i)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,i=!1){e.updateWorldMatrix(!1,!1);const s=e.geometry;if(s!==void 0){const c=s.getAttribute("position");if(i===!0&&c!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let h=0,d=c.count;h<d;h++)e.isMesh===!0?e.getVertexPosition(h,Vi):Vi.fromBufferAttribute(c,h),Vi.applyMatrix4(e.matrixWorld),this.expandByPoint(Vi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),cc.copy(e.boundingBox)):(s.boundingBox===null&&s.computeBoundingBox(),cc.copy(s.boundingBox)),cc.applyMatrix4(e.matrixWorld),this.union(cc)}const l=e.children;for(let c=0,h=l.length;c<h;c++)this.expandByObject(l[c],i);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,i){return i.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Vi),Vi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let i,s;return e.normal.x>0?(i=e.normal.x*this.min.x,s=e.normal.x*this.max.x):(i=e.normal.x*this.max.x,s=e.normal.x*this.min.x),e.normal.y>0?(i+=e.normal.y*this.min.y,s+=e.normal.y*this.max.y):(i+=e.normal.y*this.max.y,s+=e.normal.y*this.min.y),e.normal.z>0?(i+=e.normal.z*this.min.z,s+=e.normal.z*this.max.z):(i+=e.normal.z*this.max.z,s+=e.normal.z*this.min.z),i<=-e.constant&&s>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Sl),fc.subVectors(this.max,Sl),no.subVectors(e.a,Sl),io.subVectors(e.b,Sl),ao.subVectors(e.c,Sl),ms.subVectors(io,no),gs.subVectors(ao,io),Ks.subVectors(no,ao);let i=[0,-ms.z,ms.y,0,-gs.z,gs.y,0,-Ks.z,Ks.y,ms.z,0,-ms.x,gs.z,0,-gs.x,Ks.z,0,-Ks.x,-ms.y,ms.x,0,-gs.y,gs.x,0,-Ks.y,Ks.x,0];return!ep(i,no,io,ao,fc)||(i=[1,0,0,0,1,0,0,0,1],!ep(i,no,io,ao,fc))?!1:(hc.crossVectors(ms,gs),i=[hc.x,hc.y,hc.z],ep(i,no,io,ao,fc))}clampPoint(e,i){return i.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Vi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Vi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(wa[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),wa[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),wa[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),wa[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),wa[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),wa[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),wa[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),wa[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(wa),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const wa=[new ft,new ft,new ft,new ft,new ft,new ft,new ft,new ft],Vi=new ft,cc=new Ol,no=new ft,io=new ft,ao=new ft,ms=new ft,gs=new ft,Ks=new ft,Sl=new ft,fc=new ft,hc=new ft,Zs=new ft;function ep(r,e,i,s,l){for(let c=0,h=r.length-3;c<=h;c+=3){Zs.fromArray(r,c);const d=l.x*Math.abs(Zs.x)+l.y*Math.abs(Zs.y)+l.z*Math.abs(Zs.z),m=e.dot(Zs),p=i.dot(Zs),S=s.dot(Zs);if(Math.max(-Math.max(m,p,S),Math.min(m,p,S))>d)return!1}return!0}const En=new ft,dc=new Pe;let M1=0;class tr extends ar{constructor(e,i,s=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:M1++}),this.name="",this.array=e,this.itemSize=i,this.count=e!==void 0?e.length/i:0,this.normalized=s,this.usage=$b,this.updateRanges=[],this.gpuType=ra,this.version=0,this._normalizationScale=e!==void 0?xm(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,i,s){e*=this.itemSize,s*=i.itemSize;for(let l=0,c=this.itemSize;l<c;l++)this.array[e+l]=i.array[s+l];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let i=0,s=this.count;i<s;i++)dc.fromBufferAttribute(this,i),dc.applyMatrix3(e),this.setXY(i,dc.x,dc.y);else if(this.itemSize===3)for(let i=0,s=this.count;i<s;i++)En.fromBufferAttribute(this,i),En.applyMatrix3(e),this.setXYZ(i,En.x,En.y,En.z);return this}applyMatrix4(e){for(let i=0,s=this.count;i<s;i++)En.fromBufferAttribute(this,i),En.applyMatrix4(e),this.setXYZ(i,En.x,En.y,En.z);return this}applyNormalMatrix(e){for(let i=0,s=this.count;i<s;i++)En.fromBufferAttribute(this,i),En.applyNormalMatrix(e),this.setXYZ(i,En.x,En.y,En.z);return this}transformDirection(e){for(let i=0,s=this.count;i<s;i++)En.fromBufferAttribute(this,i),En.transformDirection(e),this.setXYZ(i,En.x,En.y,En.z);return this}set(e,i=0){return this.array.set(e,i),this}getComponent(e,i){let s=this.array[e*this.itemSize+i];return this.normalized&&(s=this._denormalize(s)),s}setComponent(e,i,s){return this.normalized&&(s=this._normalize(s)),this.array[e*this.itemSize+i]=s,this}getX(e){let i=this.array[e*this.itemSize];return this.normalized&&(i=this._denormalize(i)),i}setX(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize]=i,this}getY(e){let i=this.array[e*this.itemSize+1];return this.normalized&&(i=this._denormalize(i)),i}setY(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+1]=i,this}getZ(e){let i=this.array[e*this.itemSize+2];return this.normalized&&(i=this._denormalize(i)),i}setZ(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+2]=i,this}getW(e){let i=this.array[e*this.itemSize+3];return this.normalized&&(i=this._denormalize(i)),i}setW(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+3]=i,this}setXY(e,i,s){return e*=this.itemSize,this.normalized&&(i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=i,this.array[e+1]=s,this}setXYZ(e,i,s,l){return e*=this.itemSize,this.normalized&&(i=this._normalize(i),s=this._normalize(s),l=this._normalize(l)),this.array[e+0]=i,this.array[e+1]=s,this.array[e+2]=l,this}setXYZW(e,i,s,l,c){return e*=this.itemSize,this.normalized&&(i=this._normalize(i),s=this._normalize(s),l=this._normalize(l),c=this._normalize(c)),this.array[e+0]=i,this.array[e+1]=s,this.array[e+2]=l,this.array[e+3]=c,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const i=this._normalizationScale;return i!==void 0?Math.max(e/i,-1):r1(e,this.array)}_normalize(e){const i=this._normalizationScale;return i!==void 0?Math.round(e*i):o1(e,this.array)}}class JS extends tr{constructor(e,i,s){super(new Uint16Array(e),i,s)}}class $S extends tr{constructor(e,i,s){super(new Uint32Array(e),i,s)}}class za extends tr{constructor(e,i,s){super(new Float32Array(e),i,s)}}const E1=new Ol,yl=new ft,np=new ft;class ym{constructor(e=new ft,i=-1){this.isSphere=!0,this.center=e,this.radius=i}set(e,i){return this.center.copy(e),this.radius=i,this}setFromPoints(e,i){const s=this.center;i!==void 0?s.copy(i):E1.setFromPoints(e).getCenter(s);let l=0;for(let c=0,h=e.length;c<h;c++)l=Math.max(l,s.distanceToSquared(e[c]));return this.radius=Math.sqrt(l),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const i=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=i*i}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,i){const s=this.center.distanceToSquared(e);return i.copy(e),s>this.radius*this.radius&&(i.sub(this.center).normalize(),i.multiplyScalar(this.radius).add(this.center)),i}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;yl.subVectors(e,this.center);const i=yl.lengthSq();if(i>this.radius*this.radius){const s=Math.sqrt(i),l=(s-this.radius)*.5;this.center.addScaledVector(yl,l/s),this.radius+=l}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(np.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(yl.copy(e.center).add(np)),this.expandByPoint(yl.copy(e.center).sub(np))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let T1=0;const Ci=new vn,ip=new gi,so=new ft,mi=new Ol,Ml=new Ol,Un=new ft;class sr extends ar{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:T1++}),this.uuid=Ll(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(t1(e)?$S:JS)(e,1):this.index=e,this}setIndirect(e,i=0){return this.indirect=e,this.indirectOffset=i,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,i){return this.attributes[e]=i,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,i,s=0){this.groups.push({start:e,count:i,materialIndex:s})}clearGroups(){this.groups=[]}setDrawRange(e,i){this.drawRange.start=e,this.drawRange.count=i}applyMatrix4(e){const i=this.attributes.position;i!==void 0&&(i.applyMatrix4(e),i.needsUpdate=!0);const s=this.attributes.normal;if(s!==void 0){const c=new he().getNormalMatrix(e);s.applyNormalMatrix(c),s.needsUpdate=!0}const l=this.attributes.tangent;return l!==void 0&&(l.transformDirection(e),l.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Ci.makeRotationFromQuaternion(e),this.applyMatrix4(Ci),this}rotateX(e){return Ci.makeRotationX(e),this.applyMatrix4(Ci),this}rotateY(e){return Ci.makeRotationY(e),this.applyMatrix4(Ci),this}rotateZ(e){return Ci.makeRotationZ(e),this.applyMatrix4(Ci),this}translate(e,i,s){return Ci.makeTranslation(e,i,s),this.applyMatrix4(Ci),this}scale(e,i,s){return Ci.makeScale(e,i,s),this.applyMatrix4(Ci),this}lookAt(e){return ip.lookAt(e),ip.updateMatrix(),this.applyMatrix4(ip.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(so).negate(),this.translate(so.x,so.y,so.z),this}setFromPoints(e){const i=this.getAttribute("position");if(i===void 0){const s=[];for(let l=0,c=e.length;l<c;l++){const h=e[l];s.push(h.x,h.y,h.z||0)}this.setAttribute("position",new za(s,3))}else{const s=Math.min(e.length,i.count);for(let l=0;l<s;l++){const c=e[l];i.setXYZ(l,c.x,c.y,c.z||0)}e.length>i.count&&fe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),i.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ol);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Fe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new ft(-1/0,-1/0,-1/0),new ft(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),i)for(let s=0,l=i.length;s<l;s++){const c=i[s];mi.setFromBufferAttribute(c),this.morphTargetsRelative?(Un.addVectors(this.boundingBox.min,mi.min),this.boundingBox.expandByPoint(Un),Un.addVectors(this.boundingBox.max,mi.max),this.boundingBox.expandByPoint(Un)):(this.boundingBox.expandByPoint(mi.min),this.boundingBox.expandByPoint(mi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Fe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ym);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Fe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new ft,1/0);return}if(e){const s=this.boundingSphere.center;if(mi.setFromBufferAttribute(e),i)for(let c=0,h=i.length;c<h;c++){const d=i[c];Ml.setFromBufferAttribute(d),this.morphTargetsRelative?(Un.addVectors(mi.min,Ml.min),mi.expandByPoint(Un),Un.addVectors(mi.max,Ml.max),mi.expandByPoint(Un)):(mi.expandByPoint(Ml.min),mi.expandByPoint(Ml.max))}mi.getCenter(s);let l=0;for(let c=0,h=e.count;c<h;c++)Un.fromBufferAttribute(e,c),l=Math.max(l,s.distanceToSquared(Un));if(i)for(let c=0,h=i.length;c<h;c++){const d=i[c],m=this.morphTargetsRelative;for(let p=0,S=d.count;p<S;p++)Un.fromBufferAttribute(d,p),m&&(so.fromBufferAttribute(e,p),Un.add(so)),l=Math.max(l,s.distanceToSquared(Un))}this.boundingSphere.radius=Math.sqrt(l),isNaN(this.boundingSphere.radius)&&Fe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,i=this.attributes;if(e===null||i.position===void 0||i.normal===void 0||i.uv===void 0){Fe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const s=i.position,l=i.normal,c=i.uv;let h=this.getAttribute("tangent");(h===void 0||h.count!==s.count)&&(h=new tr(new Float32Array(4*s.count),4),this.setAttribute("tangent",h));const d=[],m=[],p=new Uint8Array(s.count);for(let J=0;J<s.count;J++)d[J]=new ft,m[J]=new ft;const S=new ft,g=new ft,v=new ft,M=new Pe,b=new Pe,N=new Pe,x=new ft,y=new ft;function w(J,F,X){p[J]=p[F]=p[X]=1,S.fromBufferAttribute(s,J),g.fromBufferAttribute(s,F),v.fromBufferAttribute(s,X),M.fromBufferAttribute(c,J),b.fromBufferAttribute(c,F),N.fromBufferAttribute(c,X),g.sub(S),v.sub(S),b.sub(M),N.sub(M);const $=1/(b.x*N.y-N.x*b.y);isFinite($)&&(x.copy(g).multiplyScalar(N.y).addScaledVector(v,-b.y).multiplyScalar($),y.copy(v).multiplyScalar(b.x).addScaledVector(g,-N.x).multiplyScalar($),d[J].add(x),d[F].add(x),d[X].add(x),m[J].add(y),m[F].add(y),m[X].add(y))}let P=this.groups;P.length===0&&(P=[{start:0,count:e.count}]);for(let J=0,F=P.length;J<F;++J){const X=P[J],$=X.start,lt=X.count;for(let G=$,et=$+lt;G<et;G+=3)w(e.getX(G+0),e.getX(G+1),e.getX(G+2))}const L=new ft,z=new ft,I=new ft,E=new ft;function D(J){I.fromBufferAttribute(l,J),E.copy(I);const F=d[J];L.copy(F),L.sub(I.multiplyScalar(I.dot(F))).normalize(),z.crossVectors(E,F);const $=z.dot(m[J])<0?-1:1;h.setXYZW(J,L.x,L.y,L.z,$)}for(let J=0,F=s.count;J<F;++J)p[J]&&D(J);this._transformed=!0}computeVertexNormals(){const e=this.index,i=this.getAttribute("position");if(i!==void 0){let s=this.getAttribute("normal");if(s===void 0||s.count!==i.count)s=new tr(new Float32Array(i.count*3),3),this.setAttribute("normal",s);else for(let v=0,M=s.count;v<M;v++)s.setXYZ(v,0,0,0);const l=new ft,c=new ft,h=new ft,d=new ft,m=new ft,p=new ft,S=new ft,g=new ft;if(e)for(let v=0,M=e.count;v<M;v+=3){const b=e.getX(v+0),N=e.getX(v+1),x=e.getX(v+2);l.fromBufferAttribute(i,b),c.fromBufferAttribute(i,N),h.fromBufferAttribute(i,x),S.subVectors(h,c),g.subVectors(l,c),S.cross(g),d.fromBufferAttribute(s,b),m.fromBufferAttribute(s,N),p.fromBufferAttribute(s,x),d.add(S),m.add(S),p.add(S),s.setXYZ(b,d.x,d.y,d.z),s.setXYZ(N,m.x,m.y,m.z),s.setXYZ(x,p.x,p.y,p.z)}else for(let v=0,M=i.count;v<M;v+=3)l.fromBufferAttribute(i,v+0),c.fromBufferAttribute(i,v+1),h.fromBufferAttribute(i,v+2),S.subVectors(h,c),g.subVectors(l,c),S.cross(g),s.setXYZ(v+0,S.x,S.y,S.z),s.setXYZ(v+1,S.x,S.y,S.z),s.setXYZ(v+2,S.x,S.y,S.z);this.normalizeNormals(),s.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let i=0,s=e.count;i<s;i++)Un.fromBufferAttribute(e,i),Un.normalize(),e.setXYZ(i,Un.x,Un.y,Un.z)}toNonIndexed(){function e(d,m){const p=d.array,S=d.itemSize,g=d.normalized,v=new p.constructor(m.length*S);let M=0,b=0;for(let N=0,x=m.length;N<x;N++){d.isInterleavedBufferAttribute?M=m[N]*d.data.stride+d.offset:M=m[N]*S;for(let y=0;y<S;y++)v[b++]=p[M++]}return new tr(v,S,g)}if(this.index===null)return fe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const i=new sr,s=this.index.array,l=this.attributes;for(const d in l){const m=l[d],p=e(m,s);i.setAttribute(d,p)}const c=this.morphAttributes;for(const d in c){const m=[],p=c[d];for(let S=0,g=p.length;S<g;S++){const v=p[S],M=e(v,s);m.push(M)}i.morphAttributes[d]=m}i.morphTargetsRelative=this.morphTargetsRelative;const h=this.groups;for(let d=0,m=h.length;d<m;d++){const p=h[d];i.addGroup(p.start,p.count,p.materialIndex)}return i}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const m=this.parameters;for(const p in m)m[p]!==void 0&&(e[p]=m[p]);return e}e.data={attributes:{}};const i=this.index;i!==null&&(e.data.index={type:i.array.constructor.name,array:Array.prototype.slice.call(i.array)});const s=this.attributes;for(const m in s){const p=s[m];e.data.attributes[m]=p.toJSON(e.data)}const l={};let c=!1;for(const m in this.morphAttributes){const p=this.morphAttributes[m],S=[];for(let g=0,v=p.length;g<v;g++){const M=p[g];S.push(M.toJSON(e.data))}S.length>0&&(l[m]=S,c=!0)}c&&(e.data.morphAttributes=l,e.data.morphTargetsRelative=this.morphTargetsRelative);const h=this.groups;h.length>0&&(e.data.groups=JSON.parse(JSON.stringify(h)));const d=this.boundingSphere;return d!==null&&(e.data.boundingSphere=d.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const i={};this.name=e.name;const s=e.index;s!==null&&this.setIndex(s.clone());const l=e.attributes;for(const p in l){const S=l[p];this.setAttribute(p,S.clone(i))}const c=e.morphAttributes;for(const p in c){const S=[],g=c[p];for(let v=0,M=g.length;v<M;v++)S.push(g[v].clone(i));this.morphAttributes[p]=S}this.morphTargetsRelative=e.morphTargetsRelative;const h=e.groups;for(let p=0,S=h.length;p<S;p++){const g=h[p];this.addGroup(g.start,g.count,g.materialIndex)}const d=e.boundingBox;d!==null&&(this.boundingBox=d.clone());const m=e.boundingSphere;return m!==null&&(this.boundingSphere=m.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const ap=new ft,b1=new ft,A1=new he;class vs{constructor(e=new ft(1,0,0),i=0){this.isPlane=!0,this.normal=e,this.constant=i}set(e,i){return this.normal.copy(e),this.constant=i,this}setComponents(e,i,s,l){return this.normal.set(e,i,s),this.constant=l,this}setFromNormalAndCoplanarPoint(e,i){return this.normal.copy(e),this.constant=-i.dot(this.normal),this}setFromCoplanarPoints(e,i,s){const l=ap.subVectors(s,i).cross(b1.subVectors(e,i)).normalize();return this.setFromNormalAndCoplanarPoint(l,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,i){return i.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,i,s=!0){const l=e.delta(ap),c=this.normal.dot(l);if(c===0)return this.distanceToPoint(e.start)===0?i.copy(e.start):null;const h=-(e.start.dot(this.normal)+this.constant)/c;return s===!0&&(h<0||h>1)?null:i.copy(e.start).addScaledVector(l,h)}intersectsLine(e){const i=this.distanceToPoint(e.start),s=this.distanceToPoint(e.end);return i<0&&s>0||s<0&&i>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,i){const s=i||A1.getNormalMatrix(e),l=this.coplanarPoint(ap).applyMatrix4(e),c=this.normal.applyMatrix3(s).normalize();return this.constant=-l.dot(c),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let R1=0;class jc extends ar{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:R1++}),this.uuid=Ll(),this.name="",this.type="Material",this.blending=Rl,this.side=er,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=RS,this.blendDst=CS,this.blendEquation=lo,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ve(0,0,0),this.blendAlpha=0,this.depthFunc=wl,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Yb,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Bd,this.stencilZFail=Bd,this.stencilZPass=Bd,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const i in e){const s=e[i];if(s===void 0){fe(`Material: parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){fe(`Material: '${i}' is not a property of THREE.${this.type}.`);continue}l&&l.isColor?l.set(s):l&&l.isVector2&&s&&s.isVector2||l&&l.isEuler&&s&&s.isEuler||l&&l.isVector3&&s&&s.isVector3?l.copy(s):this[i]=s}}toJSON(e){const i=e===void 0||typeof e=="string";i&&(e={textures:{},images:{}});const s={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};s.uuid=this.uuid,s.type=this.type,s.blending=this.blending,s.side=this.side,s.shadowSide=this.shadowSide,s.vertexColors=this.vertexColors,s.opacity=this.opacity,s.transparent=this.transparent,s.blendSrc=this.blendSrc,s.blendDst=this.blendDst,s.blendEquation=this.blendEquation,s.blendSrcAlpha=this.blendSrcAlpha,s.blendDstAlpha=this.blendDstAlpha,s.blendEquationAlpha=this.blendEquationAlpha,s.blendColor=this.blendColor.getHex(),s.blendAlpha=this.blendAlpha,s.depthFunc=this.depthFunc,s.depthTest=this.depthTest,s.depthWrite=this.depthWrite,s.colorWrite=this.colorWrite,s.clipIntersection=this.clipIntersection,s.clipShadows=this.clipShadows,s.stencilWriteMask=this.stencilWriteMask,s.stencilFunc=this.stencilFunc,s.stencilRef=this.stencilRef,s.stencilFuncMask=this.stencilFuncMask,s.stencilFail=this.stencilFail,s.stencilZFail=this.stencilZFail,s.stencilZPass=this.stencilZPass,s.stencilWrite=this.stencilWrite,s.polygonOffset=this.polygonOffset,s.polygonOffsetFactor=this.polygonOffsetFactor,s.polygonOffsetUnits=this.polygonOffsetUnits,s.dithering=this.dithering,s.alphaTest=this.alphaTest,s.alphaHash=this.alphaHash,s.alphaToCoverage=this.alphaToCoverage,s.premultipliedAlpha=this.premultipliedAlpha,s.forceSinglePass=this.forceSinglePass,s.allowOverride=this.allowOverride,s.visible=this.visible,s.toneMapped=this.toneMapped,s.name=this.name,this.color&&this.color.isColor&&(s.color=this.color.getHex()),this.roughness!==void 0&&(s.roughness=this.roughness),this.metalness!==void 0&&(s.metalness=this.metalness),this.sheen!==void 0&&(s.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(s.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(s.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(s.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(s.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(s.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(s.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(s.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(s.shininess=this.shininess),this.clearcoat!==void 0&&(s.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(s.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(s.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(s.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(s.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(s.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(s.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,s.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(s.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(s.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(s.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(s.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(s.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(s.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(s.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(s.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(s.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(s.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(s.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(s.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(s.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(s.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(s.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(s.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(s.lightMap=this.lightMap.toJSON(e).uuid,s.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(s.aoMap=this.aoMap.toJSON(e).uuid,s.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(s.bumpMap=this.bumpMap.toJSON(e).uuid,s.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(s.normalMap=this.normalMap.toJSON(e).uuid,s.normalMapType=this.normalMapType,s.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(s.displacementMap=this.displacementMap.toJSON(e).uuid,s.displacementScale=this.displacementScale,s.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(s.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(s.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(s.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(s.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(s.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(s.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(s.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(s.combine=this.combine)),this.envMapRotation!==void 0&&(s.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(s.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(s.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(s.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(s.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(s.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(s.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(s.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(s.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(s.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(s.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(s.size=this.size),this.sizeAttenuation!==void 0&&(s.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(s.clippingPlanes=this.clippingPlanes.map(c=>c.toJSON())),this.rotation!==void 0&&(s.rotation=this.rotation),this.depthPacking!==void 0&&(s.depthPacking=this.depthPacking),this.linewidth!==void 0&&(s.linewidth=this.linewidth),this.linecap!==void 0&&(s.linecap=this.linecap),this.linejoin!==void 0&&(s.linejoin=this.linejoin),this.dashSize!==void 0&&(s.dashSize=this.dashSize),this.gapSize!==void 0&&(s.gapSize=this.gapSize),this.scale!==void 0&&(s.scale=this.scale),this.wireframe!==void 0&&(s.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(s.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(s.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(s.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(s.flatShading=this.flatShading),this.fog!==void 0&&(s.fog=this.fog),Object.keys(this.userData).length>0&&(s.userData=this.userData);function l(c){const h=[];for(const d in c){const m=c[d];delete m.metadata,h.push(m)}return h}if(i){const c=l(e.textures),h=l(e.images);c.length>0&&(s.textures=c),h.length>0&&(s.images=h)}return s}fromJSON(e,i){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ve().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(s=>new vs().fromJSON(s))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=i[e.map]||null),e.matcap!==void 0&&(this.matcap=i[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=i[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=i[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=i[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let s=e.normalScale;Array.isArray(s)===!1&&(s=[s,s]),this.normalScale=new Pe().fromArray(s)}return e.displacementMap!==void 0&&(this.displacementMap=i[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=i[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=i[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=i[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=i[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=i[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=i[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=i[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=i[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=i[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=i[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=i[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=i[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=i[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Pe().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=i[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=i[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=i[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=i[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=i[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=i[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=i[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=i[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const i=e.clippingPlanes;let s=null;if(i!==null){const l=i.length;s=new Array(l);for(let c=0;c!==l;++c)s[c]=i[c].clone()}return this.clippingPlanes=s,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Da=new ft,sp=new ft,pc=new ft,mc=new ft;class C1{constructor(e=new ft,i=new ft(0,0,-1)){this.origin=e,this.direction=i}set(e,i){return this.origin.copy(e),this.direction.copy(i),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,i){return i.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Da)),this}closestPointToPoint(e,i){i.subVectors(e,this.origin);const s=i.dot(this.direction);return s<0?i.copy(this.origin):i.copy(this.origin).addScaledVector(this.direction,s)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const i=Da.subVectors(e,this.origin).dot(this.direction);return i<0?this.origin.distanceToSquared(e):(Da.copy(this.origin).addScaledVector(this.direction,i),Da.distanceToSquared(e))}distanceSqToSegment(e,i,s,l){sp.copy(e).add(i).multiplyScalar(.5),pc.copy(i).sub(e).normalize(),mc.copy(this.origin).sub(sp);const c=e.distanceTo(i)*.5,h=-this.direction.dot(pc),d=mc.dot(this.direction),m=-mc.dot(pc),p=mc.lengthSq(),S=Math.abs(1-h*h);let g,v,M,b;if(S>0)if(g=h*m-d,v=h*d-m,b=c*S,g>=0)if(v>=-b)if(v<=b){const N=1/S;g*=N,v*=N,M=g*(g+h*v+2*d)+v*(h*g+v+2*m)+p}else v=c,g=Math.max(0,-(h*v+d)),M=-g*g+v*(v+2*m)+p;else v=-c,g=Math.max(0,-(h*v+d)),M=-g*g+v*(v+2*m)+p;else v<=-b?(g=Math.max(0,-(-h*c+d)),v=g>0?-c:Math.min(Math.max(-c,-m),c),M=-g*g+v*(v+2*m)+p):v<=b?(g=0,v=Math.min(Math.max(-c,-m),c),M=v*(v+2*m)+p):(g=Math.max(0,-(h*c+d)),v=g>0?c:Math.min(Math.max(-c,-m),c),M=-g*g+v*(v+2*m)+p);else v=h>0?-c:c,g=Math.max(0,-(h*v+d)),M=-g*g+v*(v+2*m)+p;return s&&s.copy(this.origin).addScaledVector(this.direction,g),l&&l.copy(sp).addScaledVector(pc,v),M}intersectSphere(e,i){if(e.radius<0)return null;Da.subVectors(e.center,this.origin);const s=Da.dot(this.direction),l=Da.dot(Da)-s*s,c=e.radius*e.radius;if(l>c)return null;const h=Math.sqrt(c-l),d=s-h,m=s+h;return m<0?null:d<0?this.at(m,i):this.at(d,i)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const i=e.normal.dot(this.direction);if(i===0)return e.distanceToPoint(this.origin)===0?0:null;const s=-(this.origin.dot(e.normal)+e.constant)/i;return s>=0?s:null}intersectPlane(e,i){const s=this.distanceToPlane(e);return s===null?null:this.at(s,i)}intersectsPlane(e){const i=e.distanceToPoint(this.origin);return i===0||e.normal.dot(this.direction)*i<0}intersectBox(e,i){let s,l,c,h,d,m;const p=1/this.direction.x,S=1/this.direction.y,g=1/this.direction.z,v=this.origin;return p>=0?(s=(e.min.x-v.x)*p,l=(e.max.x-v.x)*p):(s=(e.max.x-v.x)*p,l=(e.min.x-v.x)*p),S>=0?(c=(e.min.y-v.y)*S,h=(e.max.y-v.y)*S):(c=(e.max.y-v.y)*S,h=(e.min.y-v.y)*S),s>h||c>l||((c>s||isNaN(s))&&(s=c),(h<l||isNaN(l))&&(l=h),g>=0?(d=(e.min.z-v.z)*g,m=(e.max.z-v.z)*g):(d=(e.max.z-v.z)*g,m=(e.min.z-v.z)*g),s>m||d>l)||((d>s||s!==s)&&(s=d),(m<l||l!==l)&&(l=m),l<0)?null:this.at(s>=0?s:l,i)}intersectsBox(e){return this.intersectBox(e,Da)!==null}intersectTriangle(e,i,s,l,c){const h=this.origin,d=this.direction,m=d.x,p=d.y,S=d.z,g=e.x-h.x,v=e.y-h.y,M=e.z-h.z,b=i.x-h.x,N=i.y-h.y,x=i.z-h.z,y=s.x-h.x,w=s.y-h.y,P=s.z-h.z,L=Math.abs(m),z=Math.abs(p),I=Math.abs(S);let E,D,J,F,X,$,lt,G,et,Y,q,ct;if(L>=z&&L>=I?(J=m,$=g,et=b,ct=y,m>=0?(E=p,D=S,F=v,X=M,lt=N,G=x,Y=w,q=P):(E=S,D=p,F=M,X=v,lt=x,G=N,Y=P,q=w)):z>=I?(J=p,$=v,et=N,ct=w,p>=0?(E=S,D=m,F=M,X=g,lt=x,G=b,Y=P,q=y):(E=m,D=S,F=g,X=M,lt=b,G=x,Y=y,q=P)):(J=S,$=M,et=x,ct=P,S>=0?(E=m,D=p,F=g,X=v,lt=b,G=N,Y=y,q=w):(E=p,D=m,F=v,X=g,lt=N,G=b,Y=w,q=y)),J===0)return null;const at=E/J,ht=D/J,yt=1/J,qt=F-at*$,ee=X-ht*$,U=lt-at*et,Q=G-ht*et,xt=Y-at*ct,Et=q-ht*ct,Tt=xt*Q-Et*U,Gt=qt*Et-ee*xt,$t=U*ee-Q*qt;if(l){if(Tt<0||Gt<0||$t<0)return null}else if((Tt<0||Gt<0||$t<0)&&(Tt>0||Gt>0||$t>0))return null;const Mt=Tt+Gt+$t;if(Mt===0)return null;const Nt=yt*(Tt*$+Gt*et+$t*ct);return(Mt>0?Nt<0:Nt>0)?null:this.at(Nt/Mt,c)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class N1 extends jc{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ve(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ir,this.combine=NS,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const mx=new vn,Qs=new C1,gc=new ym,gx=new ft,_c=new ft,vc=new ft,xc=new ft,rp=new ft,Sc=new ft,_x=new ft,yc=new ft;class Ts extends gi{constructor(e=new sr,i=new N1){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=i,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,i){return super.copy(e,i),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const i=this.geometry.morphAttributes,s=Object.keys(i);if(s.length>0){const l=i[s[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let c=0,h=l.length;c<h;c++){const d=l[c].name||String(c);this.morphTargetInfluences.push(0),this.morphTargetDictionary[d]=c}}}}getVertexPosition(e,i){const s=this.geometry,l=s.attributes.position,c=s.morphAttributes.position,h=s.morphTargetsRelative;i.fromBufferAttribute(l,e);const d=this.morphTargetInfluences;if(c&&d){Sc.set(0,0,0);for(let m=0,p=c.length;m<p;m++){const S=d[m],g=c[m];S!==0&&(rp.fromBufferAttribute(g,e),h?Sc.addScaledVector(rp,S):Sc.addScaledVector(rp.sub(i),S))}i.add(Sc)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,i){const s=this.geometry,l=this.material,c=this.matrixWorld;l!==void 0&&(s.boundingSphere===null&&s.computeBoundingSphere(),gc.copy(s.boundingSphere),gc.applyMatrix4(c),Qs.copy(e.ray).recast(e.near),!(gc.containsPoint(Qs.origin)===!1&&(Qs.intersectSphere(gc,gx)===null||Qs.origin.distanceToSquared(gx)>(e.far-e.near)**2))&&(mx.copy(c).invert(),Qs.copy(e.ray).applyMatrix4(mx),!(s.boundingBox!==null&&Qs.intersectsBox(s.boundingBox)===!1)&&this._computeIntersections(e,i,Qs)))}_computeIntersections(e,i,s){let l;const c=this.geometry,h=this.material,d=c.index,m=c.attributes.position,p=c.attributes.uv,S=c.attributes.uv1,g=c.attributes.normal,v=c.groups,M=c.drawRange;if(d!==null)if(Array.isArray(h))for(let b=0,N=v.length;b<N;b++){const x=v[b],y=h[x.materialIndex],w=Math.max(x.start,M.start),P=Math.min(d.count,Math.min(x.start+x.count,M.start+M.count));for(let L=w,z=P;L<z;L+=3){const I=d.getX(L),E=d.getX(L+1),D=d.getX(L+2);l=Mc(this,y,e,s,p,S,g,I,E,D),l&&(l.faceIndex=Math.floor(L/3),l.face.materialIndex=x.materialIndex,i.push(l))}}else{const b=Math.max(0,M.start),N=Math.min(d.count,M.start+M.count);for(let x=b,y=N;x<y;x+=3){const w=d.getX(x),P=d.getX(x+1),L=d.getX(x+2);l=Mc(this,h,e,s,p,S,g,w,P,L),l&&(l.faceIndex=Math.floor(x/3),i.push(l))}}else if(m!==void 0)if(Array.isArray(h))for(let b=0,N=v.length;b<N;b++){const x=v[b],y=h[x.materialIndex],w=Math.max(x.start,M.start),P=Math.min(m.count,Math.min(x.start+x.count,M.start+M.count));for(let L=w,z=P;L<z;L+=3){const I=L,E=L+1,D=L+2;l=Mc(this,y,e,s,p,S,g,I,E,D),l&&(l.faceIndex=Math.floor(L/3),l.face.materialIndex=x.materialIndex,i.push(l))}}else{const b=Math.max(0,M.start),N=Math.min(m.count,M.start+M.count);for(let x=b,y=N;x<y;x+=3){const w=x,P=x+1,L=x+2;l=Mc(this,h,e,s,p,S,g,w,P,L),l&&(l.faceIndex=Math.floor(x/3),i.push(l))}}}}function w1(r,e,i,s,l,c,h,d){let m;if(e.side===ai?m=s.intersectTriangle(h,c,l,!0,d):m=s.intersectTriangle(l,c,h,e.side===er,d),m===null)return null;yc.copy(d),yc.applyMatrix4(r.matrixWorld);const p=i.ray.origin.distanceTo(yc);return p<i.near||p>i.far?null:{distance:p,point:yc.clone(),object:r}}function Mc(r,e,i,s,l,c,h,d,m,p){r.getVertexPosition(d,_c),r.getVertexPosition(m,vc),r.getVertexPosition(p,xc);const S=w1(r,e,i,s,_c,vc,xc,_x);if(S){const g=new ft;ki.getBarycoord(_x,_c,vc,xc,g),l&&(S.uv=ki.getInterpolatedAttribute(l,d,m,p,g,new Pe)),c&&(S.uv1=ki.getInterpolatedAttribute(c,d,m,p,g,new Pe)),h&&(S.normal=ki.getInterpolatedAttribute(h,d,m,p,g,new ft),S.normal.dot(s.direction)>0&&S.normal.multiplyScalar(-1));const v={a:d,b:m,c:p,normal:new ft,materialIndex:0};ki.getNormal(_c,vc,xc,v.normal),S.face=v,S.barycoord=g}return S}class D1 extends Kn{constructor(e=null,i=1,s=1,l,c,h,d,m,p=Hn,S=Hn,g,v){super(null,h,d,m,p,S,l,c,g,v),this.isDataTexture=!0,this.image={data:e,width:i,height:s},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Js=new ym,U1=new Pe(.5,.5),Ec=new ft;class Xc{constructor(e=new vs,i=new vs,s=new vs,l=new vs,c=new vs,h=new vs){this.planes=[e,i,s,l,c,h]}set(e,i,s,l,c,h){const d=this.planes;return d[0].copy(e),d[1].copy(i),d[2].copy(s),d[3].copy(l),d[4].copy(c),d[5].copy(h),this}copy(e){const i=this.planes;for(let s=0;s<6;s++)i[s].copy(e.planes[s]);return this}setFromProjectionMatrix(e,i=Xi,s=!1){const l=this.planes,c=e.elements,h=c[0],d=c[1],m=c[2],p=c[3],S=c[4],g=c[5],v=c[6],M=c[7],b=c[8],N=c[9],x=c[10],y=c[11],w=c[12],P=c[13],L=c[14],z=c[15];if(l[0].setComponents(p-h,M-S,y-b,z-w).normalize(),l[1].setComponents(p+h,M+S,y+b,z+w).normalize(),l[2].setComponents(p+d,M+g,y+N,z+P).normalize(),l[3].setComponents(p-d,M-g,y-N,z-P).normalize(),s)l[4].setComponents(m,v,x,L).normalize(),l[5].setComponents(p-m,M-v,y-x,z-L).normalize();else if(l[4].setComponents(p-m,M-v,y-x,z-L).normalize(),i===Xi)l[5].setComponents(p+m,M+v,y+x,z+L).normalize();else if(i===Vc)l[5].setComponents(m,v,x,L).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+i);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Js.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const i=e.geometry;i.boundingSphere===null&&i.computeBoundingSphere(),Js.copy(i.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Js)}intersectsSprite(e){Js.center.set(0,0,0);const i=U1.distanceTo(e.center);return Js.radius=.7071067811865476+i,Js.applyMatrix4(e.matrixWorld),this.intersectsSphere(Js)}intersectsSphere(e){const i=this.planes,s=e.center,l=-e.radius;for(let c=0;c<6;c++)if(i[c].distanceToPoint(s)<l)return!1;return!0}intersectsBox(e){const i=this.planes;for(let s=0;s<6;s++){const l=i[s];if(Ec.x=l.normal.x>0?e.max.x:e.min.x,Ec.y=l.normal.y>0?e.max.y:e.min.y,Ec.z=l.normal.z>0?e.max.z:e.min.z,l.distanceToPoint(Ec)<0)return!1}return!0}containsPoint(e){const i=this.planes;for(let s=0;s<6;s++)if(i[s].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const vx=new vn;class Mm{constructor(){this.coordinateSystem=Xi,this._frustums=[],this._count=0}setFromArrayCamera(e){const i=e.cameras,s=this._frustums;for(let l=0;l<i.length;l++){const c=i[l];vx.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),s[l]===void 0&&(s[l]=new Xc),s[l].setFromProjectionMatrix(vx,c.coordinateSystem,c.reversedDepth)}return this._count=i.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].intersectsObject(e))return!0;return!1}intersectsSprite(e){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].intersectsSphere(e))return!0;return!1}intersectsBox(e){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].intersectsBox(e))return!0;return!1}containsPoint(e){const i=this._frustums;for(let s=0;s<this._count;s++)if(i[s].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const i=this._frustums,s=e._frustums;for(let l=0;l<e._count;l++)i[l]===void 0&&(i[l]=new Xc),i[l].copy(s[l]);return this._count=e._count,this}clone(){return new Mm().copy(this)}}class ty extends Kn{constructor(e=[],i=_o,s,l,c,h,d,m,p,S){super(e,i,s,l,c,h,d,m,p,S),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class xo extends Kn{constructor(e,i,s=ua,l,c,h,d=Hn,m=Hn,p,S=Es,g=1){if(S!==Es&&S!==Ms)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const v={width:e,height:i,depth:g};super(v,l,c,h,d,m,S,s,p),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Sm(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const i=super.toJSON(e);return i.compareFunction=this.compareFunction,i}}class ey extends xo{constructor(e,i=ua,s=_o,l,c,h=Hn,d=Hn,m,p=Es){const S={width:e,height:e,depth:1},g=[S,S,S,S,S,S];super(e,e,i,s,l,c,h,d,m,p),this.image=g,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class ny extends Kn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Pl extends sr{constructor(e=1,i=1,s=1,l=1,c=1,h=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:i,depth:s,widthSegments:l,heightSegments:c,depthSegments:h};const d=this;l=Math.floor(l),c=Math.floor(c),h=Math.floor(h);const m=[],p=[],S=[],g=[];let v=0,M=0;b("z","y","x",-1,-1,s,i,e,h,c,0),b("z","y","x",1,-1,s,i,-e,h,c,1),b("x","z","y",1,1,e,s,i,l,h,2),b("x","z","y",1,-1,e,s,-i,l,h,3),b("x","y","z",1,-1,e,i,s,l,c,4),b("x","y","z",-1,-1,e,i,-s,l,c,5),this.setIndex(m),this.setAttribute("position",new za(p,3)),this.setAttribute("normal",new za(S,3)),this.setAttribute("uv",new za(g,2));function b(N,x,y,w,P,L,z,I,E,D,J){const F=L/E,X=z/D,$=L/2,lt=z/2,G=I/2,et=E+1,Y=D+1;let q=0,ct=0;const at=new ft;for(let ht=0;ht<Y;ht++){const yt=ht*X-lt;for(let qt=0;qt<et;qt++){const ee=qt*F-$;at[N]=ee*w,at[x]=yt*P,at[y]=G,p.push(at.x,at.y,at.z),at[N]=0,at[x]=0,at[y]=I>0?1:-1,S.push(at.x,at.y,at.z),g.push(qt/E),g.push(1-ht/D),q+=1}}for(let ht=0;ht<D;ht++)for(let yt=0;yt<E;yt++){const qt=v+yt+et*ht,ee=v+yt+et*(ht+1),U=v+(yt+1)+et*(ht+1),Q=v+(yt+1)+et*ht;m.push(qt,ee,Q),m.push(ee,U,Q),ct+=6}d.addGroup(M,ct,J),M+=ct,v+=q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Pl(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Il extends sr{constructor(e=1,i=1,s=1,l=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:i,widthSegments:s,heightSegments:l};const c=e/2,h=i/2,d=Math.floor(s),m=Math.floor(l),p=d+1,S=m+1,g=e/d,v=i/m,M=[],b=[],N=[],x=[];for(let y=0;y<S;y++){const w=y*v-h;for(let P=0;P<p;P++){const L=P*g-c;b.push(L,-w,0),N.push(0,0,1),x.push(P/d),x.push(1-y/m)}}for(let y=0;y<m;y++)for(let w=0;w<d;w++){const P=w+p*y,L=w+p*(y+1),z=w+1+p*(y+1),I=w+1+p*y;M.push(P,L,I),M.push(L,z,I)}this.setIndex(M),this.setAttribute("position",new za(b,3)),this.setAttribute("normal",new za(N,3)),this.setAttribute("uv",new za(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Il(e.width,e.height,e.widthSegments,e.heightSegments)}}function So(r){const e={};for(const i in r){e[i]={};for(const s in r[i]){const l=r[i][s];if(xx(l))l.isRenderTargetTexture?(fe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[i][s]=null):e[i][s]=l.clone();else if(Array.isArray(l))if(xx(l[0])){const c=[];for(let h=0,d=l.length;h<d;h++)c[h]=l[h].clone();e[i][s]=c}else e[i][s]=l.slice();else e[i][s]=l}}return e}function jn(r){const e={};for(let i=0;i<r.length;i++){const s=So(r[i]);for(const l in s)e[l]=s[l]}return e}function xx(r){return r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)}function L1(r){const e=[];for(let i=0;i<r.length;i++)e.push(r[i].clone());return e}function iy(r){const e=r.getRenderTarget();return e===null?r.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:we.workingColorSpace}const O1={clone:So,merge:jn};var P1=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,I1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class bs extends jc{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=P1,this.fragmentShader=I1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=So(e.uniforms),this.uniformsGroups=L1(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const i=super.toJSON(e);i.glslVersion=this.glslVersion,i.uniforms={};for(const l in this.uniforms){const h=this.uniforms[l].value;h&&h.isTexture?i.uniforms[l]={type:"t",value:h.toJSON(e).uuid}:h&&h.isColor?i.uniforms[l]={type:"c",value:h.getHex()}:h&&h.isVector2?i.uniforms[l]={type:"v2",value:h.toArray()}:h&&h.isVector3?i.uniforms[l]={type:"v3",value:h.toArray()}:h&&h.isVector4?i.uniforms[l]={type:"v4",value:h.toArray()}:h&&h.isMatrix3?i.uniforms[l]={type:"m3",value:h.toArray()}:h&&h.isMatrix4?i.uniforms[l]={type:"m4",value:h.toArray()}:i.uniforms[l]={value:h}}Object.keys(this.defines).length>0&&(i.defines=this.defines),i.vertexShader=this.vertexShader,i.fragmentShader=this.fragmentShader,i.lights=this.lights,i.clipping=this.clipping;const s={};for(const l in this.extensions)this.extensions[l]===!0&&(s[l]=!0);return Object.keys(s).length>0&&(i.extensions=s),i}fromJSON(e,i){if(super.fromJSON(e,i),e.uniforms!==void 0)for(const s in e.uniforms){const l=e.uniforms[s];switch(this.uniforms[s]={},l.type){case"t":this.uniforms[s].value=i[l.value]||null;break;case"c":this.uniforms[s].value=new Ve().setHex(l.value);break;case"v2":this.uniforms[s].value=new Pe().fromArray(l.value);break;case"v3":this.uniforms[s].value=new ft().fromArray(l.value);break;case"v4":this.uniforms[s].value=new hn().fromArray(l.value);break;case"m3":this.uniforms[s].value=new he().fromArray(l.value);break;case"m4":this.uniforms[s].value=new vn().fromArray(l.value);break;default:this.uniforms[s].value=l.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const s in e.extensions)this.extensions[s]=e.extensions[s];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class z1 extends bs{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class B1 extends jc{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=qb,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class F1 extends jc{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const Tc=new ft,bc=new yo,na=new ft;class ay extends gi{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new vn,this.projectionMatrix=new vn,this.projectionMatrixInverse=new vn,this.coordinateSystem=Xi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,i){return super.copy(e,i),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Tc,bc,na),na.x===1&&na.y===1&&na.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Tc,bc,na.set(1,1,1)).invert()}updateWorldMatrix(e,i,s=!1){super.updateWorldMatrix(e,i,s),this.matrixWorld.decompose(Tc,bc,na),na.x===1&&na.y===1&&na.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Tc,bc,na.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const _s=new ft,Sx=new Pe,yx=new Pe;class aa extends ay{constructor(e=50,i=1,s=.1,l=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=s,this.far=l,this.focus=10,this.aspect=i,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const i=.5*this.getFilmHeight()/e;this.fov=em*2*Math.atan(i),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Fd*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return em*2*Math.atan(Math.tan(Fd*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,i,s){_s.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(_s.x,_s.y).multiplyScalar(-e/_s.z),_s.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),s.set(_s.x,_s.y).multiplyScalar(-e/_s.z)}getViewSize(e,i){return this.getViewBounds(e,Sx,yx),i.subVectors(yx,Sx)}setViewOffset(e,i,s,l,c,h){this.aspect=e/i,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=s,this.view.offsetY=l,this.view.width=c,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let i=e*Math.tan(Fd*.5*this.fov)/this.zoom,s=2*i,l=this.aspect*s,c=-.5*l;const h=this.view;if(this.view!==null&&this.view.enabled){const m=h.fullWidth,p=h.fullHeight;c+=h.offsetX*l/m,i-=h.offsetY*s/p,l*=h.width/m,s*=h.height/p}const d=this.filmOffset;d!==0&&(c+=e*d/this.getFilmWidth()),this.projectionMatrix.makePerspective(c,c+l,i,i-s,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.fov=this.fov,i.object.zoom=this.zoom,i.object.near=this.near,i.object.far=this.far,i.object.focus=this.focus,i.object.aspect=this.aspect,this.view!==null&&(i.object.view=Object.assign({},this.view)),i.object.filmGauge=this.filmGauge,i.object.filmOffset=this.filmOffset,i}}class sy extends ay{constructor(e=-1,i=1,s=1,l=-1,c=.1,h=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=i,this.top=s,this.bottom=l,this.near=c,this.far=h,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,i,s,l,c,h){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=s,this.view.offsetY=l,this.view.width=c,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),i=(this.top-this.bottom)/(2*this.zoom),s=(this.right+this.left)/2,l=(this.top+this.bottom)/2;let c=s-e,h=s+e,d=l+i,m=l-i;if(this.view!==null&&this.view.enabled){const p=(this.right-this.left)/this.view.fullWidth/this.zoom,S=(this.top-this.bottom)/this.view.fullHeight/this.zoom;c+=p*this.view.offsetX,h=c+p*this.view.width,d-=S*this.view.offsetY,m=d-S*this.view.height}this.projectionMatrix.makeOrthographic(c,h,d,m,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.zoom=this.zoom,i.object.left=this.left,i.object.right=this.right,i.object.top=this.top,i.object.bottom=this.bottom,i.object.near=this.near,i.object.far=this.far,this.view!==null&&(i.object.view=Object.assign({},this.view)),i}}const ro=-90,oo=1;class nm extends gi{constructor(e,i,s){super(),this.type="CubeCamera",this.renderTarget=s,this.coordinateSystem=null,this.activeMipmapLevel=0;const l=new aa(ro,oo,e,i);l.layers=this.layers,this.add(l);const c=new aa(ro,oo,e,i);c.layers=this.layers,this.add(c);const h=new aa(ro,oo,e,i);h.layers=this.layers,this.add(h);const d=new aa(ro,oo,e,i);d.layers=this.layers,this.add(d);const m=new aa(ro,oo,e,i);m.layers=this.layers,this.add(m);const p=new aa(ro,oo,e,i);p.layers=this.layers,this.add(p)}updateCoordinateSystem(){const e=this.coordinateSystem,i=this.children.concat(),[s,l,c,h,d,m]=i;for(const p of i)this.remove(p);if(e===Xi)s.up.set(0,1,0),s.lookAt(1,0,0),l.up.set(0,1,0),l.lookAt(-1,0,0),c.up.set(0,0,-1),c.lookAt(0,1,0),h.up.set(0,0,1),h.lookAt(0,-1,0),d.up.set(0,1,0),d.lookAt(0,0,1),m.up.set(0,1,0),m.lookAt(0,0,-1);else if(e===Vc)s.up.set(0,-1,0),s.lookAt(-1,0,0),l.up.set(0,-1,0),l.lookAt(1,0,0),c.up.set(0,0,1),c.lookAt(0,1,0),h.up.set(0,0,-1),h.lookAt(0,-1,0),d.up.set(0,-1,0),d.lookAt(0,0,1),m.up.set(0,-1,0),m.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const p of i)this.add(p),p.updateMatrixWorld()}update(e,i){this.parent===null&&this.updateMatrixWorld();const{renderTarget:s,activeMipmapLevel:l}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[c,h,d,m,p,S]=this.children,g=e.getRenderTarget(),v=e.getActiveCubeFace(),M=e.getActiveMipmapLevel(),b=e.xr.enabled;e.xr.enabled=!1;const N=s.texture.mipmapsAutoUpdate;s.texture.mipmapsAutoUpdate=!1;let x=!1;e.isWebGLRenderer===!0?x=e.state.buffers.depth.getReversed():x=e.reversedDepthBuffer,e.setRenderTarget(s,0,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,c),e.setRenderTarget(s,1,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,h),e.setRenderTarget(s,2,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,d),e.setRenderTarget(s,3,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,m),e.setRenderTarget(s,4,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,p),s.texture.mipmapsAutoUpdate=N,e.setRenderTarget(s,5,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,S),e.setRenderTarget(g,v,M),e.xr.enabled=b,s.texture.needsPMREMUpdate=!0}}class H1 extends aa{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function Mx(r,e,i,s){const l=G1(s);switch(i){case VS:return r*e;case XS:return r*e/l.components*l.byteLength;case gm:return r*e/l.components*l.byteLength;case nr:return r*e*2/l.components*l.byteLength;case _m:return r*e*2/l.components*l.byteLength;case kS:return r*e*3/l.components*l.byteLength;case oa:return r*e*4/l.components*l.byteLength;case vm:return r*e*4/l.components*l.byteLength;case Nc:case wc:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case Dc:case Uc:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case Ap:case Cp:return Math.max(r,16)*Math.max(e,8)/4;case bp:case Rp:return Math.max(r,8)*Math.max(e,8)/2;case Np:case wp:case Up:case Lp:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case Dp:case Bc:case Op:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case Pp:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case Ip:return Math.floor((r+4)/5)*Math.floor((e+3)/4)*16;case zp:return Math.floor((r+4)/5)*Math.floor((e+4)/5)*16;case Bp:return Math.floor((r+5)/6)*Math.floor((e+4)/5)*16;case Fp:return Math.floor((r+5)/6)*Math.floor((e+5)/6)*16;case Hp:return Math.floor((r+7)/8)*Math.floor((e+4)/5)*16;case Gp:return Math.floor((r+7)/8)*Math.floor((e+5)/6)*16;case Vp:return Math.floor((r+7)/8)*Math.floor((e+7)/8)*16;case kp:return Math.floor((r+9)/10)*Math.floor((e+4)/5)*16;case Xp:return Math.floor((r+9)/10)*Math.floor((e+5)/6)*16;case qp:return Math.floor((r+9)/10)*Math.floor((e+7)/8)*16;case Wp:return Math.floor((r+9)/10)*Math.floor((e+9)/10)*16;case Yp:return Math.floor((r+11)/12)*Math.floor((e+9)/10)*16;case jp:return Math.floor((r+11)/12)*Math.floor((e+11)/12)*16;case Kp:case Zp:case Qp:return Math.ceil(r/4)*Math.ceil(e/4)*16;case Jp:case $p:return Math.ceil(r/4)*Math.ceil(e/4)*8;case Fc:case tm:return Math.ceil(r/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${i} format.`)}function G1(r){switch(r){case Di:case BS:return{byteLength:1,components:1};case Ul:case FS:case ca:return{byteLength:2,components:1};case pm:case mm:return{byteLength:2,components:4};case ua:case dm:case ra:return{byteLength:4,components:1};case HS:case GS:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${r}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:hm}}));typeof window<"u"&&(window.__THREE__?fe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=hm);function ry(){let r=null,e=!1,i=null,s=null;function l(c,h){s=r.requestAnimationFrame(l),i(c,h)}return{start:function(){e!==!0&&i!==null&&r!==null&&(s=r.requestAnimationFrame(l),e=!0)},stop:function(){r!==null&&r.cancelAnimationFrame(s),e=!1},setAnimationLoop:function(c){i=c},setContext:function(c){r=c}}}function V1(r){const e=new WeakMap;function i(d,m){const p=d.array,S=d.usage,g=p.byteLength,v=r.createBuffer();r.bindBuffer(m,v),r.bufferData(m,p,S),d.onUploadCallback();let M;if(p instanceof Float32Array)M=r.FLOAT;else if(typeof Float16Array<"u"&&p instanceof Float16Array)M=r.HALF_FLOAT;else if(p instanceof Uint16Array)d.isFloat16BufferAttribute?M=r.HALF_FLOAT:M=r.UNSIGNED_SHORT;else if(p instanceof Int16Array)M=r.SHORT;else if(p instanceof Uint32Array)M=r.UNSIGNED_INT;else if(p instanceof Int32Array)M=r.INT;else if(p instanceof Int8Array)M=r.BYTE;else if(p instanceof Uint8Array)M=r.UNSIGNED_BYTE;else if(p instanceof Uint8ClampedArray)M=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+p);return{buffer:v,type:M,bytesPerElement:p.BYTES_PER_ELEMENT,version:d.version,size:g}}function s(d,m,p){const S=m.array,g=m.updateRanges;if(r.bindBuffer(p,d),g.length===0)r.bufferSubData(p,0,S);else{g.sort((M,b)=>M.start-b.start);let v=0;for(let M=1;M<g.length;M++){const b=g[v],N=g[M];N.start<=b.start+b.count+1?b.count=Math.max(b.count,N.start+N.count-b.start):(++v,g[v]=N)}g.length=v+1;for(let M=0,b=g.length;M<b;M++){const N=g[M];r.bufferSubData(p,N.start*S.BYTES_PER_ELEMENT,S,N.start,N.count)}m.clearUpdateRanges()}m.onUploadCallback()}function l(d){return d.isInterleavedBufferAttribute&&(d=d.data),e.get(d)}function c(d){d.isInterleavedBufferAttribute&&(d=d.data);const m=e.get(d);m&&(r.deleteBuffer(m.buffer),e.delete(d))}function h(d,m){if(d.isInterleavedBufferAttribute&&(d=d.data),d.isGLBufferAttribute){const S=e.get(d);(!S||S.version<d.version)&&e.set(d,{buffer:d.buffer,type:d.type,bytesPerElement:d.elementSize,version:d.version});return}const p=e.get(d);if(p===void 0)e.set(d,i(d,m));else if(p.version<d.version){if(p.size!==d.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");s(p.buffer,d,m),p.version=d.version}}return{get:l,remove:c,update:h}}var k1=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,X1=`#ifdef USE_ALPHAHASH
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
#endif`,q1=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,W1=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Y1=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,j1=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,K1=`#ifdef USE_AOMAP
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
#endif`,Z1=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Q1=`#ifdef USE_BATCHING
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
#endif`,J1=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,$1=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,tA=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,eA=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,nA=`#ifdef USE_IRIDESCENCE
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
#endif`,iA=`#ifdef USE_BUMPMAP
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
#endif`,aA=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,sA=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,rA=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,oA=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,lA=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,uA=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,cA=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,fA=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,hA=`#define PI 3.141592653589793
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
} // validated`,dA=`vec3 transformedNormal = objectNormal;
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
#endif`,pA=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,mA=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,gA=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,_A=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,vA="gl_FragColor = linearToOutputTexel( gl_FragColor );",xA=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,SA=`#ifdef USE_ENVMAP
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
#endif`,yA=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,MA=`#ifdef USE_ENVMAP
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
#endif`,EA=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,TA=`#ifdef USE_ENVMAP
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
#endif`,bA=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,AA=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,RA=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,CA=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,NA=`#ifdef USE_GRADIENTMAP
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
}`,wA=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,DA=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,UA=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,LA=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,OA=`#ifdef USE_ENVMAP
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
#endif`,PA=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,IA=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,zA=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,BA=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,FA=`PhysicalMaterial material;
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
#endif`,HA=`uniform sampler2D dfgLUT;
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
}`,GA=`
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
#endif`,VA=`#if defined( RE_IndirectDiffuse )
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
#endif`,kA=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,XA=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,qA=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,WA=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,YA=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jA=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,KA=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ZA=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,QA=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,JA=`#if defined( USE_POINTS_UV )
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
#endif`,$A=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,tR=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,eR=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,nR=`#if defined( USE_MORPHCOLORS )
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
#endif`,iR=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,aR=`#ifdef USE_MORPHTARGETS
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
#endif`,sR=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,rR=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,oR=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,lR=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,uR=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,cR=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,fR=`#ifdef USE_NORMALMAP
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
#endif`,hR=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,dR=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,pR=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,mR=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,gR=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,_R=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,vR=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,xR=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,SR=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,yR=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,MR=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ER=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,TR=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,bR=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,AR=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,RR=`float getShadowMask() {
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
}`,CR=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,NR=`#ifdef USE_SKINNING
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
#endif`,wR=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,DR=`#ifdef USE_SKINNING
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
#endif`,UR=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,LR=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,OR=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,PR=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,IR=`#ifdef USE_TRANSMISSION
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
#endif`,zR=`#ifdef USE_TRANSMISSION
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
#endif`,BR=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,FR=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,HR=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,GR=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const VR=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,kR=`uniform sampler2D t2D;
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
}`,XR=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,qR=`uniform float backgroundBlurriness;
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
}`,WR=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,YR=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jR=`#include <common>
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
}`,KR=`#if DEPTH_PACKING == 3200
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
}`,ZR=`#define DISTANCE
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
}`,QR=`#define DISTANCE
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
}`,JR=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,$R=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tC=`uniform float scale;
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
}`,eC=`uniform vec3 diffuse;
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
}`,nC=`#include <common>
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
}`,iC=`uniform vec3 diffuse;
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
}`,aC=`#define LAMBERT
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
}`,sC=`#define LAMBERT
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
}`,rC=`#define MATCAP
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
}`,oC=`#define MATCAP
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
}`,lC=`#define NORMAL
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
}`,uC=`#define NORMAL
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
}`,cC=`#define PHONG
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
}`,fC=`#define PHONG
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
}`,hC=`#define STANDARD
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
}`,dC=`#define STANDARD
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
}`,pC=`#define TOON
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
}`,mC=`#define TOON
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
}`,gC=`uniform float size;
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
}`,_C=`uniform vec3 diffuse;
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
}`,vC=`#include <common>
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
}`,xC=`uniform vec3 color;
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
}`,SC=`uniform float rotation;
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
}`,yC=`uniform vec3 diffuse;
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
}`,Se={alphahash_fragment:k1,alphahash_pars_fragment:X1,alphamap_fragment:q1,alphamap_pars_fragment:W1,alphatest_fragment:Y1,alphatest_pars_fragment:j1,aomap_fragment:K1,aomap_pars_fragment:Z1,batching_pars_vertex:Q1,batching_vertex:J1,begin_vertex:$1,beginnormal_vertex:tA,bsdfs:eA,iridescence_fragment:nA,bumpmap_pars_fragment:iA,clipping_planes_fragment:aA,clipping_planes_pars_fragment:sA,clipping_planes_pars_vertex:rA,clipping_planes_vertex:oA,color_fragment:lA,color_pars_fragment:uA,color_pars_vertex:cA,color_vertex:fA,common:hA,defaultnormal_vertex:dA,displacementmap_pars_vertex:pA,displacementmap_vertex:mA,emissivemap_fragment:gA,emissivemap_pars_fragment:_A,colorspace_fragment:vA,colorspace_pars_fragment:xA,envmap_fragment:SA,envmap_common_pars_fragment:yA,envmap_pars_fragment:MA,envmap_pars_vertex:EA,envmap_physical_pars_fragment:OA,envmap_vertex:TA,fog_vertex:bA,fog_pars_vertex:AA,fog_fragment:RA,fog_pars_fragment:CA,gradientmap_pars_fragment:NA,lightmap_pars_fragment:wA,lights_lambert_fragment:DA,lights_lambert_pars_fragment:UA,lights_pars_begin:LA,lights_toon_fragment:PA,lights_toon_pars_fragment:IA,lights_phong_fragment:zA,lights_phong_pars_fragment:BA,lights_physical_fragment:FA,lights_physical_pars_fragment:HA,lights_fragment_begin:GA,lights_fragment_maps:VA,lights_fragment_end:kA,lightprobes_pars_fragment:XA,logdepthbuf_fragment:qA,logdepthbuf_pars_fragment:WA,logdepthbuf_pars_vertex:YA,logdepthbuf_vertex:jA,map_fragment:KA,map_pars_fragment:ZA,map_particle_fragment:QA,map_particle_pars_fragment:JA,metalnessmap_fragment:$A,metalnessmap_pars_fragment:tR,morphinstance_vertex:eR,morphcolor_vertex:nR,morphnormal_vertex:iR,morphtarget_pars_vertex:aR,morphtarget_vertex:sR,normal_fragment_begin:rR,normal_fragment_maps:oR,normal_pars_fragment:lR,normal_pars_vertex:uR,normal_vertex:cR,normalmap_pars_fragment:fR,clearcoat_normal_fragment_begin:hR,clearcoat_normal_fragment_maps:dR,clearcoat_pars_fragment:pR,iridescence_pars_fragment:mR,opaque_fragment:gR,packing:_R,premultiplied_alpha_fragment:vR,project_vertex:xR,dithering_fragment:SR,dithering_pars_fragment:yR,roughnessmap_fragment:MR,roughnessmap_pars_fragment:ER,shadowmap_pars_fragment:TR,shadowmap_pars_vertex:bR,shadowmap_vertex:AR,shadowmask_pars_fragment:RR,skinbase_vertex:CR,skinning_pars_vertex:NR,skinning_vertex:wR,skinnormal_vertex:DR,specularmap_fragment:UR,specularmap_pars_fragment:LR,tonemapping_fragment:OR,tonemapping_pars_fragment:PR,transmission_fragment:IR,transmission_pars_fragment:zR,uv_pars_fragment:BR,uv_pars_vertex:FR,uv_vertex:HR,worldpos_vertex:GR,background_vert:VR,background_frag:kR,backgroundCube_vert:XR,backgroundCube_frag:qR,cube_vert:WR,cube_frag:YR,depth_vert:jR,depth_frag:KR,distance_vert:ZR,distance_frag:QR,equirect_vert:JR,equirect_frag:$R,linedashed_vert:tC,linedashed_frag:eC,meshbasic_vert:nC,meshbasic_frag:iC,meshlambert_vert:aC,meshlambert_frag:sC,meshmatcap_vert:rC,meshmatcap_frag:oC,meshnormal_vert:lC,meshnormal_frag:uC,meshphong_vert:cC,meshphong_frag:fC,meshphysical_vert:hC,meshphysical_frag:dC,meshtoon_vert:pC,meshtoon_frag:mC,points_vert:gC,points_frag:_C,shadow_vert:vC,shadow_frag:xC,sprite_vert:SC,sprite_frag:yC},Xt={common:{diffuse:{value:new Ve(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new he}},envmap:{envMap:{value:null},envMapRotation:{value:new he},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new he}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new he}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new he},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new he},normalScale:{value:new Pe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new he},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new he}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new he}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new he}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ve(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ve(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0},uvTransform:{value:new he}},sprite:{diffuse:{value:new Ve(16777215)},opacity:{value:1},center:{value:new Pe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}}},sa={basic:{uniforms:jn([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.fog]),vertexShader:Se.meshbasic_vert,fragmentShader:Se.meshbasic_frag},lambert:{uniforms:jn([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,Xt.lights,{emissive:{value:new Ve(0)},envMapIntensity:{value:1}}]),vertexShader:Se.meshlambert_vert,fragmentShader:Se.meshlambert_frag},phong:{uniforms:jn([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,Xt.lights,{emissive:{value:new Ve(0)},specular:{value:new Ve(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Se.meshphong_vert,fragmentShader:Se.meshphong_frag},standard:{uniforms:jn([Xt.common,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.roughnessmap,Xt.metalnessmap,Xt.fog,Xt.lights,{emissive:{value:new Ve(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Se.meshphysical_vert,fragmentShader:Se.meshphysical_frag},toon:{uniforms:jn([Xt.common,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.gradientmap,Xt.fog,Xt.lights,{emissive:{value:new Ve(0)}}]),vertexShader:Se.meshtoon_vert,fragmentShader:Se.meshtoon_frag},matcap:{uniforms:jn([Xt.common,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,{matcap:{value:null}}]),vertexShader:Se.meshmatcap_vert,fragmentShader:Se.meshmatcap_frag},points:{uniforms:jn([Xt.points,Xt.fog]),vertexShader:Se.points_vert,fragmentShader:Se.points_frag},dashed:{uniforms:jn([Xt.common,Xt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Se.linedashed_vert,fragmentShader:Se.linedashed_frag},depth:{uniforms:jn([Xt.common,Xt.displacementmap]),vertexShader:Se.depth_vert,fragmentShader:Se.depth_frag},normal:{uniforms:jn([Xt.common,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,{opacity:{value:1}}]),vertexShader:Se.meshnormal_vert,fragmentShader:Se.meshnormal_frag},sprite:{uniforms:jn([Xt.sprite,Xt.fog]),vertexShader:Se.sprite_vert,fragmentShader:Se.sprite_frag},background:{uniforms:{uvTransform:{value:new he},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Se.background_vert,fragmentShader:Se.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new he}},vertexShader:Se.backgroundCube_vert,fragmentShader:Se.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Se.cube_vert,fragmentShader:Se.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Se.equirect_vert,fragmentShader:Se.equirect_frag},distance:{uniforms:jn([Xt.common,Xt.displacementmap,{referencePosition:{value:new ft},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Se.distance_vert,fragmentShader:Se.distance_frag},shadow:{uniforms:jn([Xt.lights,Xt.fog,{color:{value:new Ve(0)},opacity:{value:1}}]),vertexShader:Se.shadow_vert,fragmentShader:Se.shadow_frag}};sa.physical={uniforms:jn([sa.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new he},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new he},clearcoatNormalScale:{value:new Pe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new he},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new he},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new he},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new he},sheen:{value:0},sheenColor:{value:new Ve(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new he},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new he},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new he},transmissionSamplerSize:{value:new Pe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new he},attenuationDistance:{value:0},attenuationColor:{value:new Ve(0)},specularColor:{value:new Ve(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new he},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new he},anisotropyVector:{value:new Pe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new he}}]),vertexShader:Se.meshphysical_vert,fragmentShader:Se.meshphysical_frag};const Ac={r:0,b:0,g:0},MC=new vn,oy=new he;oy.set(-1,0,0,0,1,0,0,0,1);function EC(r,e,i,s,l,c){const h=new Ve(0);let d=l===!0?0:1,m,p,S=null,g=0,v=null;function M(w){let P=w.isScene===!0?w.background:null;if(P&&P.isTexture){const L=w.backgroundBlurriness>0;P=e.get(P,L)}return P}function b(w){let P=!1;const L=M(w);L===null?x(h,d):L&&L.isColor&&(x(L,1),P=!0);const z=r.xr.getEnvironmentBlendMode();z==="additive"?i.buffers.color.setClear(0,0,0,1,c):z==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,c),(r.autoClear||P)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))}function N(w,P){const L=M(P);L&&L.isCubeTexture?(p===void 0&&(p=new Ts(new Pl(1,1,1),new bs({name:"BackgroundCubeMaterial",uniforms:So(sa.backgroundCube.uniforms),vertexShader:sa.backgroundCube.vertexShader,fragmentShader:sa.backgroundCube.fragmentShader,side:ai,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),p.geometry.deleteAttribute("normal"),p.geometry.deleteAttribute("uv"),p.onBeforeRender=function(z,I,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(p.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(p)),p.material.uniforms.envMap.value=L,p.material.uniforms.backgroundBlurriness.value=P.backgroundBlurriness,p.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,p.material.uniforms.backgroundRotation.value.setFromMatrix4(MC.makeRotationFromEuler(P.backgroundRotation)).transpose(),L.isRenderTargetTexture===!1&&p.material.uniforms.backgroundRotation.value.premultiply(oy),p.material.toneMapped=we.getTransfer(L.colorSpace)!==Ye,(S!==L||g!==L.version||v!==r.toneMapping)&&(p.material.needsUpdate=!0,S=L,g=L.version,v=r.toneMapping),p.layers.enableAll(),w.unshift(p,p.geometry,p.material,0,0,null)):L&&L.isTexture&&(m===void 0&&(m=new Ts(new Il(2,2),new bs({name:"BackgroundMaterial",uniforms:So(sa.background.uniforms),vertexShader:sa.background.vertexShader,fragmentShader:sa.background.fragmentShader,side:er,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),m.geometry.deleteAttribute("normal"),Object.defineProperty(m.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(m)),m.material.uniforms.t2D.value=L,m.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,m.material.toneMapped=we.getTransfer(L.colorSpace)!==Ye,L.matrixAutoUpdate===!0&&L.updateMatrix(),m.material.uniforms.uvTransform.value.copy(L.matrix),(S!==L||g!==L.version||v!==r.toneMapping)&&(m.material.needsUpdate=!0,S=L,g=L.version,v=r.toneMapping),m.layers.enableAll(),w.unshift(m,m.geometry,m.material,0,0,null))}function x(w,P){w.getRGB(Ac,iy(r)),i.buffers.color.setClear(Ac.r,Ac.g,Ac.b,P,c)}function y(){p!==void 0&&(p.geometry.dispose(),p.material.dispose(),p=void 0),m!==void 0&&(m.geometry.dispose(),m.material.dispose(),m=void 0)}return{getClearColor:function(){return h},setClearColor:function(w,P=1){h.set(w),d=P,x(h,d)},getClearAlpha:function(){return d},setClearAlpha:function(w){d=w,x(h,d)},render:b,addToRenderList:N,dispose:y}}function TC(r,e){const i=r.getParameter(r.MAX_VERTEX_ATTRIBS),s={},l=v(null);let c=l,h=!1;function d(X,$,lt,G,et){let Y=!1;const q=g(X,G,lt,$);c!==q&&(c=q,p(c.object)),Y=M(X,G,lt,et),Y&&b(X,G,lt,et),et!==null&&e.update(et,r.ELEMENT_ARRAY_BUFFER),(Y||h)&&(h=!1,L(X,$,lt,G),et!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,e.get(et).buffer))}function m(){return r.createVertexArray()}function p(X){return r.bindVertexArray(X)}function S(X){return r.deleteVertexArray(X)}function g(X,$,lt,G){const et=G.wireframe===!0;let Y=s[$.id];Y===void 0&&(Y={},s[$.id]=Y);const q=X.isInstancedMesh===!0?X.id:0;let ct=Y[q];ct===void 0&&(ct={},Y[q]=ct);let at=ct[lt.id];at===void 0&&(at={},ct[lt.id]=at);let ht=at[et];return ht===void 0&&(ht=v(m()),at[et]=ht),ht}function v(X){const $=[],lt=[],G=[];for(let et=0;et<i;et++)$[et]=0,lt[et]=0,G[et]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:$,enabledAttributes:lt,attributeDivisors:G,object:X,attributes:{},index:null}}function M(X,$,lt,G){const et=c.attributes,Y=$.attributes;let q=0;const ct=lt.getAttributes();for(const at in ct)if(ct[at].location>=0){const yt=et[at];let qt=Y[at];if(qt===void 0&&(at==="instanceMatrix"&&X.instanceMatrix&&(qt=X.instanceMatrix),at==="instanceColor"&&X.instanceColor&&(qt=X.instanceColor)),yt===void 0||yt.attribute!==qt||qt&&yt.data!==qt.data)return!0;q++}return c.attributesNum!==q||c.index!==G}function b(X,$,lt,G){const et={},Y=$.attributes;let q=0;const ct=lt.getAttributes();for(const at in ct)if(ct[at].location>=0){let yt=Y[at];yt===void 0&&(at==="instanceMatrix"&&X.instanceMatrix&&(yt=X.instanceMatrix),at==="instanceColor"&&X.instanceColor&&(yt=X.instanceColor));const qt={};qt.attribute=yt,yt&&yt.data&&(qt.data=yt.data),et[at]=qt,q++}c.attributes=et,c.attributesNum=q,c.index=G}function N(){const X=c.newAttributes;for(let $=0,lt=X.length;$<lt;$++)X[$]=0}function x(X){y(X,0)}function y(X,$){const lt=c.newAttributes,G=c.enabledAttributes,et=c.attributeDivisors;lt[X]=1,G[X]===0&&(r.enableVertexAttribArray(X),G[X]=1),et[X]!==$&&(r.vertexAttribDivisor(X,$),et[X]=$)}function w(){const X=c.newAttributes,$=c.enabledAttributes;for(let lt=0,G=$.length;lt<G;lt++)$[lt]!==X[lt]&&(r.disableVertexAttribArray(lt),$[lt]=0)}function P(X,$,lt,G,et,Y,q){q===!0?r.vertexAttribIPointer(X,$,lt,et,Y):r.vertexAttribPointer(X,$,lt,G,et,Y)}function L(X,$,lt,G){N();const et=G.attributes,Y=lt.getAttributes(),q=$.defaultAttributeValues;for(const ct in Y){const at=Y[ct];if(at.location>=0){let ht=et[ct];if(ht===void 0&&(ct==="instanceMatrix"&&X.instanceMatrix&&(ht=X.instanceMatrix),ct==="instanceColor"&&X.instanceColor&&(ht=X.instanceColor)),ht!==void 0){const yt=ht.normalized,qt=ht.itemSize,ee=e.get(ht);if(ee===void 0)continue;const U=ee.buffer,Q=ee.type,xt=ee.bytesPerElement,Et=Q===r.INT||Q===r.UNSIGNED_INT||ht.gpuType===dm;if(ht.isInterleavedBufferAttribute){const Tt=ht.data,Gt=Tt.isInterleavedBuffer===!0?Tt.stride:Tt.itemSize,$t=ht.offset;if(Tt.isInstancedInterleavedBuffer||Tt.isInstancedBufferAttribute){for(let Mt=0;Mt<at.locationSize;Mt++)y(at.location+Mt,Tt.meshPerAttribute);X.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=Tt.meshPerAttribute*Tt.count)}else for(let Mt=0;Mt<at.locationSize;Mt++)x(at.location+Mt);r.bindBuffer(r.ARRAY_BUFFER,U);for(let Mt=0;Mt<at.locationSize;Mt++)P(at.location+Mt,qt/at.locationSize,Q,yt,Gt*xt,($t+qt/at.locationSize*Mt)*xt,Et)}else{if(ht.isInstancedBufferAttribute){for(let Tt=0;Tt<at.locationSize;Tt++)y(at.location+Tt,ht.meshPerAttribute);X.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=ht.meshPerAttribute*ht.count)}else for(let Tt=0;Tt<at.locationSize;Tt++)x(at.location+Tt);r.bindBuffer(r.ARRAY_BUFFER,U);for(let Tt=0;Tt<at.locationSize;Tt++)P(at.location+Tt,qt/at.locationSize,Q,yt,qt*xt,qt/at.locationSize*Tt*xt,Et)}}else if(q!==void 0){const yt=q[ct];if(yt!==void 0)switch(yt.length){case 2:r.vertexAttrib2fv(at.location,yt);break;case 3:r.vertexAttrib3fv(at.location,yt);break;case 4:r.vertexAttrib4fv(at.location,yt);break;default:r.vertexAttrib1fv(at.location,yt)}}}}w()}function z(){J();for(const X in s){const $=s[X];for(const lt in $){const G=$[lt];for(const et in G){const Y=G[et];for(const q in Y)S(Y[q].object),delete Y[q];delete G[et]}}delete s[X]}}function I(X){if(s[X.id]===void 0)return;const $=s[X.id];for(const lt in $){const G=$[lt];for(const et in G){const Y=G[et];for(const q in Y)S(Y[q].object),delete Y[q];delete G[et]}}delete s[X.id]}function E(X){for(const $ in s){const lt=s[$];for(const G in lt){const et=lt[G];if(et[X.id]===void 0)continue;const Y=et[X.id];for(const q in Y)S(Y[q].object),delete Y[q];delete et[X.id]}}}function D(X){for(const $ in s){const lt=s[$],G=X.isInstancedMesh===!0?X.id:0,et=lt[G];if(et!==void 0){for(const Y in et){const q=et[Y];for(const ct in q)S(q[ct].object),delete q[ct];delete et[Y]}delete lt[G],Object.keys(lt).length===0&&delete s[$]}}}function J(){F(),h=!0,c!==l&&(c=l,p(c.object))}function F(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:d,reset:J,resetDefaultState:F,dispose:z,releaseStatesOfGeometry:I,releaseStatesOfObject:D,releaseStatesOfProgram:E,initAttributes:N,enableAttribute:x,disableUnusedAttributes:w}}function bC(r,e,i){let s;function l(m){s=m}function c(m,p){r.drawArrays(s,m,p),i.update(p,s,1)}function h(m,p,S){S!==0&&(r.drawArraysInstanced(s,m,p,S),i.update(p,s,S))}function d(m,p,S){if(S===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(s,m,0,p,0,S);let v=0;for(let M=0;M<S;M++)v+=p[M];i.update(v,s,1)}this.setMode=l,this.render=c,this.renderInstances=h,this.renderMultiDraw=d}function AC(r,e,i,s){let l;function c(){if(l!==void 0)return l;if(e.has("EXT_texture_filter_anisotropic")===!0){const E=e.get("EXT_texture_filter_anisotropic");l=r.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else l=0;return l}function h(E){return!(E!==oa&&s.convert(E)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT))}function d(E){const D=E===ca&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(E!==Di&&E!==ra&&!D&&s.convert(E)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE))}function m(E){if(E==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let p=i.precision!==void 0?i.precision:"highp";const S=m(p);S!==p&&(fe("WebGLRenderer:",p,"not supported, using",S,"instead."),p=S);const g=i.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),v=i.logarithmicDepthBuffer===!0&&g===!1;i.reversedDepthBuffer===!0&&g===!1&&fe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),i.logarithmicDepthBuffer===!0&&g===!0&&fe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const M=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),b=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),N=r.getParameter(r.MAX_TEXTURE_SIZE),x=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),y=r.getParameter(r.MAX_VERTEX_ATTRIBS),w=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),P=r.getParameter(r.MAX_VARYING_VECTORS),L=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),z=r.getParameter(r.MAX_SAMPLES),I=r.getParameter(r.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:c,getMaxPrecision:m,textureFormatReadable:h,textureTypeReadable:d,precision:p,logarithmicDepthBuffer:v,reversedDepthBuffer:g,maxTextures:M,maxVertexTextures:b,maxTextureSize:N,maxCubemapSize:x,maxAttributes:y,maxVertexUniforms:w,maxVaryings:P,maxFragmentUniforms:L,maxSamples:z,samples:I}}function RC(r){const e=this;let i=null,s=0,l=!1,c=!1;const h=new vs,d=new he,m={value:null,needsUpdate:!1};this.uniform=m,this.numPlanes=0,this.numIntersection=0,this.init=function(g,v){const M=g.length!==0||v||s!==0||l;return l=v,s=g.length,M},this.beginShadows=function(){c=!0,S(null)},this.endShadows=function(){c=!1},this.setGlobalState=function(g,v){i=S(g,v,0)},this.setState=function(g,v,M){const b=g.clippingPlanes,N=g.clipIntersection,x=g.clipShadows,y=r.get(g);if(!l||b===null||b.length===0||c&&!x)c?S(null):p();else{const w=c?0:s,P=w*4;let L=y.clippingState||null;m.value=L,L=S(b,v,P,M);for(let z=0;z!==P;++z)L[z]=i[z];y.clippingState=L,this.numIntersection=N?this.numPlanes:0,this.numPlanes+=w}};function p(){m.value!==i&&(m.value=i,m.needsUpdate=s>0),e.numPlanes=s,e.numIntersection=0}function S(g,v,M,b){const N=g!==null?g.length:0;let x=null;if(N!==0){if(x=m.value,b!==!0||x===null){const y=M+N*4,w=v.matrixWorldInverse;d.getNormalMatrix(w),(x===null||x.length<y)&&(x=new Float32Array(y));for(let P=0,L=M;P!==N;++P,L+=4)h.copy(g[P]).applyMatrix4(w,d),h.normal.toArray(x,L),x[L+3]=h.constant}m.value=x,m.needsUpdate=!0}return e.numPlanes=N,e.numIntersection=0,x}}class Em extends la{constructor(e=1,i={}){super(e,e,i),this.isWebGLCubeRenderTarget=!0;const s={width:e,height:e,depth:1},l=[s,s,s,s,s,s];this.texture=new ty(l),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,i){this.texture.type=i.type,this.texture.colorSpace=i.colorSpace,this.texture.generateMipmaps=i.generateMipmaps,this.texture.minFilter=i.minFilter,this.texture.magFilter=i.magFilter;const s={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},l=new Pl(5,5,5),c=new bs({name:"CubemapFromEquirect",uniforms:So(s.uniforms),vertexShader:s.vertexShader,fragmentShader:s.fragmentShader,side:ai,blending:ho});c.uniforms.tEquirect.value=i;const h=new Ts(l,c),d=i.minFilter;return i.minFilter===ys&&(i.minFilter=ii),new nm(1,10,this).update(e,h),i.minFilter=d,h.geometry.dispose(),h.material.dispose(),this}clear(e,i=!0,s=!0,l=!0){const c=e.getRenderTarget();for(let h=0;h<6;h++)e.setRenderTarget(this,h),e.clear(i,s,l);e.setRenderTarget(c)}}const Ex=256,CC=3,NC=20,ly=256,uy=16,wC=3,DC=new ft,UC=new Ve;class qc{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new nm(1,10,null),this._boxMesh=new Ts(new Pl(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,i=0,s=.1,l=100,c={}){const{size:h=256,position:d=DC}=c,m=this._renderer;this._setSize(h);const p=this._allocateTarget(),S=this._getSourceTarget(!0);i>0&&(S.texture.mipmapsAutoUpdate=!1);const g=m.autoClear,v=m.autoClearColor,M=m.autoClearDepth,b=m.autoClearStencil,N=e.background;m.autoClear=!0,m.autoClearColor=!0,m.autoClearDepth=!0,m.autoClearStencil=!0,N===null&&(e.background=m.getClearColor(UC));const x=new nm(s,l,S);return x.position.copy(d),x.update(m,e),m.autoClear=g,m.autoClearColor=v,m.autoClearDepth=M,m.autoClearStencil=b,e.background=N,i>0&&(S.texture.mipmapsAutoUpdate=!0,this._blur(p,i)),this._applyPMREM(p),p}fromEquirectangular(e,i=null){return this._fromTexture(e,i)}fromCubemap(e,i=null){return this._fromTexture(e,i)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ax(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=bx(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,i){return i>0?1-Math.sqrt(1-e/i):0}_setSize(e){this._cubeSize=Math.max(Ex,s1(e))}_fromTexture(e,i){e.mapping===_o||e.mapping===Dl?this._setSize(e.image.length===0?Ex:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const s=i||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(s),s}_allocateTarget(){const e=this._cubeSize,i=Tx(e,!1,!1),s=Math.log2(e)-CC;for(let l=0;l<=s;l++)i.texture.mipmaps.push({width:e>>l,height:e>>l});return i.texture.name="PMREM",i.texture.isPMREMTexture=!0,i}_getSourceTarget(e=!1){const i=this._cubeSize,s=this._sourceTarget;return(s===null||s.width!==i||e&&s.depthBuffer===!1)&&(s!==null&&s.dispose(),this._sourceTarget=Tx(i,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,i,s){const l=this._boxMesh,c=this._cubeCamera;l.material=s,c.renderTarget=e,c.activeMipmapLevel=i;const h=e.width>>i;e.viewport.set(0,0,h,h),c.update(this._renderer,l),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let i;e.mapping===_o||e.mapping===Dl?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ax()),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=bx()),i=this._equirectMaterial),i.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,i)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=LC(),this._integrationMaterial=OC());const i=this._cubeSize,s=e.texture.mipmaps.length-1,l=this._ggxMaterial.uniforms;l.envMap.value=this._sourceTarget.texture;const c=this._integrationMaterial.uniforms;c.envMap.value=this._sourceTarget.texture,c.sourceLod.value=Math.log2(i/uy);for(let h=0;h<=s;h++){const d=qc.lodToRoughness(h,s);if(h>s-wC)c.roughness.value=d,this._renderCube(e,h,this._integrationMaterial);else{const m=d>0?Math.log2(i)+.5*Math.log2(6/(ly*Math.pow(d,4)))+.5:0;l.roughness.value=d,l.lodBias.value=m,this._renderCube(e,h,this._ggxMaterial)}}}_blur(e,i){this._blurMaterial===null&&(this._blurMaterial=PC());const s=this._blurMaterial,l=s.uniforms,c=this._sourceTarget;l.sigma.value=Math.min(i,Math.PI)/Math.SQRT2,l.envMap.value=c.texture,this._renderCube(e,0,s),l.envMap.value=e.texture,this._renderCube(c,0,s)}}function Tx(r,e,i){return new Em(r,{minFilter:ys,generateMipmaps:e,type:ca,colorSpace:Hc,depthBuffer:i})}function zl(r,e,i){return new bs({name:r,uniforms:e,vertexShader:Se.cube_vert,fragmentShader:i,side:ai,blending:ho,depthTest:!1,depthWrite:!1})}function LC(){return zl("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${ly}u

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
	`)}function OC(){return zl("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:uy}},`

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
	`)}function PC(){return zl("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${NC}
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
	`)}function bx(){return zl("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Ax(){return zl("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function IC(r){let e=new WeakMap,i=new WeakMap,s=null;function l(v,M=!1){return v==null?null:M?h(v):c(v)}function c(v){if(v&&v.isTexture){const M=v.mapping;if(M===Pd||M===Id)if(e.has(v)){const b=e.get(v).texture;return d(b,v.mapping)}else{const b=v.image;if(b&&b.height>0){const N=new Em(b.height);return N.fromEquirectangularTexture(r,v),e.set(v,N),v.addEventListener("dispose",p),d(N.texture,v.mapping)}else return null}}return v}function h(v){if(v&&v.isTexture&&v.isPMREMTexture!==!0){const M=v.mapping,b=M===Pd||M===Id,N=M===_o||M===Dl;if(b||N){let x=i.get(v);const y=x!==void 0?x.texture.pmremVersion:0;if(v.isRenderTargetTexture&&v.pmremVersion!==y)return s===null&&(s=new qc(r)),x=b?s.fromEquirectangular(v,x):s.fromCubemap(v,x),x.texture.pmremVersion=v.pmremVersion,i.set(v,x),x.texture;if(x!==void 0)return x.texture;{const w=v.image;return b&&w&&w.height>0||N&&w&&m(w)?(s===null&&(s=new qc(r)),x=b?s.fromEquirectangular(v):s.fromCubemap(v),x.texture.pmremVersion=v.pmremVersion,i.set(v,x),v.addEventListener("dispose",S),x.texture):null}}}return v}function d(v,M){return M===Pd?v.mapping=_o:M===Id&&(v.mapping=Dl),v}function m(v){let M=0;const b=6;for(let N=0;N<b;N++)v[N]!==void 0&&M++;return M===b}function p(v){const M=v.target;M.removeEventListener("dispose",p);const b=e.get(M);b!==void 0&&(e.delete(M),b.dispose())}function S(v){const M=v.target;M.removeEventListener("dispose",S);const b=i.get(M);b!==void 0&&(i.delete(M),b.dispose())}function g(){e=new WeakMap,i=new WeakMap,s!==null&&(s.dispose(),s=null)}return{get:l,dispose:g}}function zC(r){const e={};function i(s){if(e[s]!==void 0)return e[s];const l=r.getExtension(s);return e[s]=l,l}return{has:function(s){return i(s)!==null},init:function(){i("EXT_color_buffer_float"),i("WEBGL_clip_cull_distance"),i("OES_texture_float_linear"),i("EXT_color_buffer_half_float"),i("WEBGL_multisampled_render_to_texture"),i("WEBGL_render_shared_exponent")},get:function(s){const l=i(s);return l===null&&Lc("WebGLRenderer: "+s+" extension not supported."),l}}}function BC(r,e,i,s){const l={},c=new WeakMap,h=new FinalizationRegistry(b=>delete l[b]);function d(b){m(b.target)}function m(b){b.index!==null&&e.remove(b.index);for(const x in b.attributes)e.remove(b.attributes[x]);b.removeEventListener("dispose",d),delete l[b.id],h.unregister(b);const N=c.get(b);N&&(e.remove(N),c.delete(b)),s.releaseStatesOfGeometry(b),b.isInstancedBufferGeometry===!0&&delete b._maxInstanceCount,i.memory.geometries--}function p(b,N){return l[N.id]!==void 0||(N.addEventListener("dispose",d),l[N.id]=new WeakRef(N),h.register(N,N.id,N),i.memory.geometries++),N}function S(b){const N=b.attributes;for(const x in N)e.update(N[x],r.ARRAY_BUFFER)}function g(b){const N=b.index,x=b.attributes.position;let y=0;if(x===void 0)return;const w=N!==null?N.array.length:x.array.length/3-1,P=x.count>=65535?$S:JS,L=new P(Math.ceil(w/3)*6,1),z=L.array;if(N!==null){const E=N.array;y=N.version;for(let D=0,J=0;D<w;D+=3){const F=E[D+0],X=E[D+1],$=E[D+2];z[J++]=F,z[J++]=X,z[J++]=X,z[J++]=$,z[J++]=$,z[J++]=F}}else{y=x.version;for(let E=0,D=0;E<w;E+=3){const J=E+0,F=E+1,X=E+2;z[D++]=J,z[D++]=F,z[D++]=F,z[D++]=X,z[D++]=X,z[D++]=J}}L.version=y;const I=c.get(b);I&&e.remove(I),c.set(b,L)}function v(b){const N=c.get(b);if(N){const x=b.index;x!==null&&N.version<x.version&&g(b)}else g(b);return c.get(b)}function M(){for(const b in l){const N=l[b].deref();N!==void 0&&m(N)}}return{get:p,update:S,getWireframeAttribute:v,dispose:M}}function FC(r,e,i){let s;function l(g){s=g}let c,h;function d(g){c=g.type,h=g.bytesPerElement}function m(g,v){r.drawElements(s,v,c,g*h),i.update(v,s,1)}function p(g,v,M){M!==0&&(r.drawElementsInstanced(s,v,c,g*h,M),i.update(v,s,M))}function S(g,v,M){if(M===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(s,v,0,c,g,0,M);let N=0;for(let x=0;x<M;x++)N+=v[x];i.update(N,s,1)}this.setMode=l,this.setIndex=d,this.render=m,this.renderInstances=p,this.renderMultiDraw=S}function HC(r){const e={geometries:0,textures:0},i={frame:0,calls:0,triangles:0,points:0,lines:0};function s(c,h,d){switch(i.calls++,h){case r.TRIANGLES:i.triangles+=d*(c/3);break;case r.LINES:i.lines+=d*(c/2);break;case r.LINE_STRIP:i.lines+=d*(c-1);break;case r.LINE_LOOP:i.lines+=d*c;break;case r.POINTS:i.points+=d*c;break;default:Fe("WebGLInfo: Unknown draw mode:",h);break}}function l(){i.calls=0,i.triangles=0,i.points=0,i.lines=0}return{memory:e,render:i,programs:null,autoReset:!0,reset:l,update:s}}function GC(r,e,i){const s=new WeakMap,l=new hn;function c(h,d,m){const p=h.morphTargetInfluences,S=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,g=S!==void 0?S.length:0;let v=s.get(d);if(v===void 0||v.count!==g){let F=function(){D.dispose(),s.delete(d),d.removeEventListener("dispose",F)};var M=F;v!==void 0&&v.texture.dispose();const b=d.morphAttributes.position!==void 0,N=d.morphAttributes.normal!==void 0,x=d.morphAttributes.color!==void 0,y=d.morphAttributes.position||[],w=d.morphAttributes.normal||[],P=d.morphAttributes.color||[];let L=0;b===!0&&(L=1),N===!0&&(L=2),x===!0&&(L=3);let z=d.attributes.position.count*L,I=1;z>e.maxTextureSize&&(I=Math.ceil(z/e.maxTextureSize),z=e.maxTextureSize);const E=new Float32Array(z*I*4*g),D=new KS(E,z,I,g);D.type=ra,D.needsUpdate=!0;const J=L*4;for(let X=0;X<g;X++){const $=y[X],lt=w[X],G=P[X],et=z*I*4*X;for(let Y=0;Y<$.count;Y++){const q=Y*J;b===!0&&(l.fromBufferAttribute($,Y),E[et+q+0]=l.x,E[et+q+1]=l.y,E[et+q+2]=l.z,E[et+q+3]=0),N===!0&&(l.fromBufferAttribute(lt,Y),E[et+q+4]=l.x,E[et+q+5]=l.y,E[et+q+6]=l.z,E[et+q+7]=0),x===!0&&(l.fromBufferAttribute(G,Y),E[et+q+8]=l.x,E[et+q+9]=l.y,E[et+q+10]=l.z,E[et+q+11]=G.itemSize===4?l.w:1)}}v={count:g,texture:D,size:new Pe(z,I)},s.set(d,v),d.addEventListener("dispose",F)}if(h.isInstancedMesh===!0&&h.morphTexture!==null)m.getUniforms().setValue(r,"morphTexture",h.morphTexture,i);else{let b=0;for(let x=0;x<p.length;x++)b+=p[x];const N=d.morphTargetsRelative?1:1-b;m.getUniforms().setValue(r,"morphTargetBaseInfluence",N),m.getUniforms().setValue(r,"morphTargetInfluences",p)}m.getUniforms().setValue(r,"morphTargetsTexture",v.texture,i),m.getUniforms().setValue(r,"morphTargetsTextureSize",v.size)}return{update:c}}function VC(r,e,i,s,l){let c=new WeakMap;function h(p){const S=l.render.frame,g=p.geometry,v=e.get(p,g);if(c.get(v)!==S&&(e.update(v),c.set(v,S)),p.isInstancedMesh&&(p.hasEventListener("dispose",m)===!1&&p.addEventListener("dispose",m),c.get(p)!==S&&(i.update(p.instanceMatrix,r.ARRAY_BUFFER),p.instanceColor!==null&&i.update(p.instanceColor,r.ARRAY_BUFFER),c.set(p,S))),p.isSkinnedMesh){const M=p.skeleton;c.get(M)!==S&&(M.update(),c.set(M,S))}return v}function d(){c=new WeakMap}function m(p){const S=p.target;S.removeEventListener("dispose",m),s.releaseStatesOfObject(S),i.remove(S.instanceMatrix),S.instanceColor!==null&&i.remove(S.instanceColor)}return{update:h,dispose:d}}const kC={[wS]:"LINEAR_TONE_MAPPING",[DS]:"REINHARD_TONE_MAPPING",[US]:"CINEON_TONE_MAPPING",[LS]:"ACES_FILMIC_TONE_MAPPING",[PS]:"AGX_TONE_MAPPING",[IS]:"NEUTRAL_TONE_MAPPING",[OS]:"CUSTOM_TONE_MAPPING"};function XC(r,e,i,s,l,c){const h=new la(e,i,{type:r,depthBuffer:l,stencilBuffer:c,samples:s?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let d=null,m=null,p=null;const S=new sr;S.setAttribute("position",new za([-1,3,0,-1,-1,0,3,-1,0],3)),S.setAttribute("uv",new za([0,2,0,0,2,0],2));const g=new z1({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),v=new Ts(S,g),M=new sy(-1,1,1,-1,0,1);let b=null,N=null,x=!1,y,w=null,P=[],L=!1;this.setSize=function(z,I){h.setSize(z,I),d!==null&&d.setSize(z,I),m!==null&&m.setSize(z,I);for(let E=0;E<P.length;E++){const D=P[E];D.setSize&&D.setSize(z,I)}},this.setEffects=function(z){P=z,L=P.length>0&&P[0].isRenderPass===!0;const I=h.width,E=h.height;P.length>0&&d===null&&(d=new la(I,E,{type:ca,depthBuffer:!1,stencilBuffer:!1}),m=new la(I,E,{type:ca,depthBuffer:!1,stencilBuffer:!1}));const D=l===!0&&P.some(J=>J.needsDepthTexture===!0);D!==(h.depthTexture!==null)&&(D===!0&&p===null&&(p=new xo(I,E),c===!0&&(p.format=Ms,p.type=vo)),h.dispose(),h.depthTexture=D?p:null,h.resolveDepthBuffer=D,h.storeMultisampledDepthBuffer=D);for(let J=0;J<P.length;J++){const F=P[J];F.setSize&&F.setSize(I,E),D&&F.needsDepthTexture===!0&&F.setDepthTexture&&F.setDepthTexture(p)}},this.begin=function(z,I){if(x||z.toneMapping===Pa&&P.length===0)return!1;if(w=I,I!==null){const E=I.width,D=I.height;(h.width!==E||h.height!==D)&&this.setSize(E,D)}return L===!1&&z.setRenderTarget(h),y=z.toneMapping,z.toneMapping=Pa,!0},this.hasRenderPass=function(){return L},this.end=function(z,I){z.toneMapping=y,x=!0;let E=h,D=d;for(let J=0;J<P.length;J++){const F=P[J];F.enabled!==!1&&(F.render(z,D,E,I),F.needsSwap!==!1&&(E=D,D=D===d?m:d))}if(b!==z.outputColorSpace||N!==z.toneMapping){b=z.outputColorSpace,N=z.toneMapping,g.defines={},we.getTransfer(b)===Ye&&(g.defines.SRGB_TRANSFER="");const J=kC[N];J&&(g.defines[J]=""),g.needsUpdate=!0}g.uniforms.tDiffuse.value=E.texture,z.setRenderTarget(w),z.render(v,M),w=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){h.dispose(),d!==null&&d.dispose(),m!==null&&m.dispose(),S.dispose(),g.dispose()}}const cy=new Kn,fy=new xo(1,1),hy=new ey(1),dy=new KS,py=new d1,my=new ty,Rx=[],Cx=[],Nx=new Float32Array(16),wx=new Float32Array(9),Dx=new Float32Array(4);function Mo(r,e,i){const s=r[0];if(s<=0||s>0)return r;const l=e*i;let c=Rx[l];if(c===void 0&&(c=new Float32Array(l),Rx[l]=c),e!==0){s.toArray(c,0);for(let h=1,d=0;h!==e;++h)d+=i,r[h].toArray(c,d)}return c}function An(r,e){if(r.length!==e.length)return!1;for(let i=0,s=r.length;i<s;i++)if(r[i]!==e[i])return!1;return!0}function Rn(r,e){for(let i=0,s=e.length;i<s;i++)r[i]=e[i]}function Kc(r,e){let i=Cx[e];i===void 0&&(i=new Int32Array(e),Cx[e]=i);for(let s=0;s!==e;++s)i[s]=r.allocateTextureUnit();return i}function qC(r,e){const i=this.cache;i[0]!==e&&(r.uniform1f(this.addr,e),i[0]=e)}function WC(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(r.uniform2f(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(An(i,e))return;r.uniform2fv(this.addr,e),Rn(i,e)}}function YC(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(r.uniform3f(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else if(e.r!==void 0)(i[0]!==e.r||i[1]!==e.g||i[2]!==e.b)&&(r.uniform3f(this.addr,e.r,e.g,e.b),i[0]=e.r,i[1]=e.g,i[2]=e.b);else{if(An(i,e))return;r.uniform3fv(this.addr,e),Rn(i,e)}}function jC(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(r.uniform4f(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(An(i,e))return;r.uniform4fv(this.addr,e),Rn(i,e)}}function KC(r,e){const i=this.cache,s=e.elements;if(s===void 0){if(An(i,e))return;r.uniformMatrix2fv(this.addr,!1,e),Rn(i,e)}else{if(An(i,s))return;Dx.set(s),r.uniformMatrix2fv(this.addr,!1,Dx),Rn(i,s)}}function ZC(r,e){const i=this.cache,s=e.elements;if(s===void 0){if(An(i,e))return;r.uniformMatrix3fv(this.addr,!1,e),Rn(i,e)}else{if(An(i,s))return;wx.set(s),r.uniformMatrix3fv(this.addr,!1,wx),Rn(i,s)}}function QC(r,e){const i=this.cache,s=e.elements;if(s===void 0){if(An(i,e))return;r.uniformMatrix4fv(this.addr,!1,e),Rn(i,e)}else{if(An(i,s))return;Nx.set(s),r.uniformMatrix4fv(this.addr,!1,Nx),Rn(i,s)}}function JC(r,e){const i=this.cache;i[0]!==e&&(r.uniform1i(this.addr,e),i[0]=e)}function $C(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(r.uniform2i(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(An(i,e))return;r.uniform2iv(this.addr,e),Rn(i,e)}}function t3(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(r.uniform3i(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(An(i,e))return;r.uniform3iv(this.addr,e),Rn(i,e)}}function e3(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(r.uniform4i(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(An(i,e))return;r.uniform4iv(this.addr,e),Rn(i,e)}}function n3(r,e){const i=this.cache;i[0]!==e&&(r.uniform1ui(this.addr,e),i[0]=e)}function i3(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(r.uniform2ui(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(An(i,e))return;r.uniform2uiv(this.addr,e),Rn(i,e)}}function a3(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(r.uniform3ui(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(An(i,e))return;r.uniform3uiv(this.addr,e),Rn(i,e)}}function s3(r,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(r.uniform4ui(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(An(i,e))return;r.uniform4uiv(this.addr,e),Rn(i,e)}}function Zc(r){return r.version===0&&(r.compareFunction=YS,r.needsUpdate=!0),r}function r3(r,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(r.uniform1i(this.addr,l),s[0]=l);let c;this.type===r.SAMPLER_2D_SHADOW?c=Zc(fy):c=cy,i.setTexture2D(e||c,l)}function o3(r,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(r.uniform1i(this.addr,l),s[0]=l),i.setTexture3D(e||py,l)}function l3(r,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(r.uniform1i(this.addr,l),s[0]=l);let c;this.type===r.SAMPLER_CUBE_SHADOW?c=Zc(hy):c=my,i.setTextureCube(e||c,l)}function u3(r,e,i){const s=this.cache,l=i.allocateTextureUnit();s[0]!==l&&(r.uniform1i(this.addr,l),s[0]=l),i.setTexture2DArray(e||dy,l)}function c3(r){switch(r){case 5126:return qC;case 35664:return WC;case 35665:return YC;case 35666:return jC;case 35674:return KC;case 35675:return ZC;case 35676:return QC;case 5124:case 35670:return JC;case 35667:case 35671:return $C;case 35668:case 35672:return t3;case 35669:case 35673:return e3;case 5125:return n3;case 36294:return i3;case 36295:return a3;case 36296:return s3;case 35678:case 36198:case 36298:case 36306:case 35682:return r3;case 35679:case 36299:case 36307:return o3;case 35680:case 36300:case 36308:case 36293:return l3;case 36289:case 36303:case 36311:case 36292:return u3}}function f3(r,e){r.uniform1fv(this.addr,e)}function h3(r,e){const i=Mo(e,this.size,2);r.uniform2fv(this.addr,i)}function d3(r,e){const i=Mo(e,this.size,3);r.uniform3fv(this.addr,i)}function p3(r,e){const i=Mo(e,this.size,4);r.uniform4fv(this.addr,i)}function m3(r,e){const i=Mo(e,this.size,4);r.uniformMatrix2fv(this.addr,!1,i)}function g3(r,e){const i=Mo(e,this.size,9);r.uniformMatrix3fv(this.addr,!1,i)}function _3(r,e){const i=Mo(e,this.size,16);r.uniformMatrix4fv(this.addr,!1,i)}function v3(r,e){r.uniform1iv(this.addr,e)}function x3(r,e){r.uniform2iv(this.addr,e)}function S3(r,e){r.uniform3iv(this.addr,e)}function y3(r,e){r.uniform4iv(this.addr,e)}function M3(r,e){r.uniform1uiv(this.addr,e)}function E3(r,e){r.uniform2uiv(this.addr,e)}function T3(r,e){r.uniform3uiv(this.addr,e)}function b3(r,e){r.uniform4uiv(this.addr,e)}function A3(r,e,i){const s=this.cache,l=e.length,c=Kc(i,l);An(s,c)||(r.uniform1iv(this.addr,c),Rn(s,c));let h;this.type===r.SAMPLER_2D_SHADOW?h=Zc(fy):h=cy;for(let d=0;d!==l;++d)i.setTexture2D(e[d]||h,c[d])}function R3(r,e,i){const s=this.cache,l=e.length,c=Kc(i,l);An(s,c)||(r.uniform1iv(this.addr,c),Rn(s,c));for(let h=0;h!==l;++h)i.setTexture3D(e[h]||py,c[h])}function C3(r,e,i){const s=this.cache,l=e.length,c=Kc(i,l);An(s,c)||(r.uniform1iv(this.addr,c),Rn(s,c));let h;this.type===r.SAMPLER_CUBE_SHADOW?h=Zc(hy):h=my;for(let d=0;d!==l;++d)i.setTextureCube(e[d]||h,c[d])}function N3(r,e,i){const s=this.cache,l=e.length,c=Kc(i,l);An(s,c)||(r.uniform1iv(this.addr,c),Rn(s,c));for(let h=0;h!==l;++h)i.setTexture2DArray(e[h]||dy,c[h])}function w3(r){switch(r){case 5126:return f3;case 35664:return h3;case 35665:return d3;case 35666:return p3;case 35674:return m3;case 35675:return g3;case 35676:return _3;case 5124:case 35670:return v3;case 35667:case 35671:return x3;case 35668:case 35672:return S3;case 35669:case 35673:return y3;case 5125:return M3;case 36294:return E3;case 36295:return T3;case 36296:return b3;case 35678:case 36198:case 36298:case 36306:case 35682:return A3;case 35679:case 36299:case 36307:return R3;case 35680:case 36300:case 36308:case 36293:return C3;case 36289:case 36303:case 36311:case 36292:return N3}}class D3{constructor(e,i,s){this.id=e,this.addr=s,this.cache=[],this.type=i.type,this.setValue=c3(i.type)}}class U3{constructor(e,i,s){this.id=e,this.addr=s,this.cache=[],this.type=i.type,this.size=i.size,this.setValue=w3(i.type)}}class L3{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,i,s){const l=this.seq;for(let c=0,h=l.length;c!==h;++c){const d=l[c];d.setValue(e,i[d.id],s)}}}const op=/(\w+)(\])?(\[|\.)?/g;function Ux(r,e){r.seq.push(e),r.map[e.id]=e}function O3(r,e,i){const s=r.name,l=s.length;for(op.lastIndex=0;;){const c=op.exec(s),h=op.lastIndex;let d=c[1];const m=c[2]==="]",p=c[3];if(m&&(d=d|0),p===void 0||p==="["&&h+2===l){Ux(i,p===void 0?new D3(d,r,e):new U3(d,r,e));break}else{let g=i.map[d];g===void 0&&(g=new L3(d),Ux(i,g)),i=g}}}class Oc{constructor(e,i){this.seq=[],this.map={};const s=e.getProgramParameter(i,e.ACTIVE_UNIFORMS);for(let h=0;h<s;++h){const d=e.getActiveUniform(i,h),m=e.getUniformLocation(i,d.name);O3(d,m,this)}const l=[],c=[];for(const h of this.seq)h.type===e.SAMPLER_2D_SHADOW||h.type===e.SAMPLER_CUBE_SHADOW||h.type===e.SAMPLER_2D_ARRAY_SHADOW?l.push(h):c.push(h);l.length>0&&(this.seq=l.concat(c))}setValue(e,i,s,l){const c=this.map[i];c!==void 0&&c.setValue(e,s,l)}setOptional(e,i,s){const l=i[s];l!==void 0&&this.setValue(e,s,l)}static upload(e,i,s,l){for(let c=0,h=i.length;c!==h;++c){const d=i[c],m=s[d.id];m.needsUpdate!==!1&&d.setValue(e,m.value,l)}}static seqWithValue(e,i){const s=[];for(let l=0,c=e.length;l!==c;++l){const h=e[l];h.id in i&&s.push(h)}return s}}function Lx(r,e,i){const s=r.createShader(e);return r.shaderSource(s,i),r.compileShader(s),s}const P3=37297;let I3=0;function z3(r,e){const i=r.split(`
`),s=[],l=Math.max(e-6,0),c=Math.min(e+6,i.length);for(let h=l;h<c;h++){const d=h+1;s.push(`${d===e?">":" "} ${d}: ${i[h]}`)}return s.join(`
`)}const Ox=new he;function B3(r){we._getMatrix(Ox,we.workingColorSpace,r);const e=`mat3( ${Ox.elements.map(i=>i.toFixed(4))} )`;switch(we.getTransfer(r)){case Gc:return[e,"LinearTransferOETF"];case Ye:return[e,"sRGBTransferOETF"];default:return fe("WebGLProgram: Unsupported color space: ",r),[e,"LinearTransferOETF"]}}function Px(r,e,i){const s=r.getShaderParameter(e,r.COMPILE_STATUS),c=(r.getShaderInfoLog(e)||"").trim();if(s&&c==="")return"";const h=/ERROR: 0:(\d+)/.exec(c);if(h){const d=parseInt(h[1]);return i.toUpperCase()+`

`+c+`

`+z3(r.getShaderSource(e),d)}else return c}function F3(r,e){const i=B3(e);return[`vec4 ${r}( vec4 value ) {`,`	return ${i[1]}( vec4( ${i[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const H3={[wS]:"Linear",[DS]:"Reinhard",[US]:"Cineon",[LS]:"ACESFilmic",[PS]:"AgX",[IS]:"Neutral",[OS]:"Custom"};function G3(r,e){const i=H3[e];return i===void 0?(fe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+r+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+r+"( vec3 color ) { return "+i+"ToneMapping( color ); }"}const Rc=new ft;function V3(){we.getLuminanceCoefficients(Rc);const r=Rc.x.toFixed(4),e=Rc.y.toFixed(4),i=Rc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${r}, ${e}, ${i} );`,"	return dot( weights, rgb );","}"].join(`
`)}function k3(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",r.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(bl).join(`
`)}function X3(r){const e=[];for(const i in r){const s=r[i];s!==!1&&e.push("#define "+i+" "+s)}return e.join(`
`)}function q3(r,e){const i={},s=r.getProgramParameter(e,r.ACTIVE_ATTRIBUTES);for(let l=0;l<s;l++){const c=r.getActiveAttrib(e,l),h=c.name;let d=1;c.type===r.FLOAT_MAT2&&(d=2),c.type===r.FLOAT_MAT3&&(d=3),c.type===r.FLOAT_MAT4&&(d=4),i[h]={type:c.type,location:r.getAttribLocation(e,h),locationSize:d}}return i}function bl(r){return r!==""}function Ix(r,e){const i=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return r.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,i).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function zx(r,e){return r.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const W3=/^[ \t]*#include +<([\w\d./]+)>/gm;function im(r){return r.replace(W3,Y3)}function Y3(r,e){const i=Se[e];if(i===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return im(i)}const j3=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Bx(r){return r.replace(j3,K3)}function K3(r,e,i,s){let l="";for(let c=parseInt(e);c<parseInt(i);c++)l+=s.replace(/\[\s*i\s*\]/g,"[ "+c+" ]").replace(/UNROLLED_LOOP_INDEX/g,c);return l}function Fx(r){let e=`precision ${r.precision} float;
	precision ${r.precision} int;
	precision ${r.precision} sampler2D;
	precision ${r.precision} samplerCube;
	precision ${r.precision} sampler3D;
	precision ${r.precision} sampler2DArray;
	precision ${r.precision} sampler2DShadow;
	precision ${r.precision} samplerCubeShadow;
	precision ${r.precision} sampler2DArrayShadow;
	precision ${r.precision} isampler2D;
	precision ${r.precision} isampler3D;
	precision ${r.precision} isamplerCube;
	precision ${r.precision} isampler2DArray;
	precision ${r.precision} usampler2D;
	precision ${r.precision} usampler3D;
	precision ${r.precision} usamplerCube;
	precision ${r.precision} usampler2DArray;
	`;return r.precision==="highp"?e+=`
#define HIGH_PRECISION`:r.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const Z3={[Cc]:"SHADOWMAP_TYPE_PCF",[Tl]:"SHADOWMAP_TYPE_VSM"};function Q3(r){return Z3[r.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const J3={[Dl]:"ENVMAP_MODE_REFRACTION"};function $3(r){return r.envMap===!1?"ENVMAP_MODE_REFLECTION":J3[r.envMapMode]||"ENVMAP_MODE_REFLECTION"}const tN={[NS]:"ENVMAP_BLENDING_MULTIPLY",[Vb]:"ENVMAP_BLENDING_MIX",[kb]:"ENVMAP_BLENDING_ADD"};function eN(r){return r.envMap===!1?"ENVMAP_BLENDING_NONE":tN[r.combine]||"ENVMAP_BLENDING_NONE"}function nN(r,e,i,s){const l=r.getContext(),c=i.defines;let h=i.vertexShader,d=i.fragmentShader;const m=Q3(i),p=i.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",S=$3(i),g=eN(i),v=k3(i),M=X3(c),b=l.createProgram();let N,x,y=i.glslVersion?"#version "+i.glslVersion+`
`:"";i.isRawShaderMaterial?(N=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M].filter(bl).join(`
`),N.length>0&&(N+=`
`),x=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M].filter(bl).join(`
`),x.length>0&&(x+=`
`)):(N=[Fx(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M,i.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",i.batching?"#define USE_BATCHING":"",i.batchingColor?"#define USE_BATCHING_COLOR":"",i.instancing?"#define USE_INSTANCING":"",i.instancingColor?"#define USE_INSTANCING_COLOR":"",i.instancingMorph?"#define USE_INSTANCING_MORPH":"",i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.map?"#define USE_MAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+S:"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.displacementMap?"#define USE_DISPLACEMENTMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.mapUv?"#define MAP_UV "+i.mapUv:"",i.alphaMapUv?"#define ALPHAMAP_UV "+i.alphaMapUv:"",i.lightMapUv?"#define LIGHTMAP_UV "+i.lightMapUv:"",i.aoMapUv?"#define AOMAP_UV "+i.aoMapUv:"",i.emissiveMapUv?"#define EMISSIVEMAP_UV "+i.emissiveMapUv:"",i.bumpMapUv?"#define BUMPMAP_UV "+i.bumpMapUv:"",i.normalMapUv?"#define NORMALMAP_UV "+i.normalMapUv:"",i.displacementMapUv?"#define DISPLACEMENTMAP_UV "+i.displacementMapUv:"",i.metalnessMapUv?"#define METALNESSMAP_UV "+i.metalnessMapUv:"",i.roughnessMapUv?"#define ROUGHNESSMAP_UV "+i.roughnessMapUv:"",i.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+i.anisotropyMapUv:"",i.clearcoatMapUv?"#define CLEARCOATMAP_UV "+i.clearcoatMapUv:"",i.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+i.clearcoatNormalMapUv:"",i.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+i.clearcoatRoughnessMapUv:"",i.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+i.diffuseRoughnessMapUv:"",i.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+i.iridescenceMapUv:"",i.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+i.iridescenceThicknessMapUv:"",i.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+i.sheenColorMapUv:"",i.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+i.sheenRoughnessMapUv:"",i.specularMapUv?"#define SPECULARMAP_UV "+i.specularMapUv:"",i.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+i.specularColorMapUv:"",i.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+i.specularIntensityMapUv:"",i.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+i.transmissionMapUv:"",i.thicknessMapUv?"#define THICKNESSMAP_UV "+i.thicknessMapUv:"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexNormals?"#define HAS_NORMAL":"",i.vertexColors?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.flatShading?"#define FLAT_SHADED":"",i.skinning?"#define USE_SKINNING":"",i.morphTargets?"#define USE_MORPHTARGETS":"",i.morphNormals&&i.flatShading===!1?"#define USE_MORPHNORMALS":"",i.morphColors?"#define USE_MORPHCOLORS":"",i.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+i.morphTextureStride:"",i.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+i.morphTargetsCount:"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+m:"",i.sizeAttenuation?"#define USE_SIZEATTENUATION":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",i.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(bl).join(`
`),x=[Fx(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M,i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",i.map?"#define USE_MAP":"",i.matcap?"#define USE_MATCAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+p:"",i.envMap?"#define "+S:"",i.envMap?"#define "+g:"",i.envMapPMREM?"#define ENVMAP_MAX_LOD "+i.envMapMaxLod+".0":"",i.envMapPMREM?"#define ENVMAP_SIZE "+i.envMapSize+".0":"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoat?"#define USE_CLEARCOAT":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",i.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",i.dispersion?"#define USE_DISPERSION":"",i.retroreflection?"#define USE_RETROREFLECTION":"",i.iridescence?"#define USE_IRIDESCENCE":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaTest?"#define USE_ALPHATEST":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.sheen?"#define USE_SHEEN":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors||i.instancingColor?"#define USE_COLOR":"",i.vertexAlphas||i.batchingColor?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.gradientMap?"#define USE_GRADIENTMAP":"",i.flatShading?"#define FLAT_SHADED":"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+m:"",i.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",i.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",i.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",i.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",i.toneMapping!==Pa?"#define TONE_MAPPING":"",i.toneMapping!==Pa?Se.tonemapping_pars_fragment:"",i.toneMapping!==Pa?G3("toneMapping",i.toneMapping):"",i.dithering?"#define DITHERING":"",i.opaque?"#define OPAQUE":"",Se.colorspace_pars_fragment,F3("linearToOutputTexel",i.outputColorSpace),V3(),i.useDepthPacking?"#define DEPTH_PACKING "+i.depthPacking:"",`
`].filter(bl).join(`
`)),h=im(h),h=Ix(h,i),h=zx(h,i),d=im(d),d=Ix(d,i),d=zx(d,i),h=Bx(h),d=Bx(d),i.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,N=[v,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+N,x=["#define varying in",i.glslVersion===ex?"":"layout(location = 0) out highp vec4 pc_fragColor;",i.glslVersion===ex?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);const w=y+N+h,P=y+x+d,L=Lx(l,l.VERTEX_SHADER,w),z=Lx(l,l.FRAGMENT_SHADER,P);l.attachShader(b,L),l.attachShader(b,z),i.index0AttributeName!==void 0?l.bindAttribLocation(b,0,i.index0AttributeName):i.hasPositionAttribute===!0&&l.bindAttribLocation(b,0,"position"),l.linkProgram(b);function I(F){if(r.debug.checkShaderErrors){const X=l.getProgramInfoLog(b)||"",$=l.getShaderInfoLog(L)||"",lt=l.getShaderInfoLog(z)||"",G=X.trim(),et=$.trim(),Y=lt.trim();let q=!0,ct=!0;if(l.getProgramParameter(b,l.LINK_STATUS)===!1)if(q=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(l,b,L,z);else{const at=Px(l,L,"vertex"),ht=Px(l,z,"fragment");Fe("WebGLProgram: Shader Error "+l.getError()+" - VALIDATE_STATUS "+l.getProgramParameter(b,l.VALIDATE_STATUS)+`

Material Name: `+F.name+`
Material Type: `+F.type+`

Program Info Log: `+G+`
`+at+`
`+ht)}else G!==""?fe("WebGLProgram: Program Info Log:",G):(et===""||Y==="")&&(ct=!1);ct&&(F.diagnostics={runnable:q,programLog:G,vertexShader:{log:et,prefix:N},fragmentShader:{log:Y,prefix:x}})}l.deleteShader(L),l.deleteShader(z),E=new Oc(l,b),D=q3(l,b)}let E;this.getUniforms=function(){return E===void 0&&I(this),E};let D;this.getAttributes=function(){return D===void 0&&I(this),D};let J=i.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return J===!1&&(J=l.getProgramParameter(b,P3)),J},this.destroy=function(){s.releaseStatesOfProgram(this),l.deleteProgram(b),this.program=void 0},this.type=i.shaderType,this.name=i.shaderName,this.id=I3++,this.cacheKey=e,this.usedTimes=1,this.program=b,this.vertexShader=L,this.fragmentShader=z,this}let iN=0;class aN{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,i,s){const l=this._getShaderCacheForMaterial(e);return l.has(i)===!1&&(l.add(i),i.usedTimes++),l.has(s)===!1&&(l.add(s),s.usedTimes++),this}remove(e){const i=this.materialCache.get(e);for(const s of i)s.usedTimes--,s.usedTimes===0&&this.shaderCache.delete(s.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const i=this.materialCache;let s=i.get(e);return s===void 0&&(s=new Set,i.set(e,s)),s}_getShaderStage(e){const i=this.shaderCache;let s=i.get(e);return s===void 0&&(s=new sN(e),i.set(e,s)),s}}class sN{constructor(e){this.id=iN++,this.code=e,this.usedTimes=0}}function rN(r){return r===nr||r===Bc||r===Fc}function oN(r,e,i,s,l,c){const h=new ZS,d=new aN,m=new Set,p=[],S=new Map,g=s.logarithmicDepthBuffer,v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function M(E){return m.add(E),E===0?"uv":`uv${E}`}function b(E,D,J,F,X,$){const lt=F.fog,G=X.geometry,et=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?F.environment:null,Y=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap,q=e.get(E.envMap||et,Y),ct=v[E.type];let at=s.precision;E.precision!==null&&(at=s.getMaxPrecision(E.precision),at!==E.precision&&fe("WebGLProgram.getParameters:",E.precision,"not supported, using",at,"instead."));const ht=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,yt=ht!==void 0?ht.length:0;let qt=0;G.morphAttributes.position!==void 0&&(qt=1),G.morphAttributes.normal!==void 0&&(qt=2),G.morphAttributes.color!==void 0&&(qt=3);let ee,U,Q,xt;if(ct){const Vt=sa[ct];ee=Vt.vertexShader,U=Vt.fragmentShader}else{ee=E.vertexShader,U=E.fragmentShader;const Vt=d.getVertexShaderStage(E),Ie=d.getFragmentShaderStage(E);d.update(E,Vt,Ie),Q=Vt.id,xt=Ie.id}const Et=r.getRenderTarget(),Tt=r.state.buffers.depth.getReversed(),Gt=X.isInstancedMesh===!0,$t=X.isBatchedMesh===!0,Mt=!!E.map,Nt=!!E.matcap,xe=!!q,ge=xe&&q.isPMREMTexture===!0,Je=!!E.aoMap,Oe=!!E.lightMap,Ce=!!E.bumpMap&&E.wireframe===!1,se=!!E.normalMap,rn=!!E.displacementMap,$e=!!E.emissiveMap,kt=!!E.metalnessMap,ie=!!E.roughnessMap,He=E.anisotropy>0,W=E.clearcoat>0,dn=E.diffuseRoughness>0,Ee=E.dispersion>0,je=E.retroreflectivity>0,Bt=E.iridescence>0,Ke=E.sheen>0,ne=E.transmission>0,le=He&&!!E.anisotropyMap,O=W&&!!E.clearcoatMap,A=W&&!!E.clearcoatNormalMap,nt=W&&!!E.clearcoatRoughnessMap,Rt=dn&&!!E.diffuseRoughnessMap,St=Bt&&!!E.iridescenceMap,Ut=Bt&&!!E.iridescenceThicknessMap,It=Ke&&!!E.sheenColorMap,dt=Ke&&!!E.sheenRoughnessMap,gt=!!E.specularMap,Lt=!!E.specularColorMap,H=!!E.specularIntensityMap,mt=ne&&!!E.transmissionMap,pt=ne&&!!E.thicknessMap,Ot=!!E.gradientMap,Ct=!!E.alphaMap,Pt=E.alphaTest>0,Jt=!!E.alphaHash,ae=!!E.extensions;let At=Pa;E.toneMapped&&(Et===null||Et.isXRRenderTarget===!0)&&(At=r.toneMapping);const Yt=ge?q.isCompressedCubeTexture?q.image[0].mipmaps:q.mipmaps:null,de={shaderID:ct,shaderType:E.type,shaderName:E.name,vertexShader:ee,fragmentShader:U,defines:E.defines,customVertexShaderID:Q,customFragmentShaderID:xt,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:at,batching:$t,batchingColor:$t&&X._colorsTexture!==null,instancing:Gt,instancingColor:Gt&&X.instanceColor!==null,instancingMorph:Gt&&X.morphTexture!==null,outputColorSpace:Et===null?r.outputColorSpace:Et.isXRRenderTarget===!0?Et.texture.colorSpace:we.workingColorSpace,alphaToCoverage:!!E.alphaToCoverage,map:Mt,matcap:Nt,envMap:xe,envMapMode:xe&&q.mapping,envMapPMREM:ge,envMapMaxLod:ge?Yt.length-1:null,envMapSize:ge?Yt[0].width:null,aoMap:Je,lightMap:Oe,bumpMap:Ce,normalMap:se,displacementMap:rn,emissiveMap:$e,normalMapObjectSpace:se&&E.normalMapType===Wb,normalMapTangentSpace:se&&E.normalMapType===tx,packedNormalMap:se&&E.normalMapType===tx&&rN(E.normalMap.format),metalnessMap:kt,roughnessMap:ie,anisotropy:He,anisotropyMap:le,clearcoat:W,clearcoatMap:O,clearcoatNormalMap:A,clearcoatRoughnessMap:nt,diffuseRoughness:dn,diffuseRoughnessMap:Rt,dispersion:Ee,retroreflection:je,iridescence:Bt,iridescenceMap:St,iridescenceThicknessMap:Ut,sheen:Ke,sheenColorMap:It,sheenRoughnessMap:dt,specularMap:gt,specularColorMap:Lt,specularIntensityMap:H,transmission:ne,transmissionMap:mt,thicknessMap:pt,gradientMap:Ot,opaque:E.transparent===!1&&E.blending===Rl&&E.alphaToCoverage===!1,alphaMap:Ct,alphaTest:Pt,alphaHash:Jt,combine:E.combine,mapUv:Mt&&M(E.map.channel),aoMapUv:Je&&M(E.aoMap.channel),lightMapUv:Oe&&M(E.lightMap.channel),bumpMapUv:Ce&&M(E.bumpMap.channel),normalMapUv:se&&M(E.normalMap.channel),displacementMapUv:rn&&M(E.displacementMap.channel),emissiveMapUv:$e&&M(E.emissiveMap.channel),metalnessMapUv:kt&&M(E.metalnessMap.channel),roughnessMapUv:ie&&M(E.roughnessMap.channel),anisotropyMapUv:le&&M(E.anisotropyMap.channel),clearcoatMapUv:O&&M(E.clearcoatMap.channel),clearcoatNormalMapUv:A&&M(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:nt&&M(E.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Rt&&M(E.diffuseRoughnessMap.channel),iridescenceMapUv:St&&M(E.iridescenceMap.channel),iridescenceThicknessMapUv:Ut&&M(E.iridescenceThicknessMap.channel),sheenColorMapUv:It&&M(E.sheenColorMap.channel),sheenRoughnessMapUv:dt&&M(E.sheenRoughnessMap.channel),specularMapUv:gt&&M(E.specularMap.channel),specularColorMapUv:Lt&&M(E.specularColorMap.channel),specularIntensityMapUv:H&&M(E.specularIntensityMap.channel),transmissionMapUv:mt&&M(E.transmissionMap.channel),thicknessMapUv:pt&&M(E.thicknessMap.channel),alphaMapUv:Ct&&M(E.alphaMap.channel),vertexTangents:!!G.attributes.tangent&&(se||He),vertexNormals:!!G.attributes.normal,vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,pointsUvs:X.isPoints===!0&&!!G.attributes.uv&&(Mt||Ct),fog:!!lt,useFog:E.fog===!0,fogExp2:!!lt&&lt.isFogExp2,flatShading:E.wireframe===!1&&(E.flatShading===!0||G.attributes.normal===void 0&&se===!1&&(E.isMeshLambertMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isMeshPhysicalMaterial)),sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:g,reversedDepthBuffer:Tt,skinning:X.isSkinnedMesh===!0,hasPositionAttribute:G.attributes.position!==void 0,morphTargets:G.morphAttributes.position!==void 0,morphNormals:G.morphAttributes.normal!==void 0,morphColors:G.morphAttributes.color!==void 0,morphTargetsCount:yt,morphTextureStride:qt,numSunLights:D.sun.length,numDirLights:D.directional.length,numPointLights:D.point.length,numSpotLights:D.spot.length,numSpotLightMaps:D.spotLightMap.length,numRectAreaLights:D.rectArea.length,numHemiLights:D.hemi.length,numSunLightShadows:D.sunShadowMap.length,numDirLightShadows:D.directionalShadowMap.length,numPointLightShadows:D.pointShadowMap.length,numSpotLightShadows:D.spotShadowMap.length,numSpotLightShadowsWithMaps:D.numSpotLightShadowsWithMaps,numLightProbes:D.numLightProbes,numLightProbeGrids:$.filter(Vt=>Vt.texture!==null).length,numClippingPlanes:c.numPlanes,numClipIntersection:c.numIntersection,dithering:E.dithering,shadowMapEnabled:r.shadowMap.enabled&&J.length>0,shadowMapType:r.shadowMap.type,toneMapping:At,decodeVideoTexture:Mt&&E.map.isVideoTexture===!0&&we.getTransfer(E.map.colorSpace)===Ye,decodeVideoTextureEmissive:$e&&E.emissiveMap.isVideoTexture===!0&&we.getTransfer(E.emissiveMap.colorSpace)===Ye,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===Ua,flipSided:E.side===ai,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:ae&&E.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ae&&E.extensions.multiDraw===!0||$t)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return de.vertexUv1s=m.has(1),de.vertexUv2s=m.has(2),de.vertexUv3s=m.has(3),m.clear(),de}function N(E){const D=[];if(E.shaderID?D.push(E.shaderID):(D.push(E.customVertexShaderID),D.push(E.customFragmentShaderID)),E.defines!==void 0)for(const J in E.defines)D.push(J),D.push(E.defines[J]);return E.isRawShaderMaterial===!1&&(x(D,E),y(D,E),D.push(r.outputColorSpace)),D.push(E.customProgramCacheKey),D.join()}function x(E,D){E.push(D.precision),E.push(D.outputColorSpace),E.push(D.envMapMode),E.push(D.envMapPMREM),E.push(D.envMapMaxLod),E.push(D.envMapSize),E.push(D.mapUv),E.push(D.alphaMapUv),E.push(D.lightMapUv),E.push(D.aoMapUv),E.push(D.bumpMapUv),E.push(D.normalMapUv),E.push(D.displacementMapUv),E.push(D.emissiveMapUv),E.push(D.metalnessMapUv),E.push(D.roughnessMapUv),E.push(D.anisotropyMapUv),E.push(D.clearcoatMapUv),E.push(D.clearcoatNormalMapUv),E.push(D.clearcoatRoughnessMapUv),E.push(D.diffuseRoughnessMapUv),E.push(D.iridescenceMapUv),E.push(D.iridescenceThicknessMapUv),E.push(D.sheenColorMapUv),E.push(D.sheenRoughnessMapUv),E.push(D.specularMapUv),E.push(D.specularColorMapUv),E.push(D.specularIntensityMapUv),E.push(D.transmissionMapUv),E.push(D.thicknessMapUv),E.push(D.combine),E.push(D.fogExp2),E.push(D.sizeAttenuation),E.push(D.morphTargetsCount),E.push(D.numSunLights),E.push(D.numDirLights),E.push(D.numPointLights),E.push(D.numSpotLights),E.push(D.numSpotLightMaps),E.push(D.numHemiLights),E.push(D.numRectAreaLights),E.push(D.numSunLightShadows),E.push(D.numDirLightShadows),E.push(D.numPointLightShadows),E.push(D.numSpotLightShadows),E.push(D.numSpotLightShadowsWithMaps),E.push(D.numLightProbes),E.push(D.numLightProbeGrids),E.push(D.shadowMapType),E.push(D.toneMapping),E.push(D.numClippingPlanes),E.push(D.numClipIntersection),E.push(D.depthPacking)}function y(E,D){h.disableAll(),D.instancing&&h.enable(0),D.instancingColor&&h.enable(1),D.instancingMorph&&h.enable(2),D.matcap&&h.enable(3),D.envMap&&h.enable(4),D.normalMapObjectSpace&&h.enable(5),D.normalMapTangentSpace&&h.enable(6),D.clearcoat&&h.enable(7),D.iridescence&&h.enable(8),D.alphaTest&&h.enable(9),D.vertexColors&&h.enable(10),D.vertexAlphas&&h.enable(11),D.vertexUv1s&&h.enable(12),D.vertexUv2s&&h.enable(13),D.vertexUv3s&&h.enable(14),D.vertexTangents&&h.enable(15),D.anisotropy&&h.enable(16),D.alphaHash&&h.enable(17),D.batching&&h.enable(18),D.dispersion&&h.enable(19),D.retroreflection&&h.enable(24),D.diffuseRoughness&&h.enable(25),D.batchingColor&&h.enable(20),D.gradientMap&&h.enable(21),D.packedNormalMap&&h.enable(22),D.vertexNormals&&h.enable(23),E.push(h.mask),h.disableAll(),D.fog&&h.enable(0),D.useFog&&h.enable(1),D.flatShading&&h.enable(2),D.logarithmicDepthBuffer&&h.enable(3),D.reversedDepthBuffer&&h.enable(4),D.skinning&&h.enable(5),D.morphTargets&&h.enable(6),D.morphNormals&&h.enable(7),D.morphColors&&h.enable(8),D.premultipliedAlpha&&h.enable(9),D.shadowMapEnabled&&h.enable(10),D.doubleSided&&h.enable(11),D.flipSided&&h.enable(12),D.useDepthPacking&&h.enable(13),D.dithering&&h.enable(14),D.transmission&&h.enable(15),D.sheen&&h.enable(16),D.opaque&&h.enable(17),D.pointsUvs&&h.enable(18),D.decodeVideoTexture&&h.enable(19),D.decodeVideoTextureEmissive&&h.enable(20),D.alphaToCoverage&&h.enable(21),D.numLightProbeGrids>0&&h.enable(22),D.hasPositionAttribute&&h.enable(23),E.push(h.mask)}function w(E){const D=v[E.type];let J;if(D){const F=sa[D];J=O1.clone(F.uniforms)}else J=E.uniforms;return J}function P(E,D){let J=S.get(D);return J!==void 0?++J.usedTimes:(J=new nN(r,D,E,l),p.push(J),S.set(D,J)),J}function L(E){if(--E.usedTimes===0){const D=p.indexOf(E);p[D]=p[p.length-1],p.pop(),S.delete(E.cacheKey),E.destroy()}}function z(E){d.remove(E)}function I(){d.dispose()}return{getParameters:b,getProgramCacheKey:N,getUniforms:w,acquireProgram:P,releaseProgram:L,releaseShaderCache:z,programs:p,dispose:I}}function lN(){let r=new WeakMap;function e(h){return r.has(h)}function i(h){let d=r.get(h);return d===void 0&&(d={},r.set(h,d)),d}function s(h){r.delete(h)}function l(h,d,m){r.get(h)[d]=m}function c(){r=new WeakMap}return{has:e,get:i,remove:s,update:l,dispose:c}}function uN(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.material.id!==e.material.id?r.material.id-e.material.id:r.materialVariant!==e.materialVariant?r.materialVariant-e.materialVariant:r.z!==e.z?r.z-e.z:r.id-e.id}function Hx(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.z!==e.z?e.z-r.z:r.id-e.id}function Gx(){const r=[];let e=0;const i=[],s=[],l=[];function c(){e=0,i.length=0,s.length=0,l.length=0}function h(v){let M=0;return v.isInstancedMesh&&(M+=2),v.isSkinnedMesh&&(M+=1),M}function d(v,M,b,N,x,y){let w=r[e];return w===void 0?(w={id:v.id,object:v,geometry:M,material:b,materialVariant:h(v),groupOrder:N,renderOrder:v.renderOrder,z:x,group:y},r[e]=w):(w.id=v.id,w.object=v,w.geometry=M,w.material=b,w.materialVariant=h(v),w.groupOrder=N,w.renderOrder=v.renderOrder,w.z=x,w.group=y),e++,w}function m(v,M,b,N,x,y,w){w.reversedDepth===!0&&(x=-x);const P=d(v,M,b,N,x,y);b.transmission>0?s.push(P):b.transparent===!0?l.push(P):i.push(P)}function p(v,M,b,N,x,y){const w=d(v,M,b,N,x,y);b.transmission>0?s.unshift(w):b.transparent===!0?l.unshift(w):i.unshift(w)}function S(v,M){i.length>1&&i.sort(v||uN),s.length>1&&s.sort(M||Hx),l.length>1&&l.sort(M||Hx)}function g(){for(let v=e,M=r.length;v<M;v++){const b=r[v];if(b.id===null)break;b.id=null,b.object=null,b.geometry=null,b.material=null,b.group=null}}return{opaque:i,transmissive:s,transparent:l,init:c,push:m,unshift:p,finish:g,sort:S}}function cN(){let r=new WeakMap;function e(s,l){const c=r.get(s);let h;return c===void 0?(h=new Gx,r.set(s,[h])):l>=c.length?(h=new Gx,c.push(h)):h=c[l],h}function i(){r=new WeakMap}return{get:e,dispose:i}}function fN(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let i;switch(e.type){case"SunLight":case"DirectionalLight":i={direction:new ft,color:new Ve};break;case"SpotLight":i={position:new ft,direction:new ft,color:new Ve,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":i={position:new ft,color:new Ve,distance:0,decay:0};break;case"HemisphereLight":i={direction:new ft,skyColor:new Ve,groundColor:new Ve};break;case"RectAreaLight":i={color:new Ve,position:new ft,halfWidth:new ft,halfHeight:new ft};break}return r[e.id]=i,i}}}function hN(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let i;switch(e.type){case"SunLight":case"DirectionalLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe};break;case"SpotLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe};break;case"PointLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[e.id]=i,i}}}let dN=0;function pN(r,e){return(e.castShadow?2:0)-(r.castShadow?2:0)+(e.map?1:0)-(r.map?1:0)}function mN(r){const e=new fN,i=hN(),s={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let p=0;p<9;p++)s.probe.push(new ft);const l=new ft,c=new vn,h=new vn;function d(p){let S=0,g=0,v=0;for(let $=0;$<9;$++)s.probe[$].set(0,0,0);let M=0,b=0,N=0,x=0,y=0,w=0,P=0,L=0,z=0,I=0,E=0,D=0,J=0,F=0;p.sort(pN);for(let $=0,lt=p.length;$<lt;$++){const G=p[$],et=G.color,Y=G.intensity,q=G.distance;let ct=null;if(G.shadow&&G.shadow.map&&(G.shadow.map.texture.format===nr?ct=G.shadow.map.texture:ct=G.shadow.map.depthTexture||G.shadow.map.texture),G.isAmbientLight)S+=et.r*Y,g+=et.g*Y,v+=et.b*Y;else if(G.isLightProbe){for(let at=0;at<9;at++)s.probe[at].addScaledVector(G.sh.coefficients[at],Y);F++}else if(G.isSunLight){const at=e.get(G);if(at.color.copy(G.color).multiplyScalar(G.intensity),G.castShadow){const ht=G.shadow,yt=i.get(G);yt.shadowIntensity=ht.intensity,yt.shadowBias=ht.bias,yt.shadowNormalBias=ht.normalBias,yt.shadowRadius=ht.radius,yt.shadowMapSize.copy(ht.mapSize).multiply(ht.getFrameExtents()),s.sunShadow[b]=yt,s.sunShadowMap[b]=ct;const qt=ht.getViewportCount();for(let ee=0;ee<qt;ee++)s.sunShadowMatrix[N+ee]=ht.getMatrix(ee),s.sunShadowCascade[N+ee]=ht._cascadeData[ee];N+=qt,b++}s.sun[M]=at,M++}else if(G.isDirectionalLight){const at=e.get(G);if(at.color.copy(G.color).multiplyScalar(G.intensity),G.castShadow){const ht=G.shadow,yt=i.get(G);yt.shadowIntensity=ht.intensity,yt.shadowBias=ht.bias,yt.shadowNormalBias=ht.normalBias,yt.shadowRadius=ht.radius,yt.shadowMapSize=ht.mapSize,s.directionalShadow[x]=yt,s.directionalShadowMap[x]=ct,s.directionalShadowMatrix[x]=G.shadow.matrix,z++}s.directional[x]=at,x++}else if(G.isSpotLight){const at=e.get(G);at.position.setFromMatrixPosition(G.matrixWorld),at.color.copy(et).multiplyScalar(Y),at.distance=q,at.coneCos=Math.cos(G.angle),at.penumbraCos=Math.cos(G.angle*(1-G.penumbra)),at.decay=G.decay,s.spot[w]=at;const ht=G.shadow;if(G.map&&(s.spotLightMap[D]=G.map,D++,ht.updateMatrices(G),G.castShadow&&J++),s.spotLightMatrix[w]=ht.matrix,G.castShadow){const yt=i.get(G);yt.shadowIntensity=ht.intensity,yt.shadowBias=ht.bias,yt.shadowNormalBias=ht.normalBias,yt.shadowRadius=ht.radius,yt.shadowMapSize=ht.mapSize,s.spotShadow[w]=yt,s.spotShadowMap[w]=ct,E++}w++}else if(G.isRectAreaLight){const at=e.get(G);at.color.copy(et).multiplyScalar(Y),at.halfWidth.set(G.width*.5,0,0),at.halfHeight.set(0,G.height*.5,0),s.rectArea[P]=at,P++}else if(G.isPointLight){const at=e.get(G);if(at.color.copy(G.color).multiplyScalar(G.intensity),at.distance=G.distance,at.decay=G.decay,G.castShadow){const ht=G.shadow,yt=i.get(G);yt.shadowIntensity=ht.intensity,yt.shadowBias=ht.bias,yt.shadowNormalBias=ht.normalBias,yt.shadowRadius=ht.radius,yt.shadowMapSize=ht.mapSize,yt.shadowCameraNear=ht.camera.near,yt.shadowCameraFar=ht.camera.far,s.pointShadow[y]=yt,s.pointShadowMap[y]=ct,s.pointShadowMatrix[y]=G.shadow.matrix,I++}s.point[y]=at,y++}else if(G.isHemisphereLight){const at=e.get(G);at.skyColor.copy(G.color).multiplyScalar(Y),at.groundColor.copy(G.groundColor).multiplyScalar(Y),s.hemi[L]=at,L++}}P>0&&(r.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=Xt.LTC_FLOAT_1,s.rectAreaLTC2=Xt.LTC_FLOAT_2):(s.rectAreaLTC1=Xt.LTC_HALF_1,s.rectAreaLTC2=Xt.LTC_HALF_2)),s.ambient[0]=S,s.ambient[1]=g,s.ambient[2]=v;const X=s.hash;(X.sunLength!==M||X.directionalLength!==x||X.pointLength!==y||X.spotLength!==w||X.rectAreaLength!==P||X.hemiLength!==L||X.numSunShadows!==b||X.numDirectionalShadows!==z||X.numPointShadows!==I||X.numSpotShadows!==E||X.numSpotMaps!==D||X.numLightProbes!==F)&&(s.sun.length=M,s.directional.length=x,s.spot.length=w,s.rectArea.length=P,s.point.length=y,s.hemi.length=L,s.sunShadow.length=b,s.sunShadowMap.length=b,s.sunShadowMatrix.length=N,s.sunShadowCascade.length=N,s.directionalShadow.length=z,s.directionalShadowMap.length=z,s.directionalShadowMatrix.length=z,s.pointShadow.length=I,s.pointShadowMap.length=I,s.pointShadowMatrix.length=I,s.spotShadow.length=E,s.spotShadowMap.length=E,s.spotLightMatrix.length=E+D-J,s.spotLightMap.length=D,s.numSpotLightShadowsWithMaps=J,s.numLightProbes=F,X.sunLength=M,X.directionalLength=x,X.pointLength=y,X.spotLength=w,X.rectAreaLength=P,X.hemiLength=L,X.numSunShadows=b,X.numDirectionalShadows=z,X.numPointShadows=I,X.numSpotShadows=E,X.numSpotMaps=D,X.numLightProbes=F,s.version=dN++)}function m(p,S){let g=0,v=0,M=0,b=0,N=0,x=0;const y=S.matrixWorldInverse;for(let w=0,P=p.length;w<P;w++){const L=p[w];if(L.isSunLight){const z=s.sun[g];z.direction.setFromMatrixPosition(L.matrixWorld),z.direction.transformDirection(y),g++}else if(L.isDirectionalLight){const z=s.directional[v];z.direction.setFromMatrixPosition(L.matrixWorld),l.setFromMatrixPosition(L.target.matrixWorld),z.direction.sub(l),z.direction.transformDirection(y),v++}else if(L.isSpotLight){const z=s.spot[b];z.position.setFromMatrixPosition(L.matrixWorld),z.position.applyMatrix4(y),z.direction.setFromMatrixPosition(L.matrixWorld),l.setFromMatrixPosition(L.target.matrixWorld),z.direction.sub(l),z.direction.transformDirection(y),b++}else if(L.isRectAreaLight){const z=s.rectArea[N];z.position.setFromMatrixPosition(L.matrixWorld),z.position.applyMatrix4(y),h.identity(),c.copy(L.matrixWorld),c.premultiply(y),h.extractRotation(c),z.halfWidth.set(L.width*.5,0,0),z.halfHeight.set(0,L.height*.5,0),z.halfWidth.applyMatrix4(h),z.halfHeight.applyMatrix4(h),N++}else if(L.isPointLight){const z=s.point[M];z.position.setFromMatrixPosition(L.matrixWorld),z.position.applyMatrix4(y),M++}else if(L.isHemisphereLight){const z=s.hemi[x];z.direction.setFromMatrixPosition(L.matrixWorld),z.direction.transformDirection(y),x++}}}return{setup:d,setupView:m,state:s}}function Vx(r){const e=new mN(r),i=[],s=[],l=[];function c(g){S.camera=g,i.length=0,s.length=0,l.length=0}function h(g){g.isLightProbeGrid?l.push(g):i.push(g)}function d(g){s.push(g)}function m(){e.setup(i),l.sort((g,v)=>g.priority-v.priority||g.id-v.id)}function p(g){e.setupView(i,g)}const S={lightsArray:i,shadowsArray:s,lightProbeGridArray:l,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:c,state:S,setupLights:m,setupLightsView:p,pushLight:h,pushShadow:d}}function gN(r){let e=new WeakMap;function i(l,c=0){const h=e.get(l);let d;return h===void 0?(d=new Vx(r),e.set(l,[d])):c>=h.length?(d=new Vx(r),h.push(d)):d=h[c],d}function s(){e=new WeakMap}return{get:i,dispose:s}}const _N=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,vN=`uniform sampler2D shadow_pass;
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
}`,xN=[new ft(1,0,0),new ft(-1,0,0),new ft(0,1,0),new ft(0,-1,0),new ft(0,0,1),new ft(0,0,-1)],SN=[new ft(0,-1,0),new ft(0,-1,0),new ft(0,0,1),new ft(0,0,-1),new ft(0,-1,0),new ft(0,-1,0)],kx=new vn,El=new ft,lp=new ft;function yN(r,e,i){let s=new Xc;const l=new Pe,c=new Pe,h=new hn,d=new B1,m=new F1,p={},S=i.maxTextureSize,g={[er]:ai,[ai]:er,[Ua]:Ua},v=new bs({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Pe},radius:{value:4}},vertexShader:_N,fragmentShader:vN}),M=v.clone();M.defines.HORIZONTAL_PASS=1;const b=new sr;b.setAttribute("position",new tr(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const N=new Ts(b,v),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Cc;let y=this.type;this.render=function(I,E,D){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||I.length===0)return;this.type===Eb&&(fe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Cc);const J=r.getRenderTarget(),F=r.getActiveCubeFace(),X=r.getActiveMipmapLevel(),$=r.state;$.setBlending(ho),$.buffers.depth.getReversed()===!0?$.buffers.color.setClear(0,0,0,0):$.buffers.color.setClear(1,1,1,1),$.buffers.depth.setTest(!0),$.setScissorTest(!1);const lt=y!==this.type;lt&&E.traverse(function(G){G.material&&(Array.isArray(G.material)?G.material.forEach(et=>et.needsUpdate=!0):G.material.needsUpdate=!0)});for(let G=0,et=I.length;G<et;G++){const Y=I[G],q=Y.shadow;if(q===void 0){fe("WebGLShadowMap:",Y,"has no shadow.");continue}if(q.autoUpdate===!1&&q.needsUpdate===!1)continue;l.copy(q.mapSize);const ct=q.getFrameExtents();l.multiply(ct),c.copy(q.mapSize),(l.x>S||l.y>S)&&(l.x>S&&(c.x=Math.floor(S/ct.x),l.x=c.x*ct.x,q.mapSize.x=c.x),l.y>S&&(c.y=Math.floor(S/ct.y),l.y=c.y*ct.y,q.mapSize.y=c.y));const at=r.state.buffers.depth.getReversed();if(q.camera._reversedDepth=at,q.map===null||lt===!0){if(q.map!==null&&(q.map.depthTexture!==null&&(q.map.depthTexture.dispose(),q.map.depthTexture=null),q.map.dispose()),this.type===Tl){if(Y.isPointLight){fe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}q.map=new la(l.x,l.y,{format:nr,type:ca,minFilter:ii,magFilter:ii,generateMipmaps:!1}),q.map.texture.name=Y.name+".shadowMap",q.map.depthTexture=new xo(l.x,l.y,ra),q.map.depthTexture.name=Y.name+".shadowMapDepth",q.map.depthTexture.format=Es,q.map.depthTexture.compareFunction=null,q.map.depthTexture.minFilter=Hn,q.map.depthTexture.magFilter=Hn}else Y.isPointLight?(q.map=new Em(l.x),q.map.depthTexture=new ey(l.x,ua)):(q.map=new la(l.x,l.y),q.map.depthTexture=new xo(l.x,l.y,ua)),q.map.depthTexture.name=Y.name+".shadowMap",q.map.depthTexture.format=Es,this.type===Cc?(q.map.depthTexture.compareFunction=at?WS:qS,q.map.depthTexture.minFilter=ii,q.map.depthTexture.magFilter=ii):(q.map.depthTexture.compareFunction=null,q.map.depthTexture.minFilter=Hn,q.map.depthTexture.magFilter=Hn);q.camera.updateProjectionMatrix()}q.map.isWebGLCubeRenderTarget!==!0&&(q.map.width!==l.x||q.map.height!==l.y)&&q.map.setSize(l.x,l.y);const ht=q.map.isWebGLCubeRenderTarget?6:q.getViewportCount();Y.isPointLight!==!0&&q.updateMatrices(Y,D);const yt=(q.camera.layers.mask&4294967294)!==0?q.camera.layers:D.layers;for(let qt=0;qt<ht;qt++){const ee=q.getCamera(qt);if(Y.isPointLight){const U=q.camera,Q=q.matrix,xt=Y.distance||U.far;xt!==U.far&&(U.far=xt,U.updateProjectionMatrix()),El.setFromMatrixPosition(Y.matrixWorld),U.position.copy(El),lp.copy(U.position),lp.add(xN[qt]),U.up.copy(SN[qt]),U.lookAt(lp),U.updateMatrixWorld(),Q.makeTranslation(-El.x,-El.y,-El.z),kx.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),q._frustum.setFromProjectionMatrix(kx,U.coordinateSystem,U.reversedDepth)}if(q.map.isWebGLCubeRenderTarget)r.setRenderTarget(q.map,qt),r.clear();else{qt===0&&(r.setRenderTarget(q.map),r.clear());const U=q.getViewport(qt);h.set(c.x*U.x,c.y*U.y,c.x*U.z,c.y*U.w),$.viewport(h)}s=q.getFrustum(qt),L(E,D,ee,Y,yt,this.type)}q.isPointLightShadow!==!0&&this.type===Tl&&w(q,D),q.needsUpdate=!1}y=this.type,x.needsUpdate=!1,r.setRenderTarget(J,F,X)};function w(I,E){const D=e.update(N);v.defines.VSM_SAMPLES!==I.blurSamples&&(v.defines.VSM_SAMPLES=I.blurSamples,M.defines.VSM_SAMPLES=I.blurSamples,v.needsUpdate=!0,M.needsUpdate=!0),I.mapPass===null?I.mapPass=new la(l.x,l.y,{format:nr,type:ca}):(I.mapPass.width!==I.map.width||I.mapPass.height!==I.map.height)&&I.mapPass.setSize(I.map.width,I.map.height),v.uniforms.shadow_pass.value=I.map.depthTexture,v.uniforms.resolution.value.set(I.map.width,I.map.height),v.uniforms.radius.value=I.radius,r.setRenderTarget(I.mapPass),r.clear(),r.renderBufferDirect(E,null,D,v,N,null),M.uniforms.shadow_pass.value=I.mapPass.texture,M.uniforms.resolution.value.set(I.map.width,I.map.height),M.uniforms.radius.value=I.radius,r.setRenderTarget(I.map),r.clear(),r.renderBufferDirect(E,null,D,M,N,null)}function P(I,E,D,J){let F=null;const X=D.isPointLight===!0?I.customDistanceMaterial:I.customDepthMaterial;if(X!==void 0)F=X;else if(F=D.isPointLight===!0?m:d,r.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){const $=F.uuid,lt=E.uuid;let G=p[$];G===void 0&&(G={},p[$]=G);let et=G[lt];et===void 0&&(et=F.clone(),G[lt]=et,E.addEventListener("dispose",z)),F=et}if(F.visible=E.visible,F.wireframe=E.wireframe,J===Tl?F.side=E.shadowSide!==null?E.shadowSide:E.side:F.side=E.shadowSide!==null?E.shadowSide:g[E.side],F.alphaMap=E.alphaMap,F.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,F.map=E.map,F.clipShadows=E.clipShadows,F.clippingPlanes=E.clippingPlanes,F.clipIntersection=E.clipIntersection,F.displacementMap=E.displacementMap,F.displacementScale=E.displacementScale,F.displacementBias=E.displacementBias,F.wireframeLinewidth=E.wireframeLinewidth,F.linewidth=E.linewidth,D.isPointLight===!0&&F.isMeshDistanceMaterial===!0){const $=r.properties.get(F);$.light=D}return F}function L(I,E,D,J,F,X){if(I.visible===!1)return;if(I.layers.test(F)&&(I.isMesh||I.isLine||I.isPoints)&&(I.castShadow||I.receiveShadow&&X===Tl)&&(!I.frustumCulled||I.intersectsFrustum(s))){I.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,I.matrixWorld);const G=e.update(I),et=I.material;if(Array.isArray(et)){const Y=G.groups;for(let q=0,ct=Y.length;q<ct;q++){const at=Y[q],ht=et[at.materialIndex];if(ht&&ht.visible){const yt=P(I,ht,J,X);I.onBeforeShadow(r,I,E,D,G,yt,at),r.renderBufferDirect(D,null,G,yt,I,at),I.onAfterShadow(r,I,E,D,G,yt,at)}}}else if(et.visible){const Y=P(I,et,J,X);I.onBeforeShadow(r,I,E,D,G,Y,null),r.renderBufferDirect(D,null,G,Y,I,null),I.onAfterShadow(r,I,E,D,G,Y,null)}}const lt=I.children;for(let G=0,et=lt.length;G<et;G++)L(lt[G],E,D,J,F,X)}function z(I){I.target.removeEventListener("dispose",z);for(const D in p){const J=p[D],F=I.target.uuid;F in J&&(J[F].dispose(),delete J[F])}}}function MN(r,e){function i(){let H=!1;const mt=new hn;let pt=null;const Ot=new hn(0,0,0,0);return{setMask:function(Ct){pt!==Ct&&!H&&(r.colorMask(Ct,Ct,Ct,Ct),pt=Ct)},setLocked:function(Ct){H=Ct},setClear:function(Ct,Pt,Jt,ae,At){At===!0&&(Ct*=ae,Pt*=ae,Jt*=ae),mt.set(Ct,Pt,Jt,ae),Ot.equals(mt)===!1&&(r.clearColor(Ct,Pt,Jt,ae),Ot.copy(mt))},reset:function(){H=!1,pt=null,Ot.set(-1,0,0,0)}}}function s(){let H=!1,mt=!1,pt=null,Ot=null,Ct=null;return{setReversed:function(Pt){if(mt!==Pt){const Jt=e.get("EXT_clip_control");Pt?Jt.clipControlEXT(Jt.LOWER_LEFT_EXT,Jt.ZERO_TO_ONE_EXT):Jt.clipControlEXT(Jt.LOWER_LEFT_EXT,Jt.NEGATIVE_ONE_TO_ONE_EXT),mt=Pt;const ae=Ct;Ct=null,this.setClear(ae)}},getReversed:function(){return mt},setTest:function(Pt){Pt?Tt(r.DEPTH_TEST):Gt(r.DEPTH_TEST)},setMask:function(Pt){pt!==Pt&&!H&&(r.depthMask(Pt),pt=Pt)},setFunc:function(Pt){if(mt&&(Pt=i1[Pt]),Ot!==Pt){switch(Pt){case gp:r.depthFunc(r.NEVER);break;case _p:r.depthFunc(r.ALWAYS);break;case vp:r.depthFunc(r.LESS);break;case wl:r.depthFunc(r.LEQUAL);break;case xp:r.depthFunc(r.EQUAL);break;case Sp:r.depthFunc(r.GEQUAL);break;case yp:r.depthFunc(r.GREATER);break;case Mp:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}Ot=Pt}},setLocked:function(Pt){H=Pt},setClear:function(Pt){Ct!==Pt&&(Ct=Pt,mt&&(Pt=1-Pt),r.clearDepth(Pt))},reset:function(){H=!1,pt=null,Ot=null,Ct=null,mt=!1}}}function l(){let H=!1,mt=null,pt=null,Ot=null,Ct=null,Pt=null,Jt=null,ae=null,At=null;return{setTest:function(Yt){H||(Yt?Tt(r.STENCIL_TEST):Gt(r.STENCIL_TEST))},setMask:function(Yt){mt!==Yt&&!H&&(r.stencilMask(Yt),mt=Yt)},setFunc:function(Yt,de,Vt){(pt!==Yt||Ot!==de||Ct!==Vt)&&(r.stencilFunc(Yt,de,Vt),pt=Yt,Ot=de,Ct=Vt)},setOp:function(Yt,de,Vt){(Pt!==Yt||Jt!==de||ae!==Vt)&&(r.stencilOp(Yt,de,Vt),Pt=Yt,Jt=de,ae=Vt)},setLocked:function(Yt){H=Yt},setClear:function(Yt){At!==Yt&&(r.clearStencil(Yt),At=Yt)},reset:function(){H=!1,mt=null,pt=null,Ot=null,Ct=null,Pt=null,Jt=null,ae=null,At=null}}}const c=new i,h=new s,d=new l;let m={};const p=new WeakMap;let S={},g={},v={},M=new WeakMap,b=[],N=null,x=!1,y=null,w=null,P=null,L=null,z=null,I=null,E=null,D=new Ve(0,0,0),J=0,F=!1,X=null,$=null,lt=null,G=null,et=null;const Y=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let q=!1,ct=0;const at=r.getParameter(r.VERSION);at.indexOf("WebGL")!==-1?(ct=parseFloat(/^WebGL (\d)/.exec(at)[1]),q=ct>=1):at.indexOf("OpenGL ES")!==-1&&(ct=parseFloat(/^OpenGL ES (\d)/.exec(at)[1]),q=ct>=2);let ht=null,yt={};const qt=r.getParameter(r.SCISSOR_BOX),ee=r.getParameter(r.VIEWPORT),U=new hn().fromArray(qt),Q=new hn().fromArray(ee);function xt(H,mt,pt,Ot){const Ct=new Uint8Array(4),Pt=r.createTexture();r.bindTexture(H,Pt),r.texParameteri(H,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(H,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let Jt=0;Jt<pt;Jt++)H===r.TEXTURE_3D||H===r.TEXTURE_2D_ARRAY?r.texImage3D(mt,0,r.RGBA,1,1,Ot,0,r.RGBA,r.UNSIGNED_BYTE,Ct):r.texImage2D(mt+Jt,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,Ct);return Pt}const Et={};Et[r.TEXTURE_2D]=xt(r.TEXTURE_2D,r.TEXTURE_2D,1),Et[r.TEXTURE_CUBE_MAP]=xt(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),Et[r.TEXTURE_2D_ARRAY]=xt(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),Et[r.TEXTURE_3D]=xt(r.TEXTURE_3D,r.TEXTURE_3D,1,1),c.setClear(0,0,0,1),h.setClear(1),d.setClear(0),Tt(r.DEPTH_TEST),h.setFunc(wl),Ce(!1),se(Zv),Tt(r.CULL_FACE),Je(ho);function Tt(H){S[H]!==!0&&(r.enable(H),S[H]=!0)}function Gt(H){S[H]!==!1&&(r.disable(H),S[H]=!1)}function $t(H,mt){return v[H]!==mt?(r.bindFramebuffer(H,mt),v[H]=mt,H===r.DRAW_FRAMEBUFFER&&(v[r.FRAMEBUFFER]=mt),H===r.FRAMEBUFFER&&(v[r.DRAW_FRAMEBUFFER]=mt),!0):!1}function Mt(H,mt){let pt=b,Ot=!1;if(H){pt=M.get(mt),pt===void 0&&(pt=[],M.set(mt,pt));const Ct=H.textures;if(pt.length!==Ct.length||pt[0]!==r.COLOR_ATTACHMENT0){for(let Pt=0,Jt=Ct.length;Pt<Jt;Pt++)pt[Pt]=r.COLOR_ATTACHMENT0+Pt;pt.length=Ct.length,Ot=!0}}else pt[0]!==r.BACK&&(pt[0]=r.BACK,Ot=!0);Ot&&r.drawBuffers(pt)}function Nt(H){return N!==H?(r.useProgram(H),N=H,!0):!1}const xe={[lo]:r.FUNC_ADD,[bb]:r.FUNC_SUBTRACT,[Ab]:r.FUNC_REVERSE_SUBTRACT};xe[Rb]=r.MIN,xe[Cb]=r.MAX;const ge={[Nb]:r.ZERO,[wb]:r.ONE,[Db]:r.SRC_COLOR,[RS]:r.SRC_ALPHA,[zb]:r.SRC_ALPHA_SATURATE,[Pb]:r.DST_COLOR,[Lb]:r.DST_ALPHA,[Ub]:r.ONE_MINUS_SRC_COLOR,[CS]:r.ONE_MINUS_SRC_ALPHA,[Ib]:r.ONE_MINUS_DST_COLOR,[Ob]:r.ONE_MINUS_DST_ALPHA,[Bb]:r.CONSTANT_COLOR,[Fb]:r.ONE_MINUS_CONSTANT_COLOR,[Hb]:r.CONSTANT_ALPHA,[Gb]:r.ONE_MINUS_CONSTANT_ALPHA};function Je(H,mt,pt,Ot,Ct,Pt,Jt,ae,At,Yt){if(H===ho){x===!0&&(Gt(r.BLEND),x=!1);return}if(x===!1&&(Tt(r.BLEND),x=!0),H!==Tb){if(H!==y||Yt!==F){if((w!==lo||z!==lo)&&(r.blendEquation(r.FUNC_ADD),w=lo,z=lo),Yt)switch(H){case Rl:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Qv:r.blendFunc(r.ONE,r.ONE);break;case Jv:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case $v:r.blendFuncSeparate(r.DST_COLOR,r.ONE_MINUS_SRC_ALPHA,r.ZERO,r.ONE);break;default:Fe("WebGLState: Invalid blending: ",H);break}else switch(H){case Rl:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Qv:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE,r.ONE,r.ONE);break;case Jv:Fe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case $v:Fe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Fe("WebGLState: Invalid blending: ",H);break}P=null,L=null,I=null,E=null,D.set(0,0,0),J=0,y=H,F=Yt}return}Ct=Ct||mt,Pt=Pt||pt,Jt=Jt||Ot,(mt!==w||Ct!==z)&&(r.blendEquationSeparate(xe[mt],xe[Ct]),w=mt,z=Ct),(pt!==P||Ot!==L||Pt!==I||Jt!==E)&&(r.blendFuncSeparate(ge[pt],ge[Ot],ge[Pt],ge[Jt]),P=pt,L=Ot,I=Pt,E=Jt),(ae.equals(D)===!1||At!==J)&&(r.blendColor(ae.r,ae.g,ae.b,At),D.copy(ae),J=At),y=H,F=!1}function Oe(H,mt){H.side===Ua?Gt(r.CULL_FACE):Tt(r.CULL_FACE);let pt=H.side===ai;mt&&(pt=!pt),Ce(pt),H.blending===Rl&&H.transparent===!1?Je(ho):Je(H.blending,H.blendEquation,H.blendSrc,H.blendDst,H.blendEquationAlpha,H.blendSrcAlpha,H.blendDstAlpha,H.blendColor,H.blendAlpha,H.premultipliedAlpha),h.setFunc(H.depthFunc),h.setTest(H.depthTest),h.setMask(H.depthWrite),c.setMask(H.colorWrite);const Ot=H.stencilWrite;d.setTest(Ot),Ot&&(d.setMask(H.stencilWriteMask),d.setFunc(H.stencilFunc,H.stencilRef,H.stencilFuncMask),d.setOp(H.stencilFail,H.stencilZFail,H.stencilZPass)),$e(H.polygonOffset,H.polygonOffsetFactor,H.polygonOffsetUnits),H.alphaToCoverage===!0?Tt(r.SAMPLE_ALPHA_TO_COVERAGE):Gt(r.SAMPLE_ALPHA_TO_COVERAGE)}function Ce(H){X!==H&&(H?r.frontFace(r.CW):r.frontFace(r.CCW),X=H)}function se(H){H!==yb?(Tt(r.CULL_FACE),H!==$&&(H===Zv?r.cullFace(r.BACK):H===Mb?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):Gt(r.CULL_FACE),$=H}function rn(H){H!==lt&&(q&&r.lineWidth(H),lt=H)}function $e(H,mt,pt){H?(Tt(r.POLYGON_OFFSET_FILL),(G!==mt||et!==pt)&&(G=mt,et=pt,h.getReversed()&&(mt=-mt,pt=-pt),r.polygonOffset(mt,pt))):Gt(r.POLYGON_OFFSET_FILL)}function kt(H){H?Tt(r.SCISSOR_TEST):Gt(r.SCISSOR_TEST)}function ie(H){H===void 0&&(H=r.TEXTURE0+Y-1),ht!==H&&(r.activeTexture(H),ht=H)}function He(H,mt,pt){pt===void 0&&(ht===null?pt=r.TEXTURE0+Y-1:pt=ht);let Ot=yt[pt];Ot===void 0&&(Ot={type:void 0,texture:void 0},yt[pt]=Ot),(Ot.type!==H||Ot.texture!==mt)&&(ht!==pt&&(r.activeTexture(pt),ht=pt),r.bindTexture(H,mt||Et[H]),Ot.type=H,Ot.texture=mt)}function W(){const H=yt[ht];H!==void 0&&H.type!==void 0&&(r.bindTexture(H.type,null),H.type=void 0,H.texture=void 0)}function dn(){try{r.compressedTexImage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function Ee(){try{r.compressedTexImage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function je(){try{r.texSubImage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function Bt(){try{r.texSubImage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function Ke(){try{r.compressedTexSubImage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function ne(){try{r.compressedTexSubImage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function le(){try{r.texStorage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function O(){try{r.texStorage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function A(){try{r.texImage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function nt(){try{r.texImage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function Rt(H){return g[H]!==void 0?g[H]:r.getParameter(H)}function St(H,mt){g[H]!==mt&&(r.pixelStorei(H,mt),g[H]=mt)}function Ut(H){U.equals(H)===!1&&(r.scissor(H.x,H.y,H.z,H.w),U.copy(H))}function It(H){Q.equals(H)===!1&&(r.viewport(H.x,H.y,H.z,H.w),Q.copy(H))}function dt(H,mt){let pt=p.get(mt);pt===void 0&&(pt=new WeakMap,p.set(mt,pt));let Ot=pt.get(H);Ot===void 0&&(Ot=r.getUniformBlockIndex(mt,H.name),r.uniformBlockBinding(mt,Ot,Ot),pt.set(H,Ot))}function gt(H,mt,pt){const Ct=p.get(mt).get(H);m[Ct]!==pt&&(r.bindBufferBase(r.UNIFORM_BUFFER,Ct,pt),m[Ct]=pt)}function Lt(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),h.setReversed(!1),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),r.pixelStorei(r.PACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,r.BROWSER_DEFAULT_WEBGL),r.pixelStorei(r.PACK_ROW_LENGTH,0),r.pixelStorei(r.PACK_SKIP_PIXELS,0),r.pixelStorei(r.PACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_ROW_LENGTH,0),r.pixelStorei(r.UNPACK_IMAGE_HEIGHT,0),r.pixelStorei(r.UNPACK_SKIP_PIXELS,0),r.pixelStorei(r.UNPACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_SKIP_IMAGES,0),S={},g={},ht=null,yt={},v={},m={},M=new WeakMap,b=[],N=null,x=!1,y=null,w=null,P=null,L=null,z=null,I=null,E=null,D=new Ve(0,0,0),J=0,F=!1,X=null,$=null,lt=null,G=null,et=null,U.set(0,0,r.canvas.width,r.canvas.height),Q.set(0,0,r.canvas.width,r.canvas.height),c.reset(),h.reset(),d.reset()}return{buffers:{color:c,depth:h,stencil:d},enable:Tt,disable:Gt,bindFramebuffer:$t,drawBuffers:Mt,useProgram:Nt,setBlending:Je,setMaterial:Oe,setFlipSided:Ce,setCullFace:se,setLineWidth:rn,setPolygonOffset:$e,setScissorTest:kt,activeTexture:ie,bindTexture:He,unbindTexture:W,compressedTexImage2D:dn,compressedTexImage3D:Ee,texImage2D:A,texImage3D:nt,pixelStorei:St,getParameter:Rt,updateUBOMapping:dt,uniformBlockBinding:gt,texStorage2D:le,texStorage3D:O,texSubImage2D:je,texSubImage3D:Bt,compressedTexSubImage2D:Ke,compressedTexSubImage3D:ne,scissor:Ut,viewport:It,reset:Lt}}function EN(r,e,i,s,l,c,h){const d=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,m=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),p=new Pe,S=new WeakMap,g=new Set;let v;const M=new WeakMap,b=new Set,N=new FinalizationRegistry(O=>b.delete(O));let x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(O,A){return x?new OffscreenCanvas(O,A):kc("canvas")}function w(O,A,nt){let Rt=1;const St=le(O);if((St.width>nt||St.height>nt)&&(Rt=nt/Math.max(St.width,St.height)),Rt<1)if(typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&O instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&O instanceof ImageBitmap||typeof VideoFrame<"u"&&O instanceof VideoFrame){const Ut=Math.floor(Rt*St.width),It=Math.floor(Rt*St.height);v===void 0&&(v=y(Ut,It));const dt=A?y(Ut,It):v;return dt.width=Ut,dt.height=It,dt.getContext("2d").drawImage(O,0,0,Ut,It),fe("WebGLRenderer: Texture has been resized from ("+St.width+"x"+St.height+") to ("+Ut+"x"+It+")."),dt}else return"data"in O&&fe("WebGLRenderer: Image in DataTexture is too big ("+St.width+"x"+St.height+")."),O;return O}function P(O){return O.generateMipmaps}function L(O){r.generateMipmap(O)}function z(O){return O.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:O.isWebGL3DRenderTarget?r.TEXTURE_3D:O.isWebGLArrayRenderTarget||O.isCompressedArrayTexture?r.TEXTURE_2D_ARRAY:r.TEXTURE_2D}function I(O,A,nt,Rt,St,Ut=!1){if(O!==null){if(r[O]!==void 0)return r[O];fe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+O+"'")}let It;Rt&&(It=e.get("EXT_texture_norm16"),It||fe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let dt=A;if(A===r.RED&&(nt===r.FLOAT&&(dt=r.R32F),nt===r.HALF_FLOAT&&(dt=r.R16F),nt===r.UNSIGNED_BYTE&&(dt=r.R8),nt===r.UNSIGNED_SHORT&&It&&(dt=It.R16_EXT),nt===r.SHORT&&It&&(dt=It.R16_SNORM_EXT)),A===r.RED_INTEGER&&(nt===r.UNSIGNED_BYTE&&(dt=r.R8UI),nt===r.UNSIGNED_SHORT&&(dt=r.R16UI),nt===r.UNSIGNED_INT&&(dt=r.R32UI),nt===r.BYTE&&(dt=r.R8I),nt===r.SHORT&&(dt=r.R16I),nt===r.INT&&(dt=r.R32I)),A===r.RG&&(nt===r.FLOAT&&(dt=r.RG32F),nt===r.HALF_FLOAT&&(dt=r.RG16F),nt===r.UNSIGNED_BYTE&&(dt=r.RG8),nt===r.UNSIGNED_SHORT&&It&&(dt=It.RG16_EXT),nt===r.SHORT&&It&&(dt=It.RG16_SNORM_EXT)),A===r.RG_INTEGER&&(nt===r.UNSIGNED_BYTE&&(dt=r.RG8UI),nt===r.UNSIGNED_SHORT&&(dt=r.RG16UI),nt===r.UNSIGNED_INT&&(dt=r.RG32UI),nt===r.BYTE&&(dt=r.RG8I),nt===r.SHORT&&(dt=r.RG16I),nt===r.INT&&(dt=r.RG32I)),A===r.RGB_INTEGER&&(nt===r.UNSIGNED_BYTE&&(dt=r.RGB8UI),nt===r.UNSIGNED_SHORT&&(dt=r.RGB16UI),nt===r.UNSIGNED_INT&&(dt=r.RGB32UI),nt===r.BYTE&&(dt=r.RGB8I),nt===r.SHORT&&(dt=r.RGB16I),nt===r.INT&&(dt=r.RGB32I)),A===r.RGBA_INTEGER&&(nt===r.UNSIGNED_BYTE&&(dt=r.RGBA8UI),nt===r.UNSIGNED_SHORT&&(dt=r.RGBA16UI),nt===r.UNSIGNED_INT&&(dt=r.RGBA32UI),nt===r.BYTE&&(dt=r.RGBA8I),nt===r.SHORT&&(dt=r.RGBA16I),nt===r.INT&&(dt=r.RGBA32I)),A===r.RGB&&(nt===r.UNSIGNED_SHORT&&It&&(dt=It.RGB16_EXT),nt===r.SHORT&&It&&(dt=It.RGB16_SNORM_EXT),nt===r.UNSIGNED_INT_5_9_9_9_REV&&(dt=r.RGB9_E5),nt===r.UNSIGNED_INT_10F_11F_11F_REV&&(dt=r.R11F_G11F_B10F)),A===r.RGBA){const gt=Ut?Gc:we.getTransfer(St);nt===r.FLOAT&&(dt=r.RGBA32F),nt===r.HALF_FLOAT&&(dt=r.RGBA16F),nt===r.UNSIGNED_BYTE&&(dt=gt===Ye?r.SRGB8_ALPHA8:r.RGBA8),nt===r.UNSIGNED_SHORT&&It&&(dt=It.RGBA16_EXT),nt===r.SHORT&&It&&(dt=It.RGBA16_SNORM_EXT),nt===r.UNSIGNED_SHORT_4_4_4_4&&(dt=r.RGBA4),nt===r.UNSIGNED_SHORT_5_5_5_1&&(dt=r.RGB5_A1)}return(dt===r.R16F||dt===r.R32F||dt===r.RG16F||dt===r.RG32F||dt===r.RGBA16F||dt===r.RGBA32F)&&e.get("EXT_color_buffer_float"),dt}function E(O,A){let nt;return O?A===null||A===ua||A===vo?nt=r.DEPTH24_STENCIL8:A===ra?nt=r.DEPTH32F_STENCIL8:A===Ul&&(nt=r.DEPTH24_STENCIL8,fe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===ua||A===vo?nt=r.DEPTH_COMPONENT24:A===ra?nt=r.DEPTH_COMPONENT32F:A===Ul&&(nt=r.DEPTH_COMPONENT16),nt}function D(O,A){return P(O)===!0||O.isFramebufferTexture&&O.minFilter!==Hn&&O.minFilter!==ii?Math.log2(Math.max(A.width,A.height))+1:O.mipmaps.length>0?O.mipmaps.length:O.isCompressedTexture&&Array.isArray(O.image)?A.mipmaps.length:1}function J(O){const A=new WeakRef(O);s.get(O).__ref=A,b.add(A),N.register(O,A,A)}function F(O){const A=s.get(O).__ref;A!==void 0&&(b.delete(A),N.unregister(A))}function X(O){lt(O.target)}function $(O){G(O.target)}function lt(O){O.removeEventListener("dispose",X),F(O),Y(O),O.isVideoTexture&&S.delete(O),O.isHTMLTexture&&g.delete(O)}function G(O){O.removeEventListener("dispose",$),F(O),ct(O)}function et(){for(const O of b){const A=O.deref();A!==void 0&&(A.isRenderTarget===!0?G(A):lt(A))}b.clear(),g.clear()}function Y(O){const A=s.get(O);if(A.__webglInit===void 0)return;const nt=O.source,Rt=M.get(nt);if(Rt){const St=Rt[A.__cacheKey];St.usedTimes--,St.usedTimes===0&&q(O),Object.keys(Rt).length===0&&M.delete(nt)}s.remove(O)}function q(O){const A=s.get(O);r.deleteTexture(A.__webglTexture);const nt=O.source,Rt=M.get(nt);delete Rt[A.__cacheKey],h.memory.textures--}function ct(O){const A=s.get(O);A.__depthDisposeCallback&&A.__depthDisposeCallback();const nt=O.depthTexture;if(nt&&nt.renderTarget===O&&lt(nt),O.isWebGLCubeRenderTarget)for(let St=0;St<6;St++){if(Array.isArray(A.__webglFramebuffer[St]))for(let Ut=0;Ut<A.__webglFramebuffer[St].length;Ut++)r.deleteFramebuffer(A.__webglFramebuffer[St][Ut]);else r.deleteFramebuffer(A.__webglFramebuffer[St]);A.__webglDepthbuffer&&r.deleteRenderbuffer(A.__webglDepthbuffer[St])}else{if(Array.isArray(A.__webglFramebuffer))for(let St=0;St<A.__webglFramebuffer.length;St++)r.deleteFramebuffer(A.__webglFramebuffer[St]);else r.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&r.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&r.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let St=0;St<A.__webglColorRenderbuffer.length;St++)A.__webglColorRenderbuffer[St]&&r.deleteRenderbuffer(A.__webglColorRenderbuffer[St]);A.__webglDepthRenderbuffer&&r.deleteRenderbuffer(A.__webglDepthRenderbuffer)}const Rt=O.textures;for(let St=0,Ut=Rt.length;St<Ut;St++){const It=s.get(Rt[St]);It.__webglTexture&&(r.deleteTexture(It.__webglTexture),h.memory.textures--),s.remove(Rt[St])}s.remove(O)}let at=0;function ht(){at=0}function yt(){return at}function qt(O){at=O}function ee(){const O=at;return O>=l.maxTextures&&fe("WebGLTextures: Trying to use "+(O+1)+" texture units while this GPU supports only "+l.maxTextures),at+=1,O}function U(O){const A=[];return A.push(O.wrapS),A.push(O.wrapT),A.push(O.wrapR||0),A.push(O.magFilter),A.push(O.minFilter),A.push(O.anisotropy),A.push(O.internalFormat),A.push(O.format),A.push(O.type),A.push(O.generateMipmaps),A.push(O.mipmapsAutoUpdate),A.push(O.premultiplyAlpha),A.push(O.flipY),A.push(O.unpackAlignment),A.push(O.colorSpace),A.join()}function Q(O,A){const nt=s.get(O);if(O.isVideoTexture&&Ke(O),O.isRenderTargetTexture===!1&&O.isExternalTexture!==!0&&O.version>0&&nt.__version!==O.version){const Rt=O.image;if(Rt===null)fe("WebGLRenderer: Texture marked for update but no image data found.");else if(Rt.complete===!1)fe("WebGLRenderer: Texture marked for update but image is incomplete");else{Oe(nt,O,A);return}}else O.isExternalTexture&&(nt.__webglTexture=O.sourceTexture?O.sourceTexture:null);i.bindTexture(r.TEXTURE_2D,nt.__webglTexture,r.TEXTURE0+A)}function xt(O,A){const nt=s.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&nt.__version!==O.version){Oe(nt,O,A);return}else O.isExternalTexture&&(nt.__webglTexture=O.sourceTexture?O.sourceTexture:null);i.bindTexture(r.TEXTURE_2D_ARRAY,nt.__webglTexture,r.TEXTURE0+A)}function Et(O,A){const nt=s.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&nt.__version!==O.version){Oe(nt,O,A);return}i.bindTexture(r.TEXTURE_3D,nt.__webglTexture,r.TEXTURE0+A)}function Tt(O,A){const nt=s.get(O);if(O.version>0&&nt.__version!==O.version){Ce(nt,O,A);return}i.bindTexture(r.TEXTURE_CUBE_MAP,nt.__webglTexture,r.TEXTURE0+A)}const Gt={[Ep]:r.REPEAT,[La]:r.CLAMP_TO_EDGE,[Tp]:r.MIRRORED_REPEAT},$t={[Hn]:r.NEAREST,[Xb]:r.NEAREST_MIPMAP_NEAREST,[sc]:r.NEAREST_MIPMAP_LINEAR,[ii]:r.LINEAR,[zd]:r.LINEAR_MIPMAP_NEAREST,[ys]:r.LINEAR_MIPMAP_LINEAR},Mt={[jb]:r.NEVER,[YS]:r.ALWAYS,[Kb]:r.LESS,[qS]:r.LEQUAL,[Zb]:r.EQUAL,[WS]:r.GEQUAL,[Qb]:r.GREATER,[Jb]:r.NOTEQUAL};function Nt(O,A){if(A.type===ra&&e.has("OES_texture_float_linear")===!1&&(A.magFilter===ii||A.magFilter===zd||A.magFilter===sc||A.magFilter===ys||A.minFilter===ii||A.minFilter===zd||A.minFilter===sc||A.minFilter===ys)&&fe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),r.texParameteri(O,r.TEXTURE_WRAP_S,Gt[A.wrapS]),r.texParameteri(O,r.TEXTURE_WRAP_T,Gt[A.wrapT]),(O===r.TEXTURE_3D||O===r.TEXTURE_2D_ARRAY)&&r.texParameteri(O,r.TEXTURE_WRAP_R,Gt[A.wrapR]),r.texParameteri(O,r.TEXTURE_MAG_FILTER,$t[A.magFilter]),r.texParameteri(O,r.TEXTURE_MIN_FILTER,$t[A.minFilter]),A.compareFunction&&(r.texParameteri(O,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(O,r.TEXTURE_COMPARE_FUNC,Mt[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===Hn||A.minFilter!==sc&&A.minFilter!==ys||A.type===ra&&e.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||s.get(A).__currentAnisotropy){const nt=e.get("EXT_texture_filter_anisotropic");r.texParameterf(O,nt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,l.getMaxAnisotropy())),s.get(A).__currentAnisotropy=A.anisotropy}}}function xe(O,A){let nt=!1;O.__webglInit===void 0&&(O.__webglInit=!0,A.addEventListener("dispose",X),J(A));const Rt=A.source;let St=M.get(Rt);St===void 0&&(St={},M.set(Rt,St));const Ut=U(A);if(Ut!==O.__cacheKey){St[Ut]===void 0&&(St[Ut]={texture:r.createTexture(),usedTimes:0},h.memory.textures++,nt=!0),St[Ut].usedTimes++;const It=St[O.__cacheKey];It!==void 0&&(St[O.__cacheKey].usedTimes--,It.usedTimes===0&&q(A)),O.__cacheKey=Ut,O.__webglTexture=St[Ut].texture}return nt}function ge(O,A,nt){return Math.floor(Math.floor(O/nt)/A)}function Je(O,A,nt,Rt){const Ut=O.updateRanges;if(Ut.length===0)i.texSubImage2D(r.TEXTURE_2D,0,0,0,A.width,A.height,nt,Rt,A.data);else{Ut.sort((H,mt)=>H.start-mt.start);let It=0;for(let H=1;H<Ut.length;H++){const mt=Ut[It],pt=Ut[H],Ot=mt.start+mt.count,Ct=ge(pt.start,A.width,4),Pt=ge(mt.start,A.width,4);pt.start<=Ot+1&&Ct===Pt&&ge(pt.start+pt.count-1,A.width,4)===Ct?mt.count=Math.max(mt.count,pt.start+pt.count-mt.start):(++It,Ut[It]=pt)}Ut.length=It+1;const dt=i.getParameter(r.UNPACK_ROW_LENGTH),gt=i.getParameter(r.UNPACK_SKIP_PIXELS),Lt=i.getParameter(r.UNPACK_SKIP_ROWS);i.pixelStorei(r.UNPACK_ROW_LENGTH,A.width);for(let H=0,mt=Ut.length;H<mt;H++){const pt=Ut[H],Ot=Math.floor(pt.start/4),Ct=Math.ceil(pt.count/4),Pt=Ot%A.width,Jt=Math.floor(Ot/A.width),ae=Ct,At=1;i.pixelStorei(r.UNPACK_SKIP_PIXELS,Pt),i.pixelStorei(r.UNPACK_SKIP_ROWS,Jt),i.texSubImage2D(r.TEXTURE_2D,0,Pt,Jt,ae,At,nt,Rt,A.data)}O.clearUpdateRanges(),i.pixelStorei(r.UNPACK_ROW_LENGTH,dt),i.pixelStorei(r.UNPACK_SKIP_PIXELS,gt),i.pixelStorei(r.UNPACK_SKIP_ROWS,Lt)}}function Oe(O,A,nt){let Rt=r.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(Rt=r.TEXTURE_2D_ARRAY),A.isData3DTexture&&(Rt=r.TEXTURE_3D);const St=xe(O,A),Ut=A.source;i.bindTexture(Rt,O.__webglTexture,r.TEXTURE0+nt);const It=s.get(Ut);if(Ut.version!==It.__version||St===!0){if(i.activeTexture(r.TEXTURE0+nt),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){const At=we.getPrimaries(we.workingColorSpace),Yt=A.colorSpace===xs?null:we.getPrimaries(A.colorSpace),de=A.colorSpace===xs||At===Yt?r.NONE:r.BROWSER_DEFAULT_WEBGL;i.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,A.flipY),i.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),i.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,de)}i.pixelStorei(r.UNPACK_ALIGNMENT,A.unpackAlignment);let gt=w(A.image,!1,l.maxTextureSize);gt=ne(A,gt);const Lt=c.convert(A.format,A.colorSpace),H=c.convert(A.type);let mt=I(A.internalFormat,Lt,H,A.normalized,A.colorSpace,A.isVideoTexture);Nt(Rt,A);let pt;const Ot=A.mipmaps,Ct=A.isVideoTexture!==!0,Pt=It.__version===void 0||St===!0,Jt=Ut.dataReady,ae=D(A,gt);if(A.isDepthTexture)mt=E(A.format===Ms,A.type),Pt&&(Ct?i.texStorage2D(r.TEXTURE_2D,1,mt,gt.width,gt.height):i.texImage2D(r.TEXTURE_2D,0,mt,gt.width,gt.height,0,Lt,H,null));else if(A.isDataTexture)if(Ot.length>0){Ct&&Pt&&i.texStorage2D(r.TEXTURE_2D,ae,mt,Ot[0].width,Ot[0].height);for(let At=0,Yt=Ot.length;At<Yt;At++)pt=Ot[At],Ct?Jt&&i.texSubImage2D(r.TEXTURE_2D,At,0,0,pt.width,pt.height,Lt,H,pt.data):i.texImage2D(r.TEXTURE_2D,At,mt,pt.width,pt.height,0,Lt,H,pt.data);A.generateMipmaps=!1}else Ct?(Pt&&i.texStorage2D(r.TEXTURE_2D,ae,mt,gt.width,gt.height),Jt&&Je(A,gt,Lt,H)):i.texImage2D(r.TEXTURE_2D,0,mt,gt.width,gt.height,0,Lt,H,gt.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){Ct&&Pt&&i.texStorage3D(r.TEXTURE_2D_ARRAY,ae,mt,Ot[0].width,Ot[0].height,gt.depth);for(let At=0,Yt=Ot.length;At<Yt;At++)if(pt=Ot[At],A.format!==oa)if(Lt!==null)if(Ct){if(Jt)if(A.layerUpdates.size>0){const de=Mx(pt.width,pt.height,A.format,A.type);for(const Vt of A.layerUpdates){const Ie=pt.data.subarray(Vt*de/pt.data.BYTES_PER_ELEMENT,(Vt+1)*de/pt.data.BYTES_PER_ELEMENT);i.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,At,0,0,Vt,pt.width,pt.height,1,Lt,Ie)}}else i.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,At,0,0,0,pt.width,pt.height,gt.depth,Lt,pt.data)}else i.compressedTexImage3D(r.TEXTURE_2D_ARRAY,At,mt,pt.width,pt.height,gt.depth,0,pt.data,0,0);else fe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ct?Jt&&i.texSubImage3D(r.TEXTURE_2D_ARRAY,At,0,0,0,pt.width,pt.height,gt.depth,Lt,H,pt.data):i.texImage3D(r.TEXTURE_2D_ARRAY,At,mt,pt.width,pt.height,gt.depth,0,Lt,H,pt.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{Ct&&Pt&&i.texStorage2D(r.TEXTURE_2D,ae,mt,Ot[0].width,Ot[0].height);for(let At=0,Yt=Ot.length;At<Yt;At++)pt=Ot[At],A.format!==oa?Lt!==null?Ct?Jt&&i.compressedTexSubImage2D(r.TEXTURE_2D,At,0,0,pt.width,pt.height,Lt,pt.data):i.compressedTexImage2D(r.TEXTURE_2D,At,mt,pt.width,pt.height,0,pt.data):fe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ct?Jt&&i.texSubImage2D(r.TEXTURE_2D,At,0,0,pt.width,pt.height,Lt,H,pt.data):i.texImage2D(r.TEXTURE_2D,At,mt,pt.width,pt.height,0,Lt,H,pt.data)}else if(A.isDataArrayTexture)if(Ct){if(Pt&&i.texStorage3D(r.TEXTURE_2D_ARRAY,ae,mt,gt.width,gt.height,gt.depth),Jt)if(A.layerUpdates.size>0){const At=Mx(gt.width,gt.height,A.format,A.type);for(const Yt of A.layerUpdates){const de=gt.data.subarray(Yt*At/gt.data.BYTES_PER_ELEMENT,(Yt+1)*At/gt.data.BYTES_PER_ELEMENT);i.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,Yt,gt.width,gt.height,1,Lt,H,de)}A.clearLayerUpdates()}else i.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,gt.width,gt.height,gt.depth,Lt,H,gt.data)}else i.texImage3D(r.TEXTURE_2D_ARRAY,0,mt,gt.width,gt.height,gt.depth,0,Lt,H,gt.data);else if(A.isData3DTexture)Ct?(Pt&&i.texStorage3D(r.TEXTURE_3D,ae,mt,gt.width,gt.height,gt.depth),Jt&&i.texSubImage3D(r.TEXTURE_3D,0,0,0,0,gt.width,gt.height,gt.depth,Lt,H,gt.data)):i.texImage3D(r.TEXTURE_3D,0,mt,gt.width,gt.height,gt.depth,0,Lt,H,gt.data);else if(A.isFramebufferTexture){if(Pt)if(Ct)i.texStorage2D(r.TEXTURE_2D,ae,mt,gt.width,gt.height);else{let At=gt.width,Yt=gt.height;for(let de=0;de<ae;de++)i.texImage2D(r.TEXTURE_2D,de,mt,At,Yt,0,Lt,H,null),At>>=1,Yt>>=1}}else if(A.isHTMLTexture){if("texElementImage2D"in r){const At=r.canvas;if(At.hasAttribute("layoutsubtree")||At.setAttribute("layoutsubtree","true"),gt.parentNode!==At){At.appendChild(gt),g.add(A),At.onpaint=Yt=>{const de=Yt.changedElements;for(const Vt of g)de.includes(Vt.image)&&(Vt.needsUpdate=!0)},At.requestPaint();return}if(r.texElementImage2D.length===3)r.texElementImage2D(r.TEXTURE_2D,r.RGBA8,gt);else{const de=r.RGBA,Vt=r.RGBA,Ie=r.UNSIGNED_BYTE;r.texElementImage2D(r.TEXTURE_2D,0,de,Vt,Ie,gt)}r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE)}}else if(Ot.length>0){if(Ct&&Pt){const At=le(Ot[0]);i.texStorage2D(r.TEXTURE_2D,ae,mt,At.width,At.height)}for(let At=0,Yt=Ot.length;At<Yt;At++)pt=Ot[At],Ct?Jt&&i.texSubImage2D(r.TEXTURE_2D,At,0,0,Lt,H,pt):i.texImage2D(r.TEXTURE_2D,At,mt,Lt,H,pt);A.generateMipmaps=!1}else if(Ct){if(Pt){const At=le(gt);i.texStorage2D(r.TEXTURE_2D,ae,mt,At.width,At.height)}Jt&&i.texSubImage2D(r.TEXTURE_2D,0,0,0,Lt,H,gt)}else i.texImage2D(r.TEXTURE_2D,0,mt,Lt,H,gt);P(A)&&A.mipmapsAutoUpdate===!0&&L(Rt),It.__version=Ut.version,A.onUpdate&&A.onUpdate(A)}O.__version=A.version}function Ce(O,A,nt){if(A.image.length!==6)return;const Rt=xe(O,A),St=A.source;i.bindTexture(r.TEXTURE_CUBE_MAP,O.__webglTexture,r.TEXTURE0+nt);const Ut=s.get(St);if(St.version!==Ut.__version||Rt===!0){i.activeTexture(r.TEXTURE0+nt);const It=we.getPrimaries(we.workingColorSpace),dt=A.colorSpace===xs?null:we.getPrimaries(A.colorSpace),gt=A.colorSpace===xs||It===dt?r.NONE:r.BROWSER_DEFAULT_WEBGL;i.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,A.flipY),i.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),i.pixelStorei(r.UNPACK_ALIGNMENT,A.unpackAlignment),i.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,gt);const Lt=A.isCompressedTexture||A.image[0].isCompressedTexture,H=A.image[0]&&A.image[0].isDataTexture,mt=[];for(let Vt=0;Vt<6;Vt++)!Lt&&!H?mt[Vt]=w(A.image[Vt],!0,l.maxCubemapSize):mt[Vt]=H?A.image[Vt].image:A.image[Vt],mt[Vt]=ne(A,mt[Vt]);const pt=mt[0],Ot=c.convert(A.format,A.colorSpace),Ct=c.convert(A.type);let Pt=I(A.internalFormat,Ot,Ct,A.normalized,A.colorSpace);const Jt=A.isVideoTexture!==!0,ae=Ut.__version===void 0||Rt===!0,At=St.dataReady;let Yt=D(A,pt);Nt(r.TEXTURE_CUBE_MAP,A);let de;if(A.isDepthTexture){if(Pt=E(A.format===Ms,A.type),ae)if(Jt)i.texStorage2D(r.TEXTURE_CUBE_MAP,1,Pt,pt.width,pt.height);else for(let Vt=0;Vt<6;Vt++)i.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,Pt,pt.width,pt.height,0,Ot,Ct,null)}else if(Lt){Jt&&ae&&i.texStorage2D(r.TEXTURE_CUBE_MAP,Yt,Pt,pt.width,pt.height);for(let Vt=0;Vt<6;Vt++){de=mt[Vt].mipmaps;for(let Ie=0;Ie<de.length;Ie++){const on=de[Ie];A.format!==oa?Ot!==null?Jt?At&&i.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie,0,0,on.width,on.height,Ot,on.data):i.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie,Pt,on.width,on.height,0,on.data):fe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Jt?At&&i.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie,0,0,on.width,on.height,Ot,Ct,on.data):i.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie,Pt,on.width,on.height,0,Ot,Ct,on.data)}}}else{if(de=A.mipmaps,Jt&&ae){de.length>0&&Yt++;const Vt=le(mt[0]);i.texStorage2D(r.TEXTURE_CUBE_MAP,Yt,Pt,Vt.width,Vt.height)}for(let Vt=0;Vt<6;Vt++)if(H){Jt?At&&i.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,0,0,mt[Vt].width,mt[Vt].height,Ot,Ct,mt[Vt].data):i.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,Pt,mt[Vt].width,mt[Vt].height,0,Ot,Ct,mt[Vt].data);for(let Ie=0;Ie<de.length;Ie++){const si=de[Ie].image[Vt].image;Jt?At&&i.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie+1,0,0,si.width,si.height,Ot,Ct,si.data):i.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie+1,Pt,si.width,si.height,0,Ot,Ct,si.data)}}else{Jt?At&&i.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,0,0,Ot,Ct,mt[Vt]):i.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,Pt,Ot,Ct,mt[Vt]);for(let Ie=0;Ie<de.length;Ie++){const on=de[Ie];Jt?At&&i.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie+1,0,0,Ot,Ct,on.image[Vt]):i.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie+1,Pt,Ot,Ct,on.image[Vt])}}}P(A)&&A.mipmapsAutoUpdate===!0&&L(r.TEXTURE_CUBE_MAP),Ut.__version=St.version,A.onUpdate&&A.onUpdate(A)}O.__version=A.version}function se(O,A,nt,Rt,St,Ut){const It=c.convert(nt.format,nt.colorSpace),dt=c.convert(nt.type),gt=I(nt.internalFormat,It,dt,nt.normalized,nt.colorSpace),Lt=s.get(A),H=s.get(nt);if(H.__renderTarget=A,!Lt.__hasExternalTextures){const mt=Math.max(1,A.width>>Ut),pt=Math.max(1,A.height>>Ut);St===r.TEXTURE_3D||St===r.TEXTURE_2D_ARRAY?i.texImage3D(St,Ut,gt,mt,pt,A.depth,0,It,dt,null):i.texImage2D(St,Ut,gt,mt,pt,0,It,dt,null)}i.bindFramebuffer(r.FRAMEBUFFER,O),Bt(A)?d.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,Rt,St,H.__webglTexture,0,je(A)):(St===r.TEXTURE_2D||St>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&St<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,Rt,St,H.__webglTexture,Ut),i.bindFramebuffer(r.FRAMEBUFFER,null)}function rn(O,A,nt){if(r.bindRenderbuffer(r.RENDERBUFFER,O),A.depthBuffer){const Rt=A.depthTexture,St=Rt&&Rt.isDepthTexture?Rt.type:null,Ut=E(A.stencilBuffer,St),It=A.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;Bt(A)?d.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,je(A),Ut,A.width,A.height):nt?r.renderbufferStorageMultisample(r.RENDERBUFFER,je(A),Ut,A.width,A.height):r.renderbufferStorage(r.RENDERBUFFER,Ut,A.width,A.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,It,r.RENDERBUFFER,O)}else{const Rt=A.textures;for(let St=0;St<Rt.length;St++){const Ut=Rt[St],It=c.convert(Ut.format,Ut.colorSpace),dt=c.convert(Ut.type),gt=I(Ut.internalFormat,It,dt,Ut.normalized,Ut.colorSpace);Bt(A)?d.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,je(A),gt,A.width,A.height):nt?r.renderbufferStorageMultisample(r.RENDERBUFFER,je(A),gt,A.width,A.height):r.renderbufferStorage(r.RENDERBUFFER,gt,A.width,A.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function $e(O,A,nt){const Rt=A.isWebGLCubeRenderTarget===!0;if(i.bindFramebuffer(r.FRAMEBUFFER,O),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const St=s.get(A.depthTexture);St.__renderTarget=A;const Ut=Rt?A.depthTexture.image[0]:A.depthTexture.image;(!St.__webglTexture||Ut.width!==A.width||Ut.height!==A.height)&&(Ut.width=A.width,Ut.height=A.height,A.depthTexture.needsUpdate=!0),Rt?Tt(A.depthTexture,0):Q(A.depthTexture,0);const It=St.__webglTexture,dt=je(A),gt=Rt?r.TEXTURE_CUBE_MAP_POSITIVE_X+nt:r.TEXTURE_2D,Lt=A.depthTexture.format===Ms?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;if(A.depthTexture.format===Es)Bt(A)?d.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,Lt,gt,It,0,dt):r.framebufferTexture2D(r.FRAMEBUFFER,Lt,gt,It,0);else if(A.depthTexture.format===Ms)Bt(A)?d.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,Lt,gt,It,0,dt):r.framebufferTexture2D(r.FRAMEBUFFER,Lt,gt,It,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function kt(O){const A=s.get(O),nt=O.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==O.depthTexture){const Rt=O.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),Rt){const St=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,Rt.removeEventListener("dispose",St)};Rt.addEventListener("dispose",St),A.__depthDisposeCallback=St}A.__boundDepthTexture=Rt}if(O.depthTexture&&!A.__autoAllocateDepthBuffer)if(nt)for(let Rt=0;Rt<6;Rt++)$e(A.__webglFramebuffer[Rt],O,Rt);else O.texture.mipmaps.length>0?$e(A.__webglFramebuffer[0],O,0):$e(A.__webglFramebuffer,O,0);else if(nt){A.__webglDepthbuffer=[];for(let Rt=0;Rt<6;Rt++)if(i.bindFramebuffer(r.FRAMEBUFFER,A.__webglFramebuffer[Rt]),A.__webglDepthbuffer[Rt]===void 0)A.__webglDepthbuffer[Rt]=r.createRenderbuffer(),rn(A.__webglDepthbuffer[Rt],O,!1);else{const St=O.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,Ut=A.__webglDepthbuffer[Rt];r.bindRenderbuffer(r.RENDERBUFFER,Ut),r.framebufferRenderbuffer(r.FRAMEBUFFER,St,r.RENDERBUFFER,Ut)}}else if(O.texture.mipmaps.length>0?i.bindFramebuffer(r.FRAMEBUFFER,A.__webglFramebuffer[0]):i.bindFramebuffer(r.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=r.createRenderbuffer(),rn(A.__webglDepthbuffer,O,!1);else{const St=O.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,Ut=A.__webglDepthbuffer;r.bindRenderbuffer(r.RENDERBUFFER,Ut),r.framebufferRenderbuffer(r.FRAMEBUFFER,St,r.RENDERBUFFER,Ut)}i.bindFramebuffer(r.FRAMEBUFFER,null)}function ie(O,A,nt){const Rt=s.get(O);A!==void 0&&se(Rt.__webglFramebuffer,O,O.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),nt!==void 0&&kt(O)}function He(O){const A=O.texture,nt=s.get(O),Rt=s.get(A);O.addEventListener("dispose",$),J(O);const St=O.textures,Ut=O.isWebGLCubeRenderTarget===!0,It=St.length>1;if(It||(Rt.__webglTexture===void 0&&(Rt.__webglTexture=r.createTexture()),Rt.__version=A.version,h.memory.textures++),Ut){nt.__webglFramebuffer=[];for(let dt=0;dt<6;dt++)if(A.mipmaps.length>0){nt.__webglFramebuffer[dt]=[];for(let gt=0;gt<A.mipmaps.length;gt++)nt.__webglFramebuffer[dt][gt]=r.createFramebuffer()}else nt.__webglFramebuffer[dt]=r.createFramebuffer()}else{if(A.mipmaps.length>0){nt.__webglFramebuffer=[];for(let dt=0;dt<A.mipmaps.length;dt++)nt.__webglFramebuffer[dt]=r.createFramebuffer()}else nt.__webglFramebuffer=r.createFramebuffer();if(It)for(let dt=0,gt=St.length;dt<gt;dt++){const Lt=s.get(St[dt]);Lt.__webglTexture===void 0&&(Lt.__webglTexture=r.createTexture(),h.memory.textures++)}if(O.samples>0&&Bt(O)===!1){nt.__webglMultisampledFramebuffer=r.createFramebuffer(),nt.__webglColorRenderbuffer=[],i.bindFramebuffer(r.FRAMEBUFFER,nt.__webglMultisampledFramebuffer);for(let dt=0;dt<St.length;dt++){const gt=St[dt];nt.__webglColorRenderbuffer[dt]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,nt.__webglColorRenderbuffer[dt]);const Lt=c.convert(gt.format,gt.colorSpace),H=c.convert(gt.type),mt=I(gt.internalFormat,Lt,H,gt.normalized,gt.colorSpace,O.isXRRenderTarget===!0),pt=je(O);r.renderbufferStorageMultisample(r.RENDERBUFFER,pt,mt,O.width,O.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+dt,r.RENDERBUFFER,nt.__webglColorRenderbuffer[dt])}r.bindRenderbuffer(r.RENDERBUFFER,null),O.depthBuffer&&(nt.__webglDepthRenderbuffer=r.createRenderbuffer(),rn(nt.__webglDepthRenderbuffer,O,!0)),i.bindFramebuffer(r.FRAMEBUFFER,null)}}if(Ut){i.bindTexture(r.TEXTURE_CUBE_MAP,Rt.__webglTexture),Nt(r.TEXTURE_CUBE_MAP,A);for(let dt=0;dt<6;dt++)if(A.mipmaps.length>0)for(let gt=0;gt<A.mipmaps.length;gt++)se(nt.__webglFramebuffer[dt][gt],O,A,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,gt);else se(nt.__webglFramebuffer[dt],O,A,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0);P(A)?L(r.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&r.texParameteri(r.TEXTURE_CUBE_MAP,r.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),i.unbindTexture()}else if(It){for(let dt=0,gt=St.length;dt<gt;dt++){const Lt=St[dt],H=s.get(Lt);let mt=r.TEXTURE_2D;(O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(mt=O.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),i.bindTexture(mt,H.__webglTexture),Nt(mt,Lt),se(nt.__webglFramebuffer,O,Lt,r.COLOR_ATTACHMENT0+dt,mt,0),P(Lt)&&L(mt)}i.unbindTexture()}else{let dt=r.TEXTURE_2D;if((O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(dt=O.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),i.bindTexture(dt,Rt.__webglTexture),Nt(dt,A),A.mipmaps.length>0)for(let gt=0;gt<A.mipmaps.length;gt++)se(nt.__webglFramebuffer[gt],O,A,r.COLOR_ATTACHMENT0,dt,gt);else se(nt.__webglFramebuffer,O,A,r.COLOR_ATTACHMENT0,dt,0);P(A)?L(dt):A.mipmaps.length>0&&r.texParameteri(dt,r.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),i.unbindTexture()}O.depthBuffer&&kt(O)}function W(O){const A=O.textures;for(let nt=0,Rt=A.length;nt<Rt;nt++){const St=A[nt];if(P(St)&&St.mipmapsAutoUpdate===!0){const Ut=z(O),It=s.get(St).__webglTexture;i.bindTexture(Ut,It),L(Ut),i.unbindTexture()}}}const dn=[];function Ee(O){if(O.samples>0){if(Bt(O)===!1){const A=O.textures,nt=O.width,Rt=O.height;let St=r.COLOR_BUFFER_BIT;const Ut=O.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,It=s.get(O),dt=A.length>1;if(dt)for(let Lt=0;Lt<A.length;Lt++)i.bindFramebuffer(r.FRAMEBUFFER,It.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+Lt,r.RENDERBUFFER,null),i.bindFramebuffer(r.FRAMEBUFFER,It.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+Lt,r.TEXTURE_2D,null,0);i.bindFramebuffer(r.READ_FRAMEBUFFER,It.__webglMultisampledFramebuffer),O.texture.mipmaps.length>0?i.bindFramebuffer(r.DRAW_FRAMEBUFFER,It.__webglFramebuffer[0]):i.bindFramebuffer(r.DRAW_FRAMEBUFFER,It.__webglFramebuffer);for(let Lt=0;Lt<A.length;Lt++){if(O.resolveDepthBuffer&&(O.depthBuffer&&(St|=r.DEPTH_BUFFER_BIT),O.stencilBuffer&&O.resolveStencilBuffer&&(St|=r.STENCIL_BUFFER_BIT)),dt){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,It.__webglColorRenderbuffer[Lt]);const H=s.get(A[Lt]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,H,0)}r.blitFramebuffer(0,0,nt,Rt,0,0,nt,Rt,St,r.NEAREST),m===!0&&(dn.length=0,dn.push(r.COLOR_ATTACHMENT0+Lt),O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&dn.push(Ut),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,dn))}if(i.bindFramebuffer(r.READ_FRAMEBUFFER,null),i.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),dt)for(let Lt=0;Lt<A.length;Lt++){i.bindFramebuffer(r.FRAMEBUFFER,It.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+Lt,r.RENDERBUFFER,It.__webglColorRenderbuffer[Lt]);const H=s.get(A[Lt]).__webglTexture;i.bindFramebuffer(r.FRAMEBUFFER,It.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+Lt,r.TEXTURE_2D,H,0)}i.bindFramebuffer(r.DRAW_FRAMEBUFFER,It.__webglMultisampledFramebuffer)}else if(O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&m){const A=O.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[A])}}}function je(O){return Math.min(l.maxSamples,O.samples)}function Bt(O){const A=s.get(O);return O.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Ke(O){const A=h.render.frame;S.get(O)!==A&&(S.set(O,A),O.update())}function ne(O,A){const nt=O.colorSpace,Rt=O.format,St=O.type;return O.isCompressedTexture===!0||O.isVideoTexture===!0||nt!==Hc&&nt!==xs&&(we.getTransfer(nt)===Ye?(Rt!==oa||St!==Di)&&fe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Fe("WebGLTextures: Unsupported texture color space:",nt)),A}function le(O){return typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement?(p.width=O.naturalWidth||O.width,p.height=O.naturalHeight||O.height):typeof VideoFrame<"u"&&O instanceof VideoFrame?(p.width=O.displayWidth,p.height=O.displayHeight):(p.width=O.width,p.height=O.height),p}this.allocateTextureUnit=ee,this.resetTextureUnits=ht,this.getTextureUnits=yt,this.setTextureUnits=qt,this.setTexture2D=Q,this.setTexture2DArray=xt,this.setTexture3D=Et,this.setTextureCube=Tt,this.rebindTextures=ie,this.setupRenderTarget=He,this.updateRenderTargetMipmap=W,this.updateMultisampleRenderTarget=Ee,this.setupDepthRenderbuffer=kt,this.setupFrameBufferTexture=se,this.useMultisampledRTT=Bt,this.dispose=et}function TN(r,e){function i(s,l=xs){let c;const h=we.getTransfer(l);if(s===Di)return r.UNSIGNED_BYTE;if(s===pm)return r.UNSIGNED_SHORT_4_4_4_4;if(s===mm)return r.UNSIGNED_SHORT_5_5_5_1;if(s===HS)return r.UNSIGNED_INT_5_9_9_9_REV;if(s===GS)return r.UNSIGNED_INT_10F_11F_11F_REV;if(s===BS)return r.BYTE;if(s===FS)return r.SHORT;if(s===Ul)return r.UNSIGNED_SHORT;if(s===dm)return r.INT;if(s===ua)return r.UNSIGNED_INT;if(s===ra)return r.FLOAT;if(s===ca)return r.HALF_FLOAT;if(s===VS)return r.ALPHA;if(s===kS)return r.RGB;if(s===oa)return r.RGBA;if(s===Es)return r.DEPTH_COMPONENT;if(s===Ms)return r.DEPTH_STENCIL;if(s===XS)return r.RED;if(s===gm)return r.RED_INTEGER;if(s===nr)return r.RG;if(s===_m)return r.RG_INTEGER;if(s===vm)return r.RGBA_INTEGER;if(s===Nc||s===wc||s===Dc||s===Uc)if(h===Ye)if(c=e.get("WEBGL_compressed_texture_s3tc_srgb"),c!==null){if(s===Nc)return c.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(s===wc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(s===Dc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(s===Uc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(c=e.get("WEBGL_compressed_texture_s3tc"),c!==null){if(s===Nc)return c.COMPRESSED_RGB_S3TC_DXT1_EXT;if(s===wc)return c.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(s===Dc)return c.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(s===Uc)return c.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(s===bp||s===Ap||s===Rp||s===Cp)if(c=e.get("WEBGL_compressed_texture_pvrtc"),c!==null){if(s===bp)return c.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(s===Ap)return c.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(s===Rp)return c.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(s===Cp)return c.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(s===Np||s===wp||s===Dp||s===Up||s===Lp||s===Bc||s===Op)if(c=e.get("WEBGL_compressed_texture_etc"),c!==null){if(s===Np||s===wp)return h===Ye?c.COMPRESSED_SRGB8_ETC2:c.COMPRESSED_RGB8_ETC2;if(s===Dp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:c.COMPRESSED_RGBA8_ETC2_EAC;if(s===Up)return c.COMPRESSED_R11_EAC;if(s===Lp)return c.COMPRESSED_SIGNED_R11_EAC;if(s===Bc)return c.COMPRESSED_RG11_EAC;if(s===Op)return c.COMPRESSED_SIGNED_RG11_EAC}else return null;if(s===Pp||s===Ip||s===zp||s===Bp||s===Fp||s===Hp||s===Gp||s===Vp||s===kp||s===Xp||s===qp||s===Wp||s===Yp||s===jp)if(c=e.get("WEBGL_compressed_texture_astc"),c!==null){if(s===Pp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:c.COMPRESSED_RGBA_ASTC_4x4_KHR;if(s===Ip)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:c.COMPRESSED_RGBA_ASTC_5x4_KHR;if(s===zp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:c.COMPRESSED_RGBA_ASTC_5x5_KHR;if(s===Bp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:c.COMPRESSED_RGBA_ASTC_6x5_KHR;if(s===Fp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:c.COMPRESSED_RGBA_ASTC_6x6_KHR;if(s===Hp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:c.COMPRESSED_RGBA_ASTC_8x5_KHR;if(s===Gp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:c.COMPRESSED_RGBA_ASTC_8x6_KHR;if(s===Vp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:c.COMPRESSED_RGBA_ASTC_8x8_KHR;if(s===kp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:c.COMPRESSED_RGBA_ASTC_10x5_KHR;if(s===Xp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:c.COMPRESSED_RGBA_ASTC_10x6_KHR;if(s===qp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:c.COMPRESSED_RGBA_ASTC_10x8_KHR;if(s===Wp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:c.COMPRESSED_RGBA_ASTC_10x10_KHR;if(s===Yp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:c.COMPRESSED_RGBA_ASTC_12x10_KHR;if(s===jp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:c.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(s===Kp||s===Zp||s===Qp)if(c=e.get("EXT_texture_compression_bptc"),c!==null){if(s===Kp)return h===Ye?c.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:c.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(s===Zp)return c.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(s===Qp)return c.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(s===Jp||s===$p||s===Fc||s===tm)if(c=e.get("EXT_texture_compression_rgtc"),c!==null){if(s===Jp)return c.COMPRESSED_RED_RGTC1_EXT;if(s===$p)return c.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(s===Fc)return c.COMPRESSED_RED_GREEN_RGTC2_EXT;if(s===tm)return c.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return s===vo?r.UNSIGNED_INT_24_8:r[s]!==void 0?r[s]:null}return{convert:i}}const bN=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,AN=`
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

}`;class RN{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,i){if(this.texture===null){const s=new ny(e.texture);(e.depthNear!==i.depthNear||e.depthFar!==i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){const i=e.cameras[0].viewport,s=new bs({vertexShader:bN,fragmentShader:AN,uniforms:{depthColor:{value:this.texture},depthWidth:{value:i.z},depthHeight:{value:i.w}}});this.mesh=new Ts(new Il(20,20),s)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class CN extends ar{constructor(e,i){super();const s=this;let l=null,c=1,h=null,d="local-floor",m=1,p=null,S=null,g=null,v=null,M=null,b=null;const N=typeof XRWebGLBinding<"u",x=new RN,y={},w=i.getContextAttributes();let P=null,L=null;const z=[],I=[],E=new Pe;let D=null,J=null;const F=new aa;F.viewport=new hn;const X=new aa;X.viewport=new hn;const $=[F,X],lt=new H1;let G=null,et=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(U){let Q=z[U];return Q===void 0&&(Q=new Wd,z[U]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(U){let Q=z[U];return Q===void 0&&(Q=new Wd,z[U]=Q),Q.getGripSpace()},this.getHand=function(U){let Q=z[U];return Q===void 0&&(Q=new Wd,z[U]=Q),Q.getHandSpace()};function Y(U){const Q=I.indexOf(U.inputSource);if(Q===-1)return;const xt=z[Q];xt!==void 0&&(xt.update(U.inputSource,U.frame,p||h),xt.dispatchEvent({type:U.type,data:U.inputSource}))}function q(){l.removeEventListener("select",Y),l.removeEventListener("selectstart",Y),l.removeEventListener("selectend",Y),l.removeEventListener("squeeze",Y),l.removeEventListener("squeezestart",Y),l.removeEventListener("squeezeend",Y),l.removeEventListener("end",q),l.removeEventListener("inputsourceschange",ct);for(let U=0;U<z.length;U++){const Q=I[U];Q!==null&&(I[U]=null,z[U].disconnect(Q))}G=null,et=null,x.reset();for(const U in y)delete y[U];if(e.setRenderTarget(P),M=null,v=null,g=null,l=null,L=null,ee.stop(),s.isPresenting=!1,e.setPixelRatio(D),e.setSize(E.width,E.height,!1),J!==null){const U=J.camera;U.fov=J.fov,U.zoom=J.zoom,U.updateProjectionMatrix(),J=null}s.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(U){c=U,s.isPresenting===!0&&fe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(U){d=U,s.isPresenting===!0&&fe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return p||h},this.setReferenceSpace=function(U){p=U},this.getBaseLayer=function(){return v!==null?v:M},this.getBinding=function(){return g===null&&N&&(g=new XRWebGLBinding(l,i)),g},this.getFrame=function(){return b},this.getSession=function(){return l},this.setSession=async function(U){if(l=U,l!==null){if(P=e.getRenderTarget(),l.addEventListener("select",Y),l.addEventListener("selectstart",Y),l.addEventListener("selectend",Y),l.addEventListener("squeeze",Y),l.addEventListener("squeezestart",Y),l.addEventListener("squeezeend",Y),l.addEventListener("end",q),l.addEventListener("inputsourceschange",ct),w.xrCompatible!==!0&&await i.makeXRCompatible(),D=e.getPixelRatio(),e.getSize(E),N&&"createProjectionLayer"in XRWebGLBinding.prototype){let xt=null,Et=null,Tt=null;w.depth&&(Tt=w.stencil?i.DEPTH24_STENCIL8:i.DEPTH_COMPONENT24,xt=w.stencil?Ms:Es,Et=w.stencil?vo:ua);const Gt={colorFormat:i.RGBA8,depthFormat:Tt,scaleFactor:c};g=this.getBinding(),v=g.createProjectionLayer(Gt),l.updateRenderState({layers:[v]}),e.setPixelRatio(1),e.setSize(v.textureWidth,v.textureHeight,!1),L=new la(v.textureWidth,v.textureHeight,{format:oa,type:Di,depthTexture:new xo(v.textureWidth,v.textureHeight,Et,void 0,void 0,void 0,void 0,void 0,void 0,xt),stencilBuffer:w.stencil,colorSpace:e.outputColorSpace,samples:w.antialias?4:0,resolveDepthBuffer:v.ignoreDepthValues===!1,resolveStencilBuffer:v.ignoreDepthValues===!1,storeMultisampledDepthBuffer:v.ignoreDepthValues===!1,storeMultisampledStencilBuffer:v.ignoreDepthValues===!1})}else{const xt={antialias:w.antialias,alpha:!0,depth:w.depth,stencil:w.stencil,framebufferScaleFactor:c};M=new XRWebGLLayer(l,i,xt),l.updateRenderState({baseLayer:M}),e.setPixelRatio(1),e.setSize(M.framebufferWidth,M.framebufferHeight,!1),L=new la(M.framebufferWidth,M.framebufferHeight,{format:oa,type:Di,colorSpace:e.outputColorSpace,stencilBuffer:w.stencil,resolveDepthBuffer:M.ignoreDepthValues===!1,resolveStencilBuffer:M.ignoreDepthValues===!1,storeMultisampledDepthBuffer:M.ignoreDepthValues===!1,storeMultisampledStencilBuffer:M.ignoreDepthValues===!1})}L.isXRRenderTarget=!0,this.setFoveation(m),p=null,h=await l.requestReferenceSpace(d),ee.setContext(l),ee.start(),s.isPresenting=!0,s.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(l!==null)return l.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function ct(U){for(let Q=0;Q<U.removed.length;Q++){const xt=U.removed[Q],Et=I.indexOf(xt);Et>=0&&(I[Et]=null,z[Et].disconnect(xt))}for(let Q=0;Q<U.added.length;Q++){const xt=U.added[Q];let Et=I.indexOf(xt);if(Et===-1){for(let Gt=0;Gt<z.length;Gt++)if(Gt>=I.length){I.push(xt),Et=Gt;break}else if(I[Gt]===null){I[Gt]=xt,Et=Gt;break}if(Et===-1)break}const Tt=z[Et];Tt&&Tt.connect(xt)}}function at(U,Q){Q===null?U.matrixWorld.copy(U.matrix):U.matrixWorld.multiplyMatrices(Q.matrixWorld,U.matrix),U.matrixWorldInverse.copy(U.matrixWorld).invert()}this.updateCamera=function(U){if(l===null)return;let Q=U.near,xt=U.far;x.texture!==null&&(x.depthNear>0&&(Q=x.depthNear),x.depthFar>0&&(xt=x.depthFar)),lt.near=X.near=F.near=Q,lt.far=X.far=F.far=xt,(G!==lt.near||et!==lt.far)&&(l.updateRenderState({depthNear:lt.near,depthFar:lt.far}),G=lt.near,et=lt.far),lt.layers.mask=U.layers.mask|6,F.layers.mask=lt.layers.mask&-5,X.layers.mask=lt.layers.mask&-3;const Et=U.parent,Tt=lt.cameras;at(lt,Et);for(let Gt=0;Gt<Tt.length;Gt++)at(Tt[Gt],Et);lt.projectionMatrix.copy(F.projectionMatrix),lt.projectionMatrixInverse.copy(F.projectionMatrixInverse),J===null&&U.isPerspectiveCamera&&(J={camera:U,fov:U.fov,zoom:U.zoom}),ht(U,lt,Et)};function ht(U,Q,xt){xt===null?U.matrix.copy(Q.matrixWorld):(U.matrix.copy(xt.matrixWorld),U.matrix.invert(),U.matrix.multiply(Q.matrixWorld)),U.matrix.decompose(U.position,U.quaternion,U.scale),U.updateMatrixWorld(!0),U.projectionMatrix.copy(Q.projectionMatrix),U.projectionMatrixInverse.copy(Q.projectionMatrixInverse),U.isPerspectiveCamera&&(U.fov=em*2*Math.atan(1/U.projectionMatrix.elements[5]),U.zoom=1)}this.getCamera=function(){return lt},this.getFoveation=function(){if(!(v===null&&M===null))return m},this.setFoveation=function(U){m=U,v!==null&&(v.fixedFoveation=U),M!==null&&M.fixedFoveation!==void 0&&(M.fixedFoveation=U)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(lt)},this.getCameraTexture=function(U){return y[U]};let yt=null;function qt(U,Q){if(S=Q.getViewerPose(p||h),b=Q,S!==null){const xt=S.views;M!==null&&(e.setRenderTargetFramebuffer(L,M.framebuffer),e.setRenderTarget(L));let Et=!1;xt.length!==lt.cameras.length&&(lt.cameras.length=0,Et=!0);for(let Mt=0;Mt<xt.length;Mt++){const Nt=xt[Mt];let xe=null;if(M!==null)xe=M.getViewport(Nt);else{const Je=g.getViewSubImage(v,Nt);xe=Je.viewport,Mt===0&&(e.setRenderTargetTextures(L,Je.colorTexture,Je.depthStencilTexture),e.setRenderTarget(L))}let ge=$[Mt];ge===void 0&&(ge=new aa,ge.layers.enable(Mt),ge.viewport=new hn,$[Mt]=ge),ge.matrix.fromArray(Nt.transform.matrix),ge.matrix.decompose(ge.position,ge.quaternion,ge.scale),ge.projectionMatrix.fromArray(Nt.projectionMatrix),ge.projectionMatrixInverse.copy(ge.projectionMatrix).invert(),ge.viewport.set(xe.x,xe.y,xe.width,xe.height),Mt===0&&(lt.matrix.copy(ge.matrix),lt.matrix.decompose(lt.position,lt.quaternion,lt.scale)),Et===!0&&lt.cameras.push(ge)}const Tt=l.enabledFeatures;if(Tt&&Tt.includes("depth-sensing")&&l.depthUsage=="gpu-optimized"&&N){g=s.getBinding();const Mt=g.getDepthInformation(xt[0]);Mt&&Mt.isValid&&Mt.texture&&x.init(Mt,l.renderState)}if(Tt&&Tt.includes("camera-access")&&N){e.state.unbindTexture(),g=s.getBinding();for(let Mt=0;Mt<xt.length;Mt++){const Nt=xt[Mt].camera;if(Nt){let xe=y[Nt];xe||(xe=new ny,y[Nt]=xe);const ge=g.getCameraImage(Nt);xe.sourceTexture=ge}}}}for(let xt=0;xt<z.length;xt++){const Et=I[xt],Tt=z[xt];Et!==null&&Tt!==void 0&&Tt.update(Et,Q,p||h)}yt&&yt(U,Q),Q.detectedPlanes&&s.dispatchEvent({type:"planesdetected",data:Q}),b=null}const ee=new ry;ee.setAnimationLoop(qt),this.setAnimationLoop=function(U){yt=U},this.dispose=function(){}}}const NN=new vn,gy=new he;gy.set(-1,0,0,0,1,0,0,0,1);function wN(r,e){function i(x,y){x.matrixAutoUpdate===!0&&x.updateMatrix(),y.value.copy(x.matrix)}function s(x,y){y.color.getRGB(x.fogColor.value,iy(r)),y.isFog?(x.fogNear.value=y.near,x.fogFar.value=y.far):y.isFogExp2&&(x.fogDensity.value=y.density)}function l(x,y,w,P,L){y.isNodeMaterial?y.uniformsNeedUpdate=!1:y.isMeshBasicMaterial?c(x,y):y.isMeshLambertMaterial?(c(x,y),y.envMap&&(x.envMapIntensity.value=y.envMapIntensity)):y.isMeshToonMaterial?(c(x,y),g(x,y)):y.isMeshPhongMaterial?(c(x,y),S(x,y),y.envMap&&(x.envMapIntensity.value=y.envMapIntensity)):y.isMeshStandardMaterial?(c(x,y),v(x,y),y.isMeshPhysicalMaterial&&M(x,y,L)):y.isMeshMatcapMaterial?(c(x,y),b(x,y)):y.isMeshDepthMaterial?c(x,y):y.isMeshDistanceMaterial?(c(x,y),N(x,y)):y.isMeshNormalMaterial?c(x,y):y.isLineBasicMaterial?(h(x,y),y.isLineDashedMaterial&&d(x,y)):y.isPointsMaterial?m(x,y,w,P):y.isSpriteMaterial?p(x,y):y.isShadowMaterial?(x.color.value.copy(y.color),x.opacity.value=y.opacity):y.isShaderMaterial&&(y.uniformsNeedUpdate=!1)}function c(x,y){x.opacity.value=y.opacity,y.color&&x.diffuse.value.copy(y.color),y.emissive&&x.emissive.value.copy(y.emissive).multiplyScalar(y.emissiveIntensity),y.map&&(x.map.value=y.map,i(y.map,x.mapTransform)),y.alphaMap&&(x.alphaMap.value=y.alphaMap,i(y.alphaMap,x.alphaMapTransform)),y.bumpMap&&(x.bumpMap.value=y.bumpMap,i(y.bumpMap,x.bumpMapTransform),x.bumpScale.value=y.bumpScale,y.side===ai&&(x.bumpScale.value*=-1)),y.normalMap&&(x.normalMap.value=y.normalMap,i(y.normalMap,x.normalMapTransform),x.normalScale.value.copy(y.normalScale),y.side===ai&&x.normalScale.value.negate()),y.displacementMap&&(x.displacementMap.value=y.displacementMap,i(y.displacementMap,x.displacementMapTransform),x.displacementScale.value=y.displacementScale,x.displacementBias.value=y.displacementBias),y.emissiveMap&&(x.emissiveMap.value=y.emissiveMap,i(y.emissiveMap,x.emissiveMapTransform)),y.specularMap&&(x.specularMap.value=y.specularMap,i(y.specularMap,x.specularMapTransform)),y.alphaTest>0&&(x.alphaTest.value=y.alphaTest);const w=e.get(y),P=w.envMap,L=w.envMapRotation;P&&(x.envMap.value=P,x.envMapRotation.value.setFromMatrix4(NN.makeRotationFromEuler(L)).transpose(),P.isCubeTexture&&P.isRenderTargetTexture===!1&&x.envMapRotation.value.premultiply(gy),x.reflectivity.value=y.reflectivity,x.ior.value=y.ior,x.refractionRatio.value=y.refractionRatio),y.lightMap&&(x.lightMap.value=y.lightMap,x.lightMapIntensity.value=y.lightMapIntensity,i(y.lightMap,x.lightMapTransform)),y.aoMap&&(x.aoMap.value=y.aoMap,x.aoMapIntensity.value=y.aoMapIntensity,i(y.aoMap,x.aoMapTransform))}function h(x,y){x.diffuse.value.copy(y.color),x.opacity.value=y.opacity,y.map&&(x.map.value=y.map,i(y.map,x.mapTransform))}function d(x,y){x.dashSize.value=y.dashSize,x.totalSize.value=y.dashSize+y.gapSize,x.scale.value=y.scale}function m(x,y,w,P){x.diffuse.value.copy(y.color),x.opacity.value=y.opacity,x.size.value=y.size*w,x.scale.value=P*.5,y.map&&(x.map.value=y.map,i(y.map,x.uvTransform)),y.alphaMap&&(x.alphaMap.value=y.alphaMap,i(y.alphaMap,x.alphaMapTransform)),y.alphaTest>0&&(x.alphaTest.value=y.alphaTest)}function p(x,y){x.diffuse.value.copy(y.color),x.opacity.value=y.opacity,x.rotation.value=y.rotation,y.map&&(x.map.value=y.map,i(y.map,x.mapTransform)),y.alphaMap&&(x.alphaMap.value=y.alphaMap,i(y.alphaMap,x.alphaMapTransform)),y.alphaTest>0&&(x.alphaTest.value=y.alphaTest)}function S(x,y){x.specular.value.copy(y.specular),x.shininess.value=Math.max(y.shininess,1e-4)}function g(x,y){y.gradientMap&&(x.gradientMap.value=y.gradientMap)}function v(x,y){x.metalness.value=y.metalness,y.metalnessMap&&(x.metalnessMap.value=y.metalnessMap,i(y.metalnessMap,x.metalnessMapTransform)),x.roughness.value=y.roughness,y.roughnessMap&&(x.roughnessMap.value=y.roughnessMap,i(y.roughnessMap,x.roughnessMapTransform)),y.envMap&&(x.envMapIntensity.value=y.envMapIntensity)}function M(x,y,w){x.ior.value=y.ior,y.diffuseRoughness>0&&(x.diffuseRoughness.value=y.diffuseRoughness,y.diffuseRoughnessMap&&(x.diffuseRoughnessMap.value=y.diffuseRoughnessMap,i(y.diffuseRoughnessMap,x.diffuseRoughnessMapTransform))),y.sheen>0&&(x.sheenColor.value.copy(y.sheenColor).multiplyScalar(y.sheen),x.sheenRoughness.value=y.sheenRoughness,y.sheenColorMap&&(x.sheenColorMap.value=y.sheenColorMap,i(y.sheenColorMap,x.sheenColorMapTransform)),y.sheenRoughnessMap&&(x.sheenRoughnessMap.value=y.sheenRoughnessMap,i(y.sheenRoughnessMap,x.sheenRoughnessMapTransform))),y.clearcoat>0&&(x.clearcoat.value=y.clearcoat,x.clearcoatRoughness.value=y.clearcoatRoughness,y.clearcoatMap&&(x.clearcoatMap.value=y.clearcoatMap,i(y.clearcoatMap,x.clearcoatMapTransform)),y.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=y.clearcoatRoughnessMap,i(y.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),y.clearcoatNormalMap&&(x.clearcoatNormalMap.value=y.clearcoatNormalMap,i(y.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(y.clearcoatNormalScale),y.side===ai&&x.clearcoatNormalScale.value.negate())),y.dispersion>0&&(x.dispersion.value=y.dispersion),y.retroreflectivity>0&&(x.retroreflectivity.value=y.retroreflectivity),y.iridescence>0&&(x.iridescence.value=y.iridescence,x.iridescenceIOR.value=y.iridescenceIOR,x.iridescenceThicknessMinimum.value=y.iridescenceThicknessMinimum,x.iridescenceThicknessMaximum.value=y.iridescenceThicknessMaximum,y.iridescenceMap&&(x.iridescenceMap.value=y.iridescenceMap,i(y.iridescenceMap,x.iridescenceMapTransform)),y.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=y.iridescenceThicknessMap,i(y.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),y.transmission>0&&(x.transmission.value=y.transmission,x.transmissionSamplerMap.value=w.texture,x.transmissionSamplerSize.value.set(w.width,w.height),y.transmissionMap&&(x.transmissionMap.value=y.transmissionMap,i(y.transmissionMap,x.transmissionMapTransform)),x.thickness.value=y.thickness,y.thicknessMap&&(x.thicknessMap.value=y.thicknessMap,i(y.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=y.attenuationDistance,x.attenuationColor.value.copy(y.attenuationColor)),y.anisotropy>0&&(x.anisotropyVector.value.set(y.anisotropy*Math.cos(y.anisotropyRotation),y.anisotropy*Math.sin(y.anisotropyRotation)),y.anisotropyMap&&(x.anisotropyMap.value=y.anisotropyMap,i(y.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=y.specularIntensity,x.specularColor.value.copy(y.specularColor),y.specularColorMap&&(x.specularColorMap.value=y.specularColorMap,i(y.specularColorMap,x.specularColorMapTransform)),y.specularIntensityMap&&(x.specularIntensityMap.value=y.specularIntensityMap,i(y.specularIntensityMap,x.specularIntensityMapTransform))}function b(x,y){y.matcap&&(x.matcap.value=y.matcap)}function N(x,y){const w=e.get(y).light;x.referencePosition.value.setFromMatrixPosition(w.matrixWorld),x.nearDistance.value=w.shadow.camera.near,x.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:s,refreshMaterialUniforms:l}}function DN(r,e,i,s){let l={},c={};function h(w,P){const L=P.program;s.uniformBlockBinding(w,L,l[w.id])}function d(w,P){let L=l[w.id];L===void 0&&(b(w),L=m(w),l[w.id]=L,w.addEventListener("dispose",x));const z=P.program;s.updateUBOMapping(w,z);const I=e.render.frame;c[w.id]!==I&&(p(w),c[w.id]=I)}function m(w){const P=r.createBuffer(),L=w.__size,z=w.usage;return r.bindBuffer(r.UNIFORM_BUFFER,P),r.bufferData(r.UNIFORM_BUFFER,L,z),r.bindBuffer(r.UNIFORM_BUFFER,null),P}function p(w){const P=l[w.id],L=w.uniforms,z=w.__cache;r.bindBuffer(r.UNIFORM_BUFFER,P);for(let I=0,E=L.length;I<E;I++){const D=L[I];if(Array.isArray(D))for(let J=0,F=D.length;J<F;J++)S(D[J],I,J,z);else S(D,I,0,z)}r.bindBuffer(r.UNIFORM_BUFFER,null)}function S(w,P,L,z){if(v(w,P,L,z)===!0){const I=w.__offset,E=w.value;if(Array.isArray(E)){let D=0;for(let J=0;J<E.length;J++){const F=E[J],X=N(F,!0);g(F,w.__data,D),D+=X.storage/Float32Array.BYTES_PER_ELEMENT}}else g(E,w.__data,0);r.bufferSubData(r.UNIFORM_BUFFER,I,w.__data)}}function g(w,P,L){typeof w=="number"||typeof w=="boolean"?P[L]=w:w.isMatrix3?(P[L]=w.elements[0],P[L+1]=w.elements[1],P[L+2]=w.elements[2],P[L+3]=0,P[L+4]=w.elements[3],P[L+5]=w.elements[4],P[L+6]=w.elements[5],P[L+7]=0,P[L+8]=w.elements[6],P[L+9]=w.elements[7],P[L+10]=w.elements[8],P[L+11]=0):ArrayBuffer.isView(w)?P.set(w.subarray(0,P.length-L),L):w.toArray(P,L)}function v(w,P,L,z){const I=w.value,E=P+"_"+L;if(Array.isArray(I)){z[E]===void 0&&(z[E]=[]);const D=z[E];let J=!1;for(let F=0;F<I.length;F++)M(I[F],D,F)===!0&&(J=!0);return J}return M(I,z,E)}function M(w,P,L){if(P[L]===void 0)return typeof w=="number"||typeof w=="boolean"?P[L]=w:ArrayBuffer.isView(w)?P[L]=w.slice():P[L]=w.clone(),!0;{const z=P[L];if(typeof w=="number"||typeof w=="boolean"){if(z!==w)return P[L]=w,!0}else{if(ArrayBuffer.isView(w))return!0;if(z.equals(w)===!1)return z.copy(w),!0}}return!1}function b(w){const P=w.uniforms;let L=0;const z=16;for(let E=0,D=P.length;E<D;E++){const J=Array.isArray(P[E])?P[E]:[P[E]];for(let F=0,X=J.length;F<X;F++){const $=J[F],lt=Array.isArray($.value)?$.value:[$.value],G=Array.isArray(P[E])||Array.isArray($.value);let et=L;for(let q=0,ct=lt.length;q<ct;q++){const at=lt[q],ht=N(at,G),yt=L%z,qt=yt%ht.boundary,ee=yt+qt;L+=qt,ee!==0&&z-ee<ht.storage&&(L+=z-ee),q===0&&(et=L),L+=ht.storage}const Y=$.type==="int"?Int32Array:$.type==="uint"?Uint32Array:Float32Array;$.__data=new Y((L-et)/Float32Array.BYTES_PER_ELEMENT),$.__offset=et}}const I=L%z;return I>0&&(L+=z-I),w.__size=L,w.__cache={},this}function N(w,P){const L={boundary:0,storage:0};return typeof w=="number"||typeof w=="boolean"?(L.boundary=4,L.storage=4):w.isVector2?(L.boundary=8,L.storage=8):w.isVector3||w.isColor?(L.boundary=16,L.storage=12):w.isVector4?(L.boundary=16,L.storage=16):w.isMatrix3?(L.boundary=16,L.storage=48):w.isMatrix4?(L.boundary=16,L.storage=64):w.isTexture?fe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(w)?(L.boundary=16,L.storage=w.byteLength):fe("WebGLRenderer: Unsupported uniform value type.",w),P===!0&&(L.boundary=16,L.storage=Math.ceil(L.storage/16)*16),L}function x(w){const P=w.target;P.removeEventListener("dispose",x),r.deleteBuffer(l[P.id]),delete l[P.id],delete c[P.id]}function y(){for(const w in l)r.deleteBuffer(l[w]);l={},c={}}return{bind:h,update:d,dispose:y}}const UN=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let ia=null;function LN(){return ia===null&&(ia=new D1(UN,16,16,nr,ca),ia.name="DFG_LUT",ia.minFilter=ii,ia.magFilter=ii,ia.wrapS=La,ia.wrapT=La,ia.generateMipmaps=!1,ia.needsUpdate=!0),ia}class ON{constructor(e={}){const{canvas:i=e1(),context:s=null,depth:l=!0,stencil:c=!1,alpha:h=!1,antialias:d=!1,premultipliedAlpha:m=!0,preserveDrawingBuffer:p=!1,powerPreference:S="default",failIfMajorPerformanceCaveat:g=!1,reversedDepthBuffer:v=!1,outputBufferType:M=Di}=e;this.isWebGLRenderer=!0;let b;if(s!==null){if(typeof WebGLRenderingContext<"u"&&s instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");b=s.getContextAttributes().alpha}else b=h;const N=M,x=new Set([vm,_m,gm]),y=new Set([Di,ua,Ul,vo,pm,mm]),w=new Uint32Array(4),P=new Int32Array(4),L={textures:[],min:[],max:[],resolution:[]};let z=null,I=null;const E=[],D=[];let J=null;this.domElement=i,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Pa,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const F=this;let X=!1,$=null,lt=null,G=null,et=null;this._outputColorSpace=Ni;let Y=0,q=0,ct=null,at=-1,ht=null;const yt=new hn,qt=new hn;let ee=null;const U=new Ve(0);let Q=0,xt=i.width,Et=i.height,Tt=1,Gt=null,$t=null;const Mt=new hn(0,0,xt,Et),Nt=new hn(0,0,xt,Et);let xe=!1;const ge=new Xc,Je=new Mm;let Oe=!1,Ce=!1;const se=new vn,rn=new ft,$e=new hn,kt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ie=!1;function He(){return ct===null?Tt:1}let W=s;function dn(C,V){return i.getContext(C,V)}let Ee,je,Bt,Ke,ne,le,O,A,nt,Rt,St,Ut,It,dt,gt,Lt,H,mt,pt,Ot,Ct,Pt,Jt;try{const C={alpha:!0,depth:l,stencil:c,antialias:d,premultipliedAlpha:m,preserveDrawingBuffer:p,powerPreference:S,failIfMajorPerformanceCaveat:g};if("setAttribute"in i&&i.setAttribute("data-engine",`three.js r${hm}`),i.addEventListener("webglcontextlost",Yt,!1),i.addEventListener("webglcontextrestored",de,!1),i.addEventListener("webglcontextcreationerror",Vt,!1),W===null){const V="webgl2";if(W=dn(V,C),W===null)throw dn(V)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ae()}catch(C){throw i.removeEventListener("webglcontextlost",Yt,!1),i.removeEventListener("webglcontextrestored",de,!1),i.removeEventListener("webglcontextcreationerror",Vt,!1),Fe("WebGLRenderer: "+C.message),C}function ae(){Ee=new zC(W),Ee.init(),Ct=new TN(W,Ee),je=new AC(W,Ee,e,Ct),Bt=new MN(W,Ee),je.reversedDepthBuffer&&v&&Bt.buffers.depth.setReversed(!0),lt=W.createFramebuffer(),G=W.createFramebuffer(),et=W.createFramebuffer(),Ke=new HC(W),ne=new lN,le=new EN(W,Ee,Bt,ne,je,Ct,Ke),O=new IC(F),A=new V1(W),Pt=new TC(W,A),nt=new BC(W,A,Ke,Pt),Rt=new VC(W,nt,A,Pt,Ke),mt=new GC(W,je,le),gt=new RC(ne),St=new oN(F,O,Ee,je,Pt,gt),Ut=new wN(F,ne),It=new cN,dt=new gN(Ee),H=new EC(F,O,Bt,Rt,b,m),Lt=new yN(F,Rt,je),Jt=new DN(W,Ke,je,Bt),pt=new bC(W,Ee,Ke),Ot=new FC(W,Ee,Ke),Ke.programs=St.programs,F.capabilities=je,F.extensions=Ee,F.properties=ne,F.renderLists=It,F.shadowMap=Lt,F.state=Bt,F.info=Ke}N!==Di&&(J=new XC(N,i.width,i.height,d,l,c));const At=new CN(F,W);this.xr=At,this.getContext=function(){return W},this.getContextAttributes=function(){return W.getContextAttributes()},this.forceContextLoss=function(){const C=Ee.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){const C=Ee.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return Tt},this.setPixelRatio=function(C){C!==void 0&&(Tt=C,this.setSize(xt,Et,!1))},this.getSize=function(C){return C.set(xt,Et)},this.setSize=function(C,V,ut=!0){if(At.isPresenting){fe("WebGLRenderer: Can't change size while VR device is presenting.");return}xt=C,Et=V,i.width=Math.floor(C*Tt),i.height=Math.floor(V*Tt),ut===!0&&(i.style.width=C+"px",i.style.height=V+"px"),J!==null&&J.setSize(i.width,i.height),this.setViewport(0,0,C,V)},this.getDrawingBufferSize=function(C){return C.set(xt*Tt,Et*Tt).floor()},this.setDrawingBufferSize=function(C,V,ut){xt=C,Et=V,Tt=ut,i.width=Math.floor(C*ut),i.height=Math.floor(V*ut),this.setViewport(0,0,C,V)},this.setEffects=function(C){if(N===Di){Fe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(C){for(let V=0;V<C.length;V++)if(C[V].isOutputPass===!0){fe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}J.setEffects(C||[])},this.getCurrentViewport=function(C){return C.copy(yt)},this.getViewport=function(C){return C.copy(Mt)},this.setViewport=function(C,V,ut,it){C.isVector4?Mt.set(C.x,C.y,C.z,C.w):Mt.set(C,V,ut,it),Bt.viewport(yt.copy(Mt).multiplyScalar(He()).round())},this.getScissor=function(C){return C.copy(Nt)},this.setScissor=function(C,V,ut,it){C.isVector4?Nt.set(C.x,C.y,C.z,C.w):Nt.set(C,V,ut,it),Bt.scissor(qt.copy(Nt).multiplyScalar(He()).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(C){Bt.setScissorTest(xe=C)},this.setOpaqueSort=function(C){Gt=C},this.setTransparentSort=function(C){$t=C},this.getClearColor=function(C){return C.copy(H.getClearColor())},this.setClearColor=function(){H.setClearColor(...arguments)},this.getClearAlpha=function(){return H.getClearAlpha()},this.setClearAlpha=function(){H.setClearAlpha(...arguments)},this.clear=function(C=!0,V=!0,ut=!0){let it=0;if(C){let st=!1;if(ct!==null){const wt=ct.texture.format;st=x.has(wt)}if(st){const wt=ct.texture.type,Wt=y.has(wt),Dt=H.getClearColor(),Ft=H.getClearAlpha(),Kt=Dt.r,re=Dt.g,pe=Dt.b;Wt?(w[0]=Kt,w[1]=re,w[2]=pe,w[3]=Ft,W.clearBufferuiv(W.COLOR,0,w)):(P[0]=Kt,P[1]=re,P[2]=pe,P[3]=Ft,W.clearBufferiv(W.COLOR,0,P))}else it|=W.COLOR_BUFFER_BIT}V&&(it|=W.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ut&&(it|=W.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),it!==0&&W.clear(it)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(C){C.setRenderer(this),$=C},this.dispose=function(){i.removeEventListener("webglcontextlost",Yt,!1),i.removeEventListener("webglcontextrestored",de,!1),i.removeEventListener("webglcontextcreationerror",Vt,!1),H.dispose(),It.dispose(),dt.dispose(),le.dispose(),ne.dispose(),O.dispose(),Rt.dispose(),nt.dispose(),Pt.dispose(),Jt.dispose(),St.dispose(),At.dispose(),At.removeEventListener("sessionstart",Ba),At.removeEventListener("sessionend",Eo),fa.stop()};function Yt(C){C.preventDefault(),ix("WebGLRenderer: Context Lost."),X=!0}function de(){ix("WebGLRenderer: Context Restored."),X=!1;const C=Ke.autoReset,V=Lt.enabled,ut=Lt.autoUpdate,it=Lt.needsUpdate,st=Lt.type;ae(),Ke.autoReset=C,Lt.enabled=V,Lt.autoUpdate=ut,Lt.needsUpdate=it,Lt.type=st}function Vt(C){Fe("WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function Ie(C){const V=C.target;V.removeEventListener("dispose",Ie),on(V)}function on(C){si(C),ne.remove(C)}function si(C){const V=ne.get(C).programs;V!==void 0&&(V.forEach(function(ut){St.releaseProgram(ut)}),C.isShaderMaterial&&St.releaseShaderCache(C))}this.renderBufferDirect=function(C,V,ut,it,st,wt){V===null&&(V=kt);const Wt=st.isMesh&&st.matrixWorld.determinantAffine()<0,Dt=Bl(C,V,ut,it,st);Bt.setMaterial(it,Wt);let Ft=ut.index,Kt=1;if(it.wireframe===!0){if(Ft=nt.getWireframeAttribute(ut),Ft===void 0)return;Kt=2}const re=ut.drawRange,pe=ut.attributes.position;let zt=re.start*Kt,ye=(re.start+re.count)*Kt;wt!==null&&(zt=Math.max(zt,wt.start*Kt),ye=Math.min(ye,(wt.start+wt.count)*Kt)),Ft!==null?(zt=Math.max(zt,0),ye=Math.min(ye,Ft.count)):pe!=null&&(zt=Math.max(zt,0),ye=Math.min(ye,pe.count));const ln=ye-zt;if(ln<0||ln===1/0)return;Pt.setup(st,it,Dt,ut,Ft);let ke,Ne=pt;if(Ft!==null&&(ke=A.get(Ft),Ne=Ot,Ne.setIndex(ke)),st.isMesh)it.wireframe===!0?(Bt.setLineWidth(it.wireframeLinewidth*He()),Ne.setMode(W.LINES)):Ne.setMode(W.TRIANGLES);else if(st.isLine){let un=it.linewidth;un===void 0&&(un=1),Bt.setLineWidth(un*He()),st.isLineSegments?Ne.setMode(W.LINES):st.isLineLoop?Ne.setMode(W.LINE_LOOP):Ne.setMode(W.LINE_STRIP)}else st.isPoints?Ne.setMode(W.POINTS):st.isSprite&&Ne.setMode(W.TRIANGLES);if(st.isBatchedMesh)if(Ee.get("WEBGL_multi_draw"))Ne.renderMultiDraw(st._multiDrawStarts,st._multiDrawCounts,st._multiDrawCount);else{const un=st._multiDrawStarts,Zt=st._multiDrawCounts,Cn=st._multiDrawCount,Ue=Ft?A.get(Ft).bytesPerElement:1,ha=ne.get(it).currentProgram.getUniforms();for(let ue=0;ue<Cn;ue++)ha.setValue(W,"_gl_DrawID",ue),Ne.render(un[ue]/Ue,Zt[ue])}else if(st.isInstancedMesh)Ne.renderInstances(zt,ln,st.count);else if(ut.isInstancedBufferGeometry){const un=ut._maxInstanceCount!==void 0?ut._maxInstanceCount:1/0,Zt=Math.min(ut.instanceCount,un);Ne.renderInstances(zt,ln,Zt)}else Ne.render(zt,ln)};function As(C,V,ut,it){$!==null&&C.isNodeMaterial&&$.setObject(it,C),Oe===!0&&gt.setState(C,ut,!1),C.transparent===!0&&C.side===Ua&&C.forceSinglePass===!1?(C.side=ai,C.needsUpdate=!0,Ha(C,V,it),C.side=er,C.needsUpdate=!0,Ha(C,V,it),C.side=Ua):Ha(C,V,it)}this.compile=function(C,V,ut=null){ut===null&&(ut=C),$!==null&&$.renderStart(C,V,ut),I=dt.get(ut),I.init(V),D.push(I),ut.traverseVisible(function(st){st.isLight&&st.layers.test(V.layers)&&(I.pushLight(st),st.castShadow&&I.pushShadow(st))}),C!==ut&&C.traverseVisible(function(st){st.isLight&&st.layers.test(V.layers)&&(I.pushLight(st),st.castShadow&&I.pushShadow(st))}),I.setupLights(),$!==null&&$.updateLights(I.state.lightsArray),Ce=this.localClippingEnabled,Oe=gt.init(this.clippingPlanes,Ce),Oe===!0&&gt.setGlobalState(this.clippingPlanes,V),$!==null&&Lt.render(I.state.shadowsArray,ut,V);const it=new Set;return C.traverse(function(st){if(!(st.isMesh||st.isPoints||st.isLine||st.isSprite))return;const wt=st.material;if(wt)if(Array.isArray(wt))for(let Wt=0;Wt<wt.length;Wt++){const Dt=wt[Wt];As(Dt,ut,V,st),it.add(Dt)}else As(wt,ut,V,st),it.add(wt)}),I=D.pop(),$!==null&&$.renderEnd(),it},this.compileAsync=function(C,V,ut=null){const it=this.compile(C,V,ut);return new Promise(st=>{function wt(){if(it.forEach(function(Wt){const Ft=ne.get(Wt).currentProgram;(Ft===void 0||Ft.isReady())&&it.delete(Wt)}),it.size===0){st(C);return}setTimeout(wt,10)}Ee.get("KHR_parallel_shader_compile")!==null?wt():setTimeout(wt,10)})};let Ui=null;function rr(C){Ui&&Ui(C)}function Ba(){fa.stop()}function Eo(){fa.start()}const fa=new ry;fa.setAnimationLoop(rr),typeof self<"u"&&fa.setContext(self),this.setAnimationLoop=function(C){Ui=C,At.setAnimationLoop(C),C===null?fa.stop():fa.start()},At.addEventListener("sessionstart",Ba),At.addEventListener("sessionend",Eo),this.render=function(C,V){if(V!==void 0&&V.isCamera!==!0){Fe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(X===!0)return;$!==null&&$.renderStart(C,V);const ut=At.enabled===!0&&At.isPresenting===!0,it=J!==null&&(ct===null||ut)&&J.begin(F,ct);if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),V.parent===null&&V.matrixWorldAutoUpdate===!0&&V.updateMatrixWorld(),At.enabled===!0&&At.isPresenting===!0&&(J===null||J.isCompositing()===!1)&&(At.cameraAutoUpdate===!0&&At.updateCamera(V),V=At.getCamera()),C.isScene===!0&&C.onBeforeRender(F,C,V,ct),I=dt.get(C,D.length),I.init(V),I.state.textureUnits=le.getTextureUnits(),D.push(I),se.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),V.isArrayCamera?Je.setFromArrayCamera(V):ge.setFromProjectionMatrix(se,Xi,V.reversedDepth),Ce=this.localClippingEnabled,Oe=gt.init(this.clippingPlanes,Ce),z=It.get(C,E.length),z.init(),E.push(z),this.info.render.frame++,At.enabled===!0&&At.isPresenting===!0){const Wt=F.xr.getDepthSensingMesh();Wt!==null&&or(Wt,V,-1/0,F.sortObjects)}or(C,V,0,F.sortObjects),z.finish(),$!==null&&$.updateLights(I.state.lightsArray),F.sortObjects===!0&&z.sort(Gt,$t),ie=At.enabled===!1||At.isPresenting===!1||At.hasDepthSensing()===!1,ie&&H.addToRenderList(z,C),this.info.autoReset===!0&&this.info.reset(),Oe===!0&&gt.beginShadows();const st=I.state.shadowsArray;if(Lt.render(st,C,V),Oe===!0&&gt.endShadows(),(it&&J.hasRenderPass())===!1){const Wt=z.opaque,Dt=z.transmissive;if(I.setupLights(),V.isArrayCamera){const Ft=V.cameras;if(Dt.length>0)for(let Kt=0,re=Ft.length;Kt<re;Kt++){const pe=Ft[Kt];Fa(Wt,Dt,C,pe)}ie&&H.render(C);for(let Kt=0,re=Ft.length;Kt<re;Kt++){const pe=Ft[Kt];lr(z,C,pe,pe.viewport)}}else Dt.length>0&&Fa(Wt,Dt,C,V),ie&&H.render(C),lr(z,C,V)}ct!==null&&q===0&&(le.updateMultisampleRenderTarget(ct),le.updateRenderTargetMipmap(ct)),it&&J.end(F),C.isScene===!0&&C.onAfterRender(F,C,V),Pt.resetDefaultState(),at=-1,ht=null,D.pop(),D.length>0?(I=D[D.length-1],le.setTextureUnits(I.state.textureUnits),Oe===!0&&gt.setGlobalState(F.clippingPlanes,I.state.camera)):I=null,E.pop(),E.length>0?z=E[E.length-1]:z=null,$!==null&&$.renderEnd()};function or(C,V,ut,it){if(C.visible===!1)return;if(C.layers.test(V.layers)){if(C.isGroup)ut=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(V);else if(C.isLight)I.pushLight(C),C.castShadow&&I.pushShadow(C);else if(C.isSprite){const Wt=V.isArrayCamera?Je:ge;if(!C.frustumCulled||C.intersectsFrustum(Wt)){it&&$e.setFromMatrixPosition(C.matrixWorld).applyMatrix4(se);const Dt=Rt.update(C),Ft=C.material;Ft.visible&&z.push(C,Dt,Ft,ut,$e.z,null,V)}}else if(C.isMesh||C.isLine||C.isPoints){const Wt=V.isArrayCamera?Je:ge;if(!C.frustumCulled||C.intersectsFrustum(Wt)){const Dt=Rt.update(C),Ft=C.material;if(it&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),$e.copy(C.boundingSphere.center)):(Dt.boundingSphere===null&&Dt.computeBoundingSphere(),$e.copy(Dt.boundingSphere.center)),$e.applyMatrix4(C.matrixWorld).applyMatrix4(se)),Array.isArray(Ft)){const Kt=Dt.groups;for(let re=0,pe=Kt.length;re<pe;re++){const zt=Kt[re],ye=Ft[zt.materialIndex];ye&&ye.visible&&z.push(C,Dt,ye,ut,$e.z,zt,V)}}else Ft.visible&&z.push(C,Dt,Ft,ut,$e.z,null,V)}}}const wt=C.children;for(let Wt=0,Dt=wt.length;Wt<Dt;Wt++)or(wt[Wt],V,ut,it)}function lr(C,V,ut,it){const{opaque:st,transmissive:wt,transparent:Wt}=C;I.setupLightsView(ut),Oe===!0&&gt.setGlobalState(F.clippingPlanes,ut),it&&Bt.viewport(yt.copy(it)),st.length>0&&ur(st,V,ut),wt.length>0&&ur(wt,V,ut),Wt.length>0&&ur(Wt,V,ut),Bt.buffers.depth.setTest(!0),Bt.buffers.depth.setMask(!0),Bt.buffers.color.setMask(!0),Bt.setPolygonOffset(!1)}function Fa(C,V,ut,it){if((ut.isScene===!0?ut.overrideMaterial:null)!==null)return;if(I.state.transmissionRenderTarget[it.id]===void 0){const zt=Ee.has("EXT_color_buffer_half_float")||Ee.has("EXT_color_buffer_float");I.state.transmissionRenderTarget[it.id]=new la(1,1,{generateMipmaps:!0,type:zt?ca:Di,minFilter:ys,samples:Math.max(4,je.samples),stencilBuffer:c,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:we.workingColorSpace})}const wt=I.state.transmissionRenderTarget[it.id],Wt=it.viewport||yt;wt.setSize(Wt.z*F.transmissionResolutionScale,Wt.w*F.transmissionResolutionScale);const Dt=F.getRenderTarget(),Ft=F.getActiveCubeFace(),Kt=F.getActiveMipmapLevel();F.setRenderTarget(wt),F.getClearColor(U),Q=F.getClearAlpha(),Q<1&&F.setClearColor(16777215,.5),F.clear(),ie&&H.render(ut);const re=F.toneMapping;F.toneMapping=Pa;const pe=it.viewport;if(it.viewport!==void 0&&(it.viewport=void 0),I.setupLightsView(it),Oe===!0&&gt.setGlobalState(F.clippingPlanes,it),ur(C,ut,it),le.updateMultisampleRenderTarget(wt),le.updateRenderTargetMipmap(wt),Ee.has("WEBGL_multisampled_render_to_texture")===!1){let zt=!1;for(let ye=0,ln=V.length;ye<ln;ye++){const ke=V[ye],{object:Ne,geometry:un,material:Zt,group:Cn}=ke;if(Zt.side===Ua&&Ne.layers.test(it.layers)){const Ue=Zt.side;Zt.side=ai,Zt.needsUpdate=!0,To(Ne,ut,it,un,Zt,Cn),Zt.side=Ue,Zt.needsUpdate=!0,zt=!0}}zt===!0&&(le.updateMultisampleRenderTarget(wt),le.updateRenderTargetMipmap(wt))}F.setRenderTarget(Dt,Ft,Kt),F.setClearColor(U,Q),pe!==void 0&&(it.viewport=pe),F.toneMapping=re}function ur(C,V,ut){const it=V.isScene===!0?V.overrideMaterial:null;for(let st=0,wt=C.length;st<wt;st++){const Wt=C[st],{object:Dt,geometry:Ft,group:Kt}=Wt;let re=Wt.material;re.allowOverride===!0&&it!==null&&(re=it),Dt.layers.test(ut.layers)&&To(Dt,V,ut,Ft,re,Kt)}}function To(C,V,ut,it,st,wt){$!==null&&st.isNodeMaterial&&$.setObject(C,st),C.onBeforeRender(F,V,ut,it,st,wt),C.modelViewMatrix.multiplyMatrices(ut.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),st.onBeforeRender(F,V,ut,it,C,wt),st.transparent===!0&&st.side===Ua&&st.forceSinglePass===!1?(st.side=ai,st.needsUpdate=!0,F.renderBufferDirect(ut,V,it,st,C,wt),st.side=er,st.needsUpdate=!0,F.renderBufferDirect(ut,V,it,st,C,wt),st.side=Ua):F.renderBufferDirect(ut,V,it,st,C,wt),C.onAfterRender(F,V,ut,it,st,wt)}function bo(C){let V=0;for(const ut of C)ut.texture!==null&&V++;return V}function Ha(C,V,ut){V.isScene!==!0&&(V=kt);const it=ne.get(C),st=I.state.lights,wt=I.state.shadowsArray,Wt=st.state.version,Dt=St.getParameters(C,st.state,wt,V,ut,I.state.lightProbeGridArray),Ft=St.getProgramCacheKey(Dt);let Kt=it.programs;it.environment=C.isMeshStandardMaterial||C.isMeshLambertMaterial||C.isMeshPhongMaterial?V.environment:null,it.fog=V.fog;const re=C.isMeshStandardMaterial||C.isMeshLambertMaterial&&!C.envMap||C.isMeshPhongMaterial&&!C.envMap;it.envMap=O.get(C.envMap||it.environment,re),it.envMapRotation=it.environment!==null&&C.envMap===null?V.environmentRotation:C.envMapRotation,Kt===void 0&&(C.addEventListener("dispose",Ie),Kt=new Map,it.programs=Kt,it.programVariants=new Map);let pe=Kt.get(Ft);if(pe!==void 0){if(it.currentProgram===pe&&it.lightsStateVersion===Wt)return Ro(C,Dt),pe}else Dt.uniforms=St.getUniforms(C),$!==null&&C.isNodeMaterial&&$.build(C,ut,Dt),C.onBeforeCompile(Dt,F),pe=St.acquireProgram(Dt,Ft),Kt.set(Ft,pe),it.uniforms=Dt.uniforms;const zt=it.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(zt.clippingPlanes=gt.uniform),Ro(C,Dt),it.needsLights=Tn(C),it.lightsStateVersion=Wt,it.needsLights&&(zt.ambientLightColor.value=st.state.ambient,zt.lightProbe.value=st.state.probe,zt.sunLights.value=st.state.sun,zt.sunLightShadows.value=st.state.sunShadow,zt.directionalLights.value=st.state.directional,zt.directionalLightShadows.value=st.state.directionalShadow,zt.spotLights.value=st.state.spot,zt.spotLightShadows.value=st.state.spotShadow,zt.rectAreaLights.value=st.state.rectArea,zt.ltc_1.value=st.state.rectAreaLTC1,zt.ltc_2.value=st.state.rectAreaLTC2,zt.pointLights.value=st.state.point,zt.pointLightShadows.value=st.state.pointShadow,zt.hemisphereLights.value=st.state.hemi,zt.sunShadowMatrix.value=st.state.sunShadowMatrix,zt.sunShadowCascade.value=st.state.sunShadowCascade,zt.directionalShadowMatrix.value=st.state.directionalShadowMatrix,zt.spotLightMatrix.value=st.state.spotLightMatrix,zt.spotLightMap.value=st.state.spotLightMap,zt.pointShadowMatrix.value=st.state.pointShadowMatrix),it.numLightProbeGrids=bo(I.state.lightProbeGridArray),it.currentProgram=pe,it.uniformsList=null,pe}function Ao(C,V,ut,it,st){const wt=ne.get(C),Wt=wt.currentProgram.id+","+it+","+st;let Dt=wt.programVariants.get(Wt);return Dt===void 0?(Dt=Ha(C,V,ut),wt.programVariants.set(Wt,Dt)):(wt.currentProgram=Dt,wt.uniformsList=null,wt.outputColorSpace=it,wt.toneMapping=st),Dt}function cr(C){if(C.uniformsList===null){const V=C.currentProgram.getUniforms();C.uniformsList=Oc.seqWithValue(V.seq,C.uniforms)}return C.uniformsList}function Ro(C,V){const ut=ne.get(C);ut.outputColorSpace=V.outputColorSpace,ut.batching=V.batching,ut.batchingColor=V.batchingColor,ut.instancing=V.instancing,ut.instancingColor=V.instancingColor,ut.instancingMorph=V.instancingMorph,ut.skinning=V.skinning,ut.morphTargets=V.morphTargets,ut.morphNormals=V.morphNormals,ut.morphColors=V.morphColors,ut.morphTargetsCount=V.morphTargetsCount,ut.numClippingPlanes=V.numClippingPlanes,ut.numIntersection=V.numClipIntersection,ut.vertexAlphas=V.vertexAlphas,ut.vertexTangents=V.vertexTangents,ut.toneMapping=V.toneMapping}function Bl(C,V,ut,it,st){V.isScene!==!0&&(V=kt),le.resetTextureUnits();const wt=V.fog,Wt=it.isMeshStandardMaterial||it.isMeshLambertMaterial||it.isMeshPhongMaterial?V.environment:null,Dt=ct===null?F.outputColorSpace:ct.isXRRenderTarget===!0?ct.texture.colorSpace:we.workingColorSpace,Ft=it.isMeshStandardMaterial||it.isMeshLambertMaterial&&!it.envMap||it.isMeshPhongMaterial&&!it.envMap,Kt=O.get(it.envMap||Wt,Ft),re=it.vertexColors===!0&&!!ut.attributes.color&&ut.attributes.color.itemSize===4,pe=!!ut.attributes.tangent&&(!!it.normalMap||it.anisotropy>0),zt=!!ut.morphAttributes.position,ye=!!ut.morphAttributes.normal,ln=!!ut.morphAttributes.color;let ke=Pa;it.toneMapped&&(ct===null||ct.isXRRenderTarget===!0)&&(ke=F.toneMapping);const Ne=ut.morphAttributes.position||ut.morphAttributes.normal||ut.morphAttributes.color,un=Ne!==void 0?Ne.length:0,Zt=ne.get(it),Cn=I.state.lights;if(Oe===!0&&(Ce===!0||C!==ht)){const nn=C===ht&&it.id===at;gt.setState(it,C,nn)}let Ue=!1,ha=!1;it.version===Zt.__version?Zt.needsLights&&Zt.lightsStateVersion!==Cn.state.version||st.isBatchedMesh&&Zt.batching===!1||!st.isBatchedMesh&&Zt.batching===!0||st.isBatchedMesh&&Zt.batchingColor===!0&&st._colorsTexture===null||st.isBatchedMesh&&Zt.batchingColor===!1&&st._colorsTexture!==null||st.isInstancedMesh&&Zt.instancing===!1||!st.isInstancedMesh&&Zt.instancing===!0||st.isSkinnedMesh&&Zt.skinning===!1||!st.isSkinnedMesh&&Zt.skinning===!0||st.isInstancedMesh&&Zt.instancingColor===!0&&st.instanceColor===null||st.isInstancedMesh&&Zt.instancingColor===!1&&st.instanceColor!==null||st.isInstancedMesh&&Zt.instancingMorph===!0&&st.morphTexture===null||st.isInstancedMesh&&Zt.instancingMorph===!1&&st.morphTexture!==null||Zt.envMap!==Kt||it.fog===!0&&Zt.fog!==wt||Zt.numClippingPlanes!==void 0&&(Zt.numClippingPlanes!==gt.numPlanes||Zt.numIntersection!==gt.numIntersection)||Zt.vertexAlphas!==re||Zt.vertexTangents!==pe||Zt.morphTargets!==zt||Zt.morphNormals!==ye||Zt.morphColors!==ln||Zt.morphTargetsCount!==un||Zt.numLightProbeGrids!==bo(I.state.lightProbeGridArray)?Ue=!0:(Zt.outputColorSpace!==Dt||Zt.toneMapping!==ke)&&(ha=!0):(Ue=!0,Zt.__version=it.version);let ue=Zt.currentProgram;(Ue===!0||ha===!0)&&(ue=ha===!0?Ao(it,V,st,Dt,ke):Ha(it,V,st),$&&it.isNodeMaterial&&$.onUpdateProgram(it,ue,Zt));let Rs=!1,ri=!1,_i=!1;const me=ue.getUniforms(),ze=Zt.uniforms;if(Bt.useProgram(ue.program)&&(Rs=!0,ri=!0,_i=!0),it.id!==at&&(at=it.id,ri=!0),Rs||ht!==C){Bt.buffers.depth.getReversed()&&C.reversedDepth!==!0&&(C._reversedDepth=!0,C.updateProjectionMatrix()),me.setValue(W,"projectionMatrix",C.projectionMatrix),me.setValue(W,"viewMatrix",C.matrixWorldInverse);const pn=me.map.cameraPosition;pn!==void 0&&pn.setValue(W,rn.setFromMatrixPosition(C.matrixWorld)),je.logarithmicDepthBuffer&&me.setValue(W,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(it.isMeshPhongMaterial||it.isMeshToonMaterial||it.isMeshLambertMaterial||it.isMeshBasicMaterial||it.isMeshStandardMaterial||it.isShaderMaterial)&&me.setValue(W,"isOrthographic",C.isOrthographicCamera===!0),ht!==C&&(ht=C,ri=!0,_i=!0)}if(Zt.needsLights&&(Cn.state.sunShadowMap.length>0&&me.setValue(W,"sunShadowMap",Cn.state.sunShadowMap,le),Cn.state.directionalShadowMap.length>0&&me.setValue(W,"directionalShadowMap",Cn.state.directionalShadowMap,le),Cn.state.spotShadowMap.length>0&&me.setValue(W,"spotShadowMap",Cn.state.spotShadowMap,le),Cn.state.pointShadowMap.length>0&&me.setValue(W,"pointShadowMap",Cn.state.pointShadowMap,le)),st.isSkinnedMesh){me.setOptional(W,st,"bindMatrix"),me.setOptional(W,st,"bindMatrixInverse");const nn=st.skeleton;nn&&(nn.boneTexture===null&&nn.computeBoneTexture(),me.setValue(W,"boneTexture",nn.boneTexture,le))}st.isBatchedMesh&&(me.setOptional(W,st,"batchingTexture"),me.setValue(W,"batchingTexture",st._matricesTexture,le),me.setOptional(W,st,"batchingIdTexture"),me.setValue(W,"batchingIdTexture",st._indirectTexture,le),me.setOptional(W,st,"batchingColorTexture"),st._colorsTexture!==null&&me.setValue(W,"batchingColorTexture",st._colorsTexture,le));const Zn=ut.morphAttributes;if((Zn.position!==void 0||Zn.normal!==void 0||Zn.color!==void 0)&&mt.update(st,ut,ue),(ri||Zt.receiveShadow!==st.receiveShadow)&&(Zt.receiveShadow=st.receiveShadow,me.setValue(W,"receiveShadow",st.receiveShadow)),(it.isMeshStandardMaterial||it.isMeshLambertMaterial||it.isMeshPhongMaterial)&&it.envMap===null&&V.environment!==null&&(ze.envMapIntensity.value=V.environmentIntensity),ze.dfgLUT!==void 0&&(ze.dfgLUT.value=LN()),ri){if(me.setValue(W,"toneMappingExposure",F.toneMappingExposure),Zt.needsLights&&Li(ze,_i),wt&&it.fog===!0&&Ut.refreshFogUniforms(ze,wt),Ut.refreshMaterialUniforms(ze,it,Tt,Et,I.state.transmissionRenderTarget[C.id]),Zt.needsLights&&Zt.numLightProbeGrids>0){const nn=L;let pn=0;for(const vi of I.state.lightProbeGridArray)vi.texture!==null&&(nn.textures[pn]=vi.texture,nn.min[pn]=vi.boundingBox.min,nn.max[pn]=vi.boundingBox.max,nn.resolution[pn]=vi.resolution,pn++);for(const vi in nn)nn[vi].length=pn;ze.probesSH.value=nn.textures,ze.probesMin.value=nn.min,ze.probesMax.value=nn.max,ze.probesResolution.value=nn.resolution}Oc.upload(W,cr(Zt),ze,le)}if(it.isShaderMaterial&&it.uniformsNeedUpdate===!0&&(Oc.upload(W,cr(Zt),ze,le),it.uniformsNeedUpdate=!1),it.isSpriteMaterial&&me.setValue(W,"center",st.center),me.setValue(W,"modelViewMatrix",st.modelViewMatrix),me.setValue(W,"normalMatrix",st.normalMatrix),me.setValue(W,"modelMatrix",st.matrixWorld),it.uniformsGroups!==void 0){const nn=it.uniformsGroups;for(let pn=0,vi=nn.length;pn<vi;pn++){const Fl=nn[pn];Jt.update(Fl,ue),Jt.bind(Fl,ue)}}return ue}function Li(C,V){C.ambientLightColor.needsUpdate=V,C.lightProbe.needsUpdate=V,C.sunLights.needsUpdate=V,C.sunLightShadows.needsUpdate=V,C.directionalLights.needsUpdate=V,C.directionalLightShadows.needsUpdate=V,C.pointLights.needsUpdate=V,C.pointLightShadows.needsUpdate=V,C.spotLights.needsUpdate=V,C.spotLightShadows.needsUpdate=V,C.rectAreaLights.needsUpdate=V,C.hemisphereLights.needsUpdate=V}function Tn(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return q},this.getRenderTarget=function(){return ct},this.setRenderTargetTextures=function(C,V,ut){const it=ne.get(C);it.__autoAllocateDepthBuffer=C.resolveDepthBuffer===!1,it.__autoAllocateDepthBuffer===!1&&(it.__useRenderToTexture=!1),ne.get(C.texture).__webglTexture=V,ne.get(C.depthTexture).__webglTexture=it.__autoAllocateDepthBuffer?void 0:ut,it.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(C,V){const ut=ne.get(C);ut.__webglFramebuffer=V,ut.__useDefaultFramebuffer=V===void 0},this.setRenderTarget=function(C,V=0,ut=0){ct=C,Y=V,q=ut;let it=null,st=!1,wt=!1;if(C){const Dt=ne.get(C);if(Dt.__useDefaultFramebuffer!==void 0){Bt.bindFramebuffer(W.FRAMEBUFFER,Dt.__webglFramebuffer),yt.copy(C.viewport),qt.copy(C.scissor),ee=C.scissorTest,Bt.viewport(yt),Bt.scissor(qt),Bt.setScissorTest(ee),at=-1;return}else if(Dt.__webglFramebuffer===void 0)le.setupRenderTarget(C);else if(Dt.__hasExternalTextures)le.rebindTextures(C,ne.get(C.texture).__webglTexture,ne.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){const re=C.depthTexture;if(Dt.__boundDepthTexture!==re){if(re!==null&&ne.has(re)&&(C.width!==re.image.width||C.height!==re.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");le.setupDepthRenderbuffer(C)}}const Ft=C.texture;(Ft.isData3DTexture||Ft.isDataArrayTexture||Ft.isCompressedArrayTexture)&&(wt=!0);const Kt=ne.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(Kt[V])?it=Kt[V][ut]:it=Kt[V],st=!0):C.samples>0&&le.useMultisampledRTT(C)===!1?it=ne.get(C).__webglMultisampledFramebuffer:Array.isArray(Kt)?it=Kt[ut]:it=Kt,yt.copy(C.viewport),qt.copy(C.scissor),ee=C.scissorTest}else yt.copy(Mt).multiplyScalar(Tt).floor(),qt.copy(Nt).multiplyScalar(Tt).floor(),ee=xe;if(ut!==0&&(it=lt),Bt.bindFramebuffer(W.FRAMEBUFFER,it)&&Bt.drawBuffers(C,it),Bt.viewport(yt),Bt.scissor(qt),Bt.setScissorTest(ee),st){const Dt=ne.get(C.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_CUBE_MAP_POSITIVE_X+V,Dt.__webglTexture,ut)}else if(wt){const Dt=V;for(let Ft=0;Ft<C.textures.length;Ft++){const Kt=ne.get(C.textures[Ft]);W.framebufferTextureLayer(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0+Ft,Kt.__webglTexture,ut,Dt)}}else if(C!==null&&ut!==0){const Dt=ne.get(C.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,Dt.__webglTexture,ut)}at=-1};function Ln(C){const V=ne.get(C);return(V.__readFormat!==C.format||V.__readType!==C.type)&&(V.__readFormat=C.format,V.__readType=C.type,V.__formatReadable=je.textureFormatReadable(C.format),V.__typeReadable=je.textureTypeReadable(C.type)),V}this.readRenderTargetPixels=function(C,V,ut,it,st,wt,Wt,Dt=0){if(!(C&&C.isWebGLRenderTarget)){Fe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ft=ne.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Wt!==void 0&&(Ft=Ft[Wt],Array.isArray(Ft)&&(Ft=Ft[0])),Ft){Bt.bindFramebuffer(W.FRAMEBUFFER,Ft);try{const Kt=C.textures[Dt],re=Kt.format,pe=Kt.type;C.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+Dt);const zt=Ln(Kt);if(zt.__formatReadable===!1){Fe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(zt.__typeReadable===!1){Fe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}V>=0&&V<=C.width-it&&ut>=0&&ut<=C.height-st&&W.readPixels(V,ut,it,st,Ct.convert(re),Ct.convert(pe),wt)}finally{const Kt=ct!==null?ne.get(ct).__webglFramebuffer:null;Bt.bindFramebuffer(W.FRAMEBUFFER,Kt)}}},this.readRenderTargetPixelsAsync=async function(C,V,ut,it,st,wt,Wt,Dt=0){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ft=ne.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Wt!==void 0&&(Ft=Ft[Wt],Array.isArray(Ft)&&(Ft=Ft[0])),Ft)if(V>=0&&V<=C.width-it&&ut>=0&&ut<=C.height-st){Bt.bindFramebuffer(W.FRAMEBUFFER,Ft);const Kt=C.textures[Dt],re=Kt.format,pe=Kt.type;C.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+Dt);const zt=Ln(Kt);if(zt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(zt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const ye=W.createBuffer();W.bindBuffer(W.PIXEL_PACK_BUFFER,ye),W.bufferData(W.PIXEL_PACK_BUFFER,wt.byteLength,W.STREAM_READ),W.readPixels(V,ut,it,st,Ct.convert(re),Ct.convert(pe),0),W.bindBuffer(W.PIXEL_PACK_BUFFER,null);const ln=ct!==null?ne.get(ct).__webglFramebuffer:null;Bt.bindFramebuffer(W.FRAMEBUFFER,ln);const ke=W.fenceSync(W.SYNC_GPU_COMMANDS_COMPLETE,0);return W.flush(),await n1(W,ke,4),W.bindBuffer(W.PIXEL_PACK_BUFFER,ye),W.getBufferSubData(W.PIXEL_PACK_BUFFER,0,wt),W.bindBuffer(W.PIXEL_PACK_BUFFER,null),W.deleteBuffer(ye),W.deleteSync(ke),wt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(C,V=null,ut=0){const it=Math.pow(2,-ut),st=Math.floor(C.image.width*it),wt=Math.floor(C.image.height*it),Wt=V!==null?V.x:0,Dt=V!==null?V.y:0;le.setTexture2D(C,0),W.copyTexSubImage2D(W.TEXTURE_2D,ut,0,0,Wt,Dt,st,wt),Bt.unbindTexture()},this.copyTextureToTexture=function(C,V,ut=null,it=null,st=0,wt=0){let Wt,Dt,Ft,Kt,re,pe,zt,ye,ln;const ke=C.isCompressedTexture?C.mipmaps[wt]:C.image;if(ut!==null)Wt=ut.max.x-ut.min.x,Dt=ut.max.y-ut.min.y,Ft=ut.isBox3?ut.max.z-ut.min.z:1,Kt=ut.min.x,re=ut.min.y,pe=ut.isBox3?ut.min.z:0;else{const me=Math.pow(2,-st);Wt=Math.floor(ke.width*me),Dt=Math.floor(ke.height*me),C.isDataArrayTexture?Ft=ke.depth:C.isData3DTexture?Ft=Math.floor(ke.depth*me):Ft=1,Kt=0,re=0,pe=0}it!==null?(zt=it.x,ye=it.y,ln=it.z):(zt=0,ye=0,ln=0);const Ne=Ct.convert(V.format),un=Ct.convert(V.type);let Zt;V.isData3DTexture?(le.setTexture3D(V,0),Zt=W.TEXTURE_3D):V.isDataArrayTexture||V.isCompressedArrayTexture?(le.setTexture2DArray(V,0),Zt=W.TEXTURE_2D_ARRAY):(le.setTexture2D(V,0),Zt=W.TEXTURE_2D),Bt.activeTexture(W.TEXTURE0),Bt.pixelStorei(W.UNPACK_FLIP_Y_WEBGL,V.flipY),Bt.pixelStorei(W.UNPACK_PREMULTIPLY_ALPHA_WEBGL,V.premultiplyAlpha),Bt.pixelStorei(W.UNPACK_ALIGNMENT,V.unpackAlignment);const Cn=Bt.getParameter(W.UNPACK_ROW_LENGTH),Ue=Bt.getParameter(W.UNPACK_IMAGE_HEIGHT),ha=Bt.getParameter(W.UNPACK_SKIP_PIXELS),ue=Bt.getParameter(W.UNPACK_SKIP_ROWS),Rs=Bt.getParameter(W.UNPACK_SKIP_IMAGES);Bt.pixelStorei(W.UNPACK_ROW_LENGTH,ke.width),Bt.pixelStorei(W.UNPACK_IMAGE_HEIGHT,ke.height),Bt.pixelStorei(W.UNPACK_SKIP_PIXELS,Kt),Bt.pixelStorei(W.UNPACK_SKIP_ROWS,re),Bt.pixelStorei(W.UNPACK_SKIP_IMAGES,pe);const ri=C.isDataArrayTexture||C.isData3DTexture,_i=V.isDataArrayTexture||V.isData3DTexture;if(C.isDepthTexture){const me=ne.get(C),ze=ne.get(V),Zn=ne.get(me.__renderTarget),nn=ne.get(ze.__renderTarget);Bt.bindFramebuffer(W.READ_FRAMEBUFFER,Zn.__webglFramebuffer),Bt.bindFramebuffer(W.DRAW_FRAMEBUFFER,nn.__webglFramebuffer);for(let pn=0;pn<Ft;pn++)ri&&(W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,ne.get(C).__webglTexture,st,pe+pn),W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,ne.get(V).__webglTexture,wt,ln+pn)),W.blitFramebuffer(Kt,re,Kt+Wt,re+Dt,zt,ye,zt+Wt,ye+Dt,W.DEPTH_BUFFER_BIT,W.NEAREST);Bt.bindFramebuffer(W.READ_FRAMEBUFFER,null),Bt.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else if(st!==0||C.isRenderTargetTexture||ne.has(C)){const me=ne.get(C),ze=ne.get(V);Bt.bindFramebuffer(W.READ_FRAMEBUFFER,G),Bt.bindFramebuffer(W.DRAW_FRAMEBUFFER,et);for(let Zn=0;Zn<Ft;Zn++)ri?W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,me.__webglTexture,st,pe+Zn):W.framebufferTexture2D(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,me.__webglTexture,st),_i?W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,ze.__webglTexture,wt,ln+Zn):W.framebufferTexture2D(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,ze.__webglTexture,wt),st!==0?W.blitFramebuffer(Kt,re,Kt+Wt,re+Dt,zt,ye,zt+Wt,ye+Dt,W.COLOR_BUFFER_BIT,W.NEAREST):_i?W.copyTexSubImage3D(Zt,wt,zt,ye,ln+Zn,Kt,re,Wt,Dt):W.copyTexSubImage2D(Zt,wt,zt,ye,Kt,re,Wt,Dt);Bt.bindFramebuffer(W.READ_FRAMEBUFFER,null),Bt.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else _i?C.isDataTexture||C.isData3DTexture?W.texSubImage3D(Zt,wt,zt,ye,ln,Wt,Dt,Ft,Ne,un,ke.data):V.isCompressedArrayTexture?W.compressedTexSubImage3D(Zt,wt,zt,ye,ln,Wt,Dt,Ft,Ne,ke.data):W.texSubImage3D(Zt,wt,zt,ye,ln,Wt,Dt,Ft,Ne,un,ke):C.isDataTexture?W.texSubImage2D(W.TEXTURE_2D,wt,zt,ye,Wt,Dt,Ne,un,ke.data):C.isCompressedTexture?W.compressedTexSubImage2D(W.TEXTURE_2D,wt,zt,ye,ke.width,ke.height,Ne,ke.data):W.texSubImage2D(W.TEXTURE_2D,wt,zt,ye,Wt,Dt,Ne,un,ke);Bt.pixelStorei(W.UNPACK_ROW_LENGTH,Cn),Bt.pixelStorei(W.UNPACK_IMAGE_HEIGHT,Ue),Bt.pixelStorei(W.UNPACK_SKIP_PIXELS,ha),Bt.pixelStorei(W.UNPACK_SKIP_ROWS,ue),Bt.pixelStorei(W.UNPACK_SKIP_IMAGES,Rs),wt===0&&V.generateMipmaps===!0&&V.mipmapsAutoUpdate===!0&&W.generateMipmap(Zt),Bt.unbindTexture()},this.initRenderTarget=function(C){ne.get(C).__webglFramebuffer===void 0&&le.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?le.setTextureCube(C,0):C.isData3DTexture?le.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?le.setTexture2DArray(C,0):le.setTexture2D(C,0),Bt.unbindTexture()},this.resetState=function(){Y=0,q=0,ct=null,Bt.reset(),Pt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Xi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const i=this.getContext();i.drawingBufferColorSpace=we._getDrawingBufferColorSpace(e),i.unpackColorSpace=we._getUnpackColorSpace()}}const PN={alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!1,powerPreference:"low-power",failIfMajorPerformanceCaveat:!0},IN={nen:15,kim_loai:30};function zN(r,e,i,s){const l=1e3/e-1;let c=0,h=-1/0,d=!1,m=!0;const p=S=>{m&&(!d&&!s.an()&&S-h>=l&&(h=S,r()),c=s.raf(p))};return i?r():c=s.raf(p),{doiCo:()=>{i&&r()},tamDung:S=>{d=S},huy:()=>{m=!1,s.huyRaf(c)}}}const BN="void main(){gl_Position=vec4(position.xy,0.,1.);}",FN=`uniform vec2 uRes;uniform float uTime;uniform vec3 uMau0;uniform vec3 uMau1;uniform vec4 uVet[3];
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float b(vec2 p,vec2 c,float k){vec2 d=p-c;return exp(-dot(d,d)*k);}
void main(){vec2 uv=gl_FragCoord.xy/uRes;vec2 a=vec2(uRes.x/uRes.y,1.);vec2 p=uv*a;vec3 c=mix(uMau0,uMau1,uv.y);
 c=mix(c,uVet[0].rgb,uVet[0].a*b(p,vec2(.28+.1*sin(uTime*.11),.78+.06*cos(uTime*.13))*a,3.));
 c=mix(c,uVet[1].rgb,uVet[1].a*b(p,vec2(.82+.08*cos(uTime*.09),.32+.1*sin(uTime*.12))*a,2.6));
 c=mix(c,uVet[2].rgb,uVet[2].a*b(p,vec2(.55+.14*sin(uTime*.07),.08)*a,3.));
 c+=(h(gl_FragCoord.xy)-.5)*.014;gl_FragColor=vec4(c,1.);}`,HN=`uniform vec2 uRes;uniform float uTime;uniform float uDpr;uniform float uMuc;uniform float uGoc;uniform vec3 uTint;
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
 float al=max(band,sh+gw);gl_FragColor=vec4(rgb,al*uMuc);}`,GN={light:{nen:{mau0:[.858,.886,.862],mau1:[.925,.937,.918],vet:[[.97,.976,.962,.6],[.78,.835,.8,.45],[.85,.88,.925,.4]]},kimLoai:{goc:.7,tint:[.97,.99,1.02],quet:.38,bong:.22,mauBong:[.15,.19,.24],mauKinh:[1,1,1]}},dark:{nen:{mau0:[.055,.063,.075],mau1:[.105,.118,.137],vet:[[.16,.18,.22,.55],[.1,.15,.24,.5],[.14,.12,.2,.35]]},kimLoai:{goc:.34,tint:[.95,.98,1.04],quet:.3,bong:.45,mauBong:[0,0,0],mauKinh:[.75,.82,1]}}},VN=()=>typeof WebGL2RenderingContext<"u"||typeof WebGLRenderingContext<"u";function Xx({loai:r,nen:e,tamDung:i=!1}){const s=bt.useRef(null),[l,c]=bt.useState(!1),h=bt.useRef(null),d=bt.useRef(i);return bt.useEffect(()=>{d.current=i,h.current?.tamDung(i)},[i]),bt.useEffect(()=>{const m=s.current;if(!m)return;if(!VN()){c(!0);return}let p;try{p=new ON({canvas:m,...PN})}catch{c(!0);return}const S=GN[e],g={uRes:{value:new Pe},uTime:{value:0}};if(r==="nen")Object.assign(g,{uMau0:{value:new ft(...S.nen.mau0)},uMau1:{value:new ft(...S.nen.mau1)},uVet:{value:S.nen.vet.map(E=>new hn(...E))}});else{const E=S.kimLoai;Object.assign(g,{uDpr:{value:1},uMuc:{value:1},uGoc:{value:E.goc},uTint:{value:new ft(...E.tint)},uQuet:{value:E.quet},uBong:{value:E.bong},uMauBong:{value:new ft(...E.mauBong)},uMauKinh:{value:new ft(...E.mauKinh)}})}const v=new bs({vertexShader:BN,fragmentShader:r==="nen"?FN:HN,uniforms:g,transparent:r==="kim_loai",depthTest:!1,depthWrite:!1}),M=new Il(2,2),b=new y1;b.add(new Ts(M,v));const N=new sy(-1,1,1,-1,0,1),x=Math.min(window.devicePixelRatio||1,2);p.setPixelRatio(x);const y=()=>{p.setSize(m.clientWidth||window.innerWidth,m.clientHeight||window.innerHeight,!1),p.getDrawingBufferSize(g.uRes.value),g.uDpr&&(g.uDpr.value=x)};y();const w=performance.now(),P=()=>{g.uTime.value=(performance.now()-w)/1e3,p.render(b,N)},L=typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,z=zN(P,IN[r],L,{raf:E=>requestAnimationFrame(E),huyRaf:E=>cancelAnimationFrame(E),an:()=>document.hidden});z.tamDung(d.current),h.current=z;const I=typeof ResizeObserver<"u"?new ResizeObserver(()=>{y(),z.doiCo()}):null;return I?.observe(m),()=>{z.huy(),h.current=null,I?.disconnect(),M.dispose(),v.dispose(),p.dispose()}},[r,e]),l?null:T.jsx("canvas",{ref:s,className:r==="nen"?"lop-nen":"lop-kim-loai","aria-hidden":"true"})}function kN({nen:r,dungNen:e=!1,children:i}){return T.jsxs(T.Fragment,{children:[T.jsx(Xx,{loai:"nen",nen:r,tamDung:e}),T.jsx("div",{className:"noi-dung",children:i}),T.jsx(Xx,{loai:"kim_loai",nen:r})]})}function XN({mo:r,moc:e,soFileLech:i,onDong:s,onCapNhat:l,children:c}){const h=bt.useRef(null);return bt.useEffect(()=>{r&&h.current?.focus()},[r]),T.jsx("div",{ref:h,className:"lop-phu-ham",role:"dialog","aria-label":"Hàm zca-js",hidden:!r,tabIndex:-1,onKeyDown:d=>{d.key==="Escape"&&!d.nativeEvent.isComposing&&(d.stopPropagation(),s())},children:T.jsxs("div",{className:"khung-ham noi",children:[T.jsxs("div",{className:"dau-lop-phu",children:[T.jsx("h2",{children:"Hàm zca-js"}),e&&T.jsxs("span",{className:"chip",title:`Mốc port zca-js: ${e.commit}`,children:["zca-js ",e.phien_ban]}),T.jsx("span",{className:"sp"}),T.jsx("button",{type:"button",className:"btn",onClick:l,children:i>0?`Cập nhật zca-js (${i})`:"Cập nhật zca-js"}),T.jsx("button",{type:"button",className:"btn",onClick:s,children:"Đóng"})]}),T.jsx("div",{className:"main",children:c})]})})}const qN={tat:"tắt",mat_chrome:"mất Chrome",chua_dang_nhap:"chưa đăng nhập",thieu_khoa:"chờ tải lại tab Zalo",dang_nghe:"đang nghe",bi_da:"Zalo Web mở ở nơi khác",dang_ket_noi:"đang kết nối Zalo Web",can_kich_hoat:"cần kích hoạt"};function WN(r,e){const i=(s,l,c=null)=>({nhan:s,hanhDong:l,dongPhu:c,dangNghe:!1});return e?i(e==="ngat"?"Đang ngắt…":"Đang kết nối…",null):r?.nghe==="dang_ket_noi"?i("Đang kết nối…",null):!r||!r.chrome||r.nghe==="mat_chrome"?i("Kết nối","ket_noi","Nối Chrome và mở tab Zalo"):r.tab?r.nghe==="bi_da"?i("Kết nối","ket_noi","Zalo Web đang mở ở nơi khác"):r.dang_nhap?r.nghe==="can_kich_hoat"?i("Kích hoạt","dang_nhap","Bấm Kích hoạt trong tab Zalo"):r.nghe==="thieu_khoa"?i("Bắt đầu nhận tin","bat_dau_nghe","Tải lại tab Zalo một lần để nhận tin"):r.nghe==="dang_nghe"?{nhan:"Đang nghe",hanhDong:"ngat",dongPhu:null,dangNghe:!0}:i("Kết nối","ket_noi","Chưa nhận tin — bấm để kết nối"):i("Đăng nhập","dang_nhap","Đưa tab Zalo lên để quét mã"):i("Kết nối","ket_noi","Tab Zalo đã đóng — bấm để mở lại")}function YN({tt:r,dangLam:e,loi:i,soDongSuKien:s,luuSuKien:l,onHanhDong:c}){const h=WN(r,e),d=!!r?.tab&&r.nghe!=="dang_nghe",m=!e&&(h.dangNghe||d),[p,S]=bt.useState(!1),g=bt.useRef(null),v=bt.useRef(null),M=bt.useRef(null),b=bt.useId();bt.useEffect(()=>{m||S(!1)},[m]),bt.useEffect(()=>{if(!p)return;v.current?.focus();const L=z=>{z.target instanceof Node&&!M.current?.contains(z.target)&&S(!1)};return document.addEventListener("pointerdown",L),()=>document.removeEventListener("pointerdown",L)},[p]);const N=L=>{g.current=L.currentTarget,S(!0)},x=()=>{S(!1),g.current?.focus()},y=L=>{h.hanhDong==="ngat"?N(L):h.hanhDong&&c(h.hanhDong)},w=h.dangNghe?s===null?"Đang ghi sự kiện vào autozalo.db":`Đã ghi ${s.toLocaleString("vi-VN")} sự kiện vào autozalo.db`:h.dongPhu,P=!!r&&r.chrome&&!r.tab;return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"khoi-nut",ref:M,children:[T.jsx("div",{className:"vong-ket-noi",children:T.jsx("button",{type:"button",className:`nut-ket-noi${h.dangNghe?" dang-nghe":""}`,disabled:!h.hanhDong,onClick:y,"data-vfx-khoi":"trong","data-vfx-tron":"","aria-label":h.dangNghe?"Đang nghe. Bấm để ngắt và đóng tab Zalo":void 0,title:h.dangNghe?"Ngắt và đóng tab Zalo":void 0,"aria-haspopup":h.dangNghe?"dialog":void 0,children:h.nhan})}),p&&m&&T.jsxs("div",{className:"hoi-ngat noi",role:"alertdialog","aria-labelledby":b,onKeyDown:L=>{L.key==="Escape"&&(L.stopPropagation(),x())},children:[T.jsx("p",{id:b,children:"Ngắt nghe và đóng tab Zalo?"}),T.jsxs("div",{className:"nut-hoi",children:[T.jsx("button",{type:"button",className:"btn nguy",onClick:()=>{S(!1),c("ngat")},children:"Ngắt"}),T.jsx("button",{type:"button",className:"btn",ref:v,onClick:x,children:"Huỷ"})]})]})]}),w&&T.jsx("p",{className:"ghi-chu",children:w}),i&&T.jsx("p",{className:"loi-nho",role:"alert",children:i}),d&&T.jsxs("div",{className:"nut-phu",children:[T.jsx("button",{type:"button",className:"nut-chu",disabled:!!e,onClick:()=>c("dang_nhap"),children:"Mở tab Zalo"}),T.jsx("button",{type:"button",className:"nut-chu",disabled:!!e,onClick:N,children:"Ngắt"})]}),T.jsx("div",{className:"tt-dong",role:"status","aria-live":"polite",children:r?T.jsxs(T.Fragment,{children:[T.jsxs("div",{children:[T.jsx("span",{className:`dot${r.chrome?"":" chua"}`}),T.jsxs("span",{children:["Chrome (cổng ",r.cong,")"]}),T.jsx("b",{children:r.chrome?"đã nối":"chưa nối"})]}),T.jsxs("div",{children:[T.jsx("span",{className:`dot${!P&&r.dang_nhap?"":" chua"}`}),T.jsx("span",{children:"Đăng nhập Zalo"}),T.jsx("b",{children:P?"tab đóng":r.dang_nhap?r.ten??`uid ${r.uid??"?"}`:"chưa"})]}),T.jsxs("div",{children:[T.jsx("span",{className:`dot${r.nghe==="dang_nghe"?"":" chua"}`}),T.jsx("span",{children:"Nhận tin"}),T.jsx("b",{children:P&&r.nghe==="chua_dang_nhap"?"tắt":qN[r.nghe]})]})]}):T.jsx("p",{className:"muted",children:"Đang đọc trạng thái…"})}),l===!1&&T.jsx("p",{className:"canh-bao",children:"Đang tắt lưu sự kiện — mở trong Cài đặt"})]})}function jN({tk:r,loi:e=""}){const i=r?r.tong.tu_ngay?`Tổng ${ni(r.tong.so_tin)} tin nhận từ ${co(r.tong.tu_ngay)}`:"Chưa có tin nhận":e?`Không đọc được thống kê: ${e}`:"Đang đọc…";return T.jsxs("div",{className:"hai-o-so","data-vfx-khoi":"1",children:[T.jsxs("section",{className:"o-the noi","aria-label":"Tin hôm nay",children:[T.jsx("h2",{children:r?`Tin hôm nay · ${co(r.hom_nay.ngay)}`:"Tin hôm nay"}),T.jsx("b",{className:"so-lon","data-vfx":"so","data-vfx-khoi":"trong",children:r?ni(r.hom_nay.so_tin):"—"}),T.jsx("small",{children:i})]}),T.jsxs("section",{className:"o-the noi","aria-label":"Hội thoại có tin",children:[T.jsx("h2",{children:"Hội thoại có tin"}),T.jsx("b",{className:"so-lon","data-vfx":"so","data-vfx-khoi":"trong",children:r?ni(r.tong.hoi_thoai_ca_nhan+r.tong.hoi_thoai_nhom):"—"}),r&&T.jsxs("small",{children:[ni(r.tong.hoi_thoai_ca_nhan)," cá nhân · ",ni(r.tong.hoi_thoai_nhom)," nhóm"]})]})]})}function KN({tk:r}){const e=r?.su_kien??[],i=e.slice(0,5),s=e.slice(5);return T.jsxs("section",{className:"o-ghi noi","aria-label":"Sự kiện đã ghi","data-vfx-khoi":"trong",children:[T.jsx("h2",{children:"Sự kiện đã ghi"}),r?e.length?T.jsxs("ul",{className:"o-loai","aria-label":"Sự kiện đã ghi theo loại",children:[i.map(l=>T.jsxs("li",{className:"lom",children:[T.jsx("b",{"data-vfx":"so",children:ni(l.so)}),T.jsx("span",{title:l.loai,children:l.loai}),l.loai==="message"&&T.jsx("small",{children:"gồm cả tin gửi đi"})]},l.loai)),s.length>0&&T.jsxs("li",{className:"lom",children:[T.jsx("b",{"data-vfx":"so",children:ni(s.reduce((l,c)=>l+c.so,0))}),T.jsxs("span",{children:["khác (",s.length," loại)"]})]})]}):T.jsx("p",{className:"muted",children:"Chưa có sự kiện"}):T.jsx("p",{className:"muted",children:"Đang đọc…"}),r&&T.jsxs("p",{className:"chan-o",children:[T.jsxs("span",{children:["autozalo.db · ",r.db.kich_thuoc===null?"—":XT(r.db.kich_thuoc)]}),r.db.ghi_gan_nhat!==null&&T.jsxs("span",{children:["Ghi gần nhất ",qT(r.db.ghi_gan_nhat)]})]})]})}const ZN=110;function QN({tk:r,tenNhom:e={}}){const i=r?.theo_ngay??[],s=Math.max(1,...i.map(p=>p.so_tin)),l=r?.nhom??[],c=l.slice(0,3),h=Math.max(1,c[0]?.so_tin??1),d=i[0],m=i[i.length-1];return T.jsxs("section",{className:"o-ngay noi","aria-label":"Tin theo ngày",children:[T.jsxs("div",{className:"dau-o",children:[T.jsx("h2",{children:"Tin theo ngày"}),d&&m&&T.jsxs("small",{children:["tin nhận theo giờ gửi · ",co(d.ngay),"–",co(m.ngay)]})]}),r?T.jsx("ol",{className:"bieu-do","aria-label":"Tin nhận theo ngày","data-vfx-khoi":"trong",children:i.map(p=>T.jsxs("li",{title:`${co(p.ngay)}: ${ni(p.so_tin)} tin`,children:[T.jsx("span",{className:"so-cot","aria-hidden":"true","data-vfx":"so",children:p.so_tin>0?ni(p.so_tin):""}),T.jsx("span",{className:"cot",style:{height:`${p.so_tin>0?Math.max(3,Math.round(p.so_tin/s*ZN)):3}px`},"data-vfx-thanh":"y"}),T.jsx("span",{className:"ngay-cot","aria-hidden":"true",children:p.ngay.slice(8,10)}),T.jsxs("span",{className:"chi-doc",children:[co(p.ngay),": ",ni(p.so_tin)," tin"]})]},p.ngay))}):T.jsx("p",{className:"muted",children:"Đang đọc…"}),T.jsxs("div",{className:"dau-o",children:[T.jsx("h2",{children:"Top 3 nhóm"}),l.length>0&&T.jsxs("small",{children:[ni(l.length)," nhóm · ",ni(l.reduce((p,S)=>p+S.so_tin,0))," tin"]})]}),r&&(c.length?T.jsxs("table",{className:"top-nhom","aria-label":"Top 3 nhóm","data-vfx-khoi":"trong",children:[T.jsx("thead",{children:T.jsxs("tr",{children:[T.jsx("th",{children:"#"}),T.jsx("th",{children:"Nhóm"}),T.jsx("th",{children:"Số tin"}),T.jsx("th",{children:"Tỷ trọng"})]})}),T.jsx("tbody",{children:c.map((p,S)=>{const g=Math.round(p.so_tin/h*100);return T.jsxs("tr",{children:[T.jsx("td",{children:S+1}),T.jsx("td",{title:e[p.thread_id]?p.thread_id:void 0,children:MS(p.thread_id,e)}),T.jsx("td",{"data-vfx":"so",children:ni(p.so_tin)}),T.jsxs("td",{className:"ty-trong",children:[T.jsx("span",{className:"thanh-ty-trong",style:{width:`${g}%`},"data-vfx-thanh":"x"}),T.jsxs("span",{className:"chi-doc",children:[g,"% so với nhóm đầu"]})]})]},p.thread_id)})})]}):T.jsx("p",{className:"muted",children:"Chưa có tin nhóm"}))]})}function qx(r){const e=r.du_lieu,i=e&&typeof e=="object"&&!Array.isArray(e)?e.data?.ts:void 0,s=typeof i=="number"?i:typeof i=="string"&&/^\d+$/.test(i)?Number(i):NaN;return Number.isFinite(s)&&s>0?{ms:s,laGioGhi:!1}:{ms:r.luc,laGioGhi:!0}}function JN(r,e){if(r.thread_id&&r.thread_type?.toLowerCase()==="group")return MS(r.thread_id,e);const i=r.du_lieu;if(i&&typeof i=="object"&&!Array.isArray(i)){const{isSelf:s,data:l}=i,c=l?.dName;if(s!==!0&&typeof c=="string"&&c.trim())return c}return r.thread_id??"—"}const Wx="tin_cua_toi",Yx=r=>String(r).padStart(2,"0"),up=r=>{const e=new Date(r),i=e.toLocaleTimeString("vi-VN",{hour12:!1});return e.toDateString()===new Date().toDateString()?i:`${i} ${Yx(e.getDate())}/${Yx(e.getMonth()+1)}`};function $N({ds:r,loai:e,uid:i,an:s,onAn:l,tenNhom:c}){const[h,d]=bt.useState(null),[m,p]=bt.useState(!1),S=bt.useRef(null),g=bt.useRef(null);bt.useEffect(()=>{if(!m)return;const x=y=>{y.target instanceof Node&&!S.current?.contains(y.target)&&p(!1)};return document.addEventListener("pointerdown",x),()=>document.removeEventListener("pointerdown",x)},[m]);const v=new Set(s),M=r.filter(x=>!v.has(x.loai)&&!(v.has(Wx)&&i!==null&&x.tu_uid===i)),b=x=>l(v.has(x)?s.filter(y=>y!==x):[...s,x]),N=(x,y)=>T.jsx("button",{type:"button",className:`ev${v.has(x)?"":" on"}`,"aria-pressed":!v.has(x),onClick:()=>b(x),children:y},x);return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"dau",children:[T.jsx("h2",{children:"Sự kiện trực tiếp"}),T.jsx("span",{className:"muted",children:M.length===r.length?`${r.length} sự kiện`:`${M.length}/${r.length} sự kiện`}),T.jsx("span",{className:"sp"}),T.jsxs("div",{className:"loc-su-kien",ref:S,onKeyDown:x=>{x.key==="Escape"&&m&&(x.stopPropagation(),p(!1),g.current?.focus())},children:[T.jsxs("button",{type:"button",className:"btn",ref:g,"aria-expanded":m,"aria-haspopup":"dialog",onClick:()=>p(x=>!x),title:s.length?`Đang ẩn ${s.length} mục`:void 0,children:["Lọc",s.length>0&&T.jsx("span",{className:"dem-loc","aria-hidden":"true",children:s.length})]}),m&&T.jsxs("div",{className:"pop-loc noi",role:"dialog","aria-label":"Lọc sự kiện",children:[T.jsx("span",{className:"cac-ev",role:"group","aria-label":"Lọc loại sự kiện",children:e.map(x=>N(x,x))}),N(Wx,"Tin của tôi")]})]})]}),T.jsxs("div",{className:"bang",children:[T.jsxs("table",{"aria-label":"Sự kiện",children:[T.jsx("thead",{children:T.jsxs("tr",{children:[T.jsx("th",{style:{width:140},children:"Giờ gửi"}),T.jsx("th",{style:{width:150},children:"Loại"}),T.jsx("th",{style:{width:240},children:"Hội thoại"}),T.jsx("th",{children:"Tóm tắt"})]})}),T.jsx("tbody",{"data-vfx-khoi-con":"4",children:M.map((x,y)=>{const w=qx(x),P=JN(x,c);return T.jsxs("tr",{className:"dong-su-kien",onClick:()=>d(x),children:[T.jsx("td",{className:"mono gio",children:w.laGioGhi?T.jsx("i",{title:"giờ ghi",children:up(w.ms)}):up(w.ms)}),T.jsx("td",{children:T.jsx("code",{children:x.loai})}),T.jsx("td",{className:P===x.thread_id?"mono":void 0,title:x.thread_id?`${x.thread_id} (${x.thread_type??"?"})`:void 0,children:P}),T.jsx("td",{children:x.tom_tat})]},x.so??`${x.luc}-${y}`)})})]}),!M.length&&T.jsx("div",{className:"muted trong",children:"Chưa có sự kiện."})]}),h&&T.jsx("div",{className:"lop mo",onClick:x=>{x.target===x.currentTarget&&d(null)},children:T.jsxs("div",{className:"hop",role:"dialog","aria-modal":"true","aria-label":`Sự kiện ${h.loai}`,children:[T.jsxs("h2",{children:[h.loai," · ",up(qx(h).ms)]}),T.jsx("pre",{className:"mono",children:JSON.stringify(h,null,2)}),T.jsx("div",{className:"nut-cuoi",children:T.jsx("button",{type:"button",className:"btn",onClick:()=>d(null),children:"Đóng"})})]})})]})}const _y="autozalo.trangThai",t2=["phoneNumber","phoneNumbers","msg","message"];function e2(){return{v:1,ham:null,form:{},locSuKien:[],cuon:{}}}function n2(){return["127.0.0.1","localhost"].includes(window.location.hostname)}function vy(r){return Object.fromEntries(Object.entries(r).filter(([e])=>!t2.includes(e)))}function jx(r){try{sessionStorage.setItem(_y,JSON.stringify({...r,form:vy(r.form)}))}catch{}}const cp=r=>!!r&&typeof r=="object"&&!Array.isArray(r);function i2(){try{const r=JSON.parse(sessionStorage.getItem(_y)??"null");if(!cp(r)||r.v!==1||!(r.ham===null||typeof r.ham=="string"))return null;const{form:e,locSuKien:i,cuon:s}=r;return!cp(e)||!Object.values(e).every(l=>typeof l=="string")||!Array.isArray(i)||!i.every(l=>typeof l=="string")||!cp(s)||!Object.values(s).every(l=>typeof l=="number"&&Number.isFinite(l))?null:{v:1,ham:r.ham,form:vy(e),locSuKien:i,cuon:s}}catch{return null}}function fp({id:r,className:e,goc:i}){return T.jsx("span",{className:e,"aria-hidden":"true","data-vfx-icon-goc":i?"":void 0,dangerouslySetInnerHTML:{__html:oS[r]}})}const a2={assign:r=>window.location.assign(r)},Kx=[{id:"planner",name:"Product Planner",moTa:"Danh mục · tồn kho · BOM",url:"/"},{id:"flowdeck",name:"FlowDeck",moTa:"Workflow dạng node",url:"/flowdeck/"},{id:"autozalo",name:"AutoZalo",moTa:"Sự kiện Zalo · thống kê",url:"/autozalo/"}];function s2({hienTai:r,truocKhiDi:e}){const[i,s]=bt.useState(!1),[l,c]=bt.useState(!1),[h,d]=bt.useState(""),m=bt.useRef(null),p=bt.useRef(null),S=bt.useId();if(bt.useEffect(()=>{if(!i)return;const v=M=>{M.target instanceof Node&&!m.current?.contains(M.target)&&s(!1)};return document.addEventListener("pointerdown",v),m.current?.querySelector('[role="menuitemradio"][aria-checked="true"]')?.focus(),()=>document.removeEventListener("pointerdown",v)},[i]),!n2())return T.jsx("span",{className:"app-switch app-switch--tinh",children:T.jsx(fp,{id:r,className:"app-switch__icon",goc:!0})});const g=async v=>{if(v.id===r){s(!1);return}if(!l){c(!0),d("");try{await e()}catch(M){d(`Không lưu được thay đổi: ${String(M)}`),c(!1);return}try{await fn.uiSettingsSet({"ui.app":v.id})}catch{}await zT("autozalo",v.id,v.url,M=>a2.assign(M))}};return T.jsxs("div",{className:"app-switch",ref:m,children:[T.jsxs("button",{type:"button",className:"app-switch__nut",ref:p,"aria-haspopup":"menu","aria-expanded":i,"aria-label":`Chuyển ứng dụng (đang ở ${Kx.find(v=>v.id===r)?.name})`,title:"Chuyển ứng dụng",onClick:()=>s(v=>!v),children:[T.jsx(fp,{id:r,className:"app-switch__icon",goc:!0}),T.jsx("span",{className:"app-switch__mui","aria-hidden":"true",children:T.jsx("svg",{viewBox:"0 0 24 24",children:T.jsx("path",{d:"M6 9l6 6 6-6"})})})]}),i&&T.jsxs("div",{role:"menu","aria-label":"Chuyển ứng dụng",onKeyDown:v=>{if(v.key==="Escape"&&(s(!1),p.current?.focus(),v.preventDefault()),["ArrowDown","ArrowUp","Home","End"].includes(v.key)){v.preventDefault();const M=Array.from(m.current?.querySelectorAll('[role="menuitemradio"]')??[]),b=M.indexOf(document.activeElement),N=v.key==="Home"?0:v.key==="End"?M.length-1:(b+(v.key==="ArrowDown"?1:-1)+M.length)%M.length;M[N]?.focus()}},children:[Kx.map(v=>{const M=r===v.id;return T.jsxs("button",{type:"button",role:"menuitemradio","aria-checked":M,disabled:l,"aria-labelledby":`${S}-${v.id}-ten`,"aria-describedby":`${S}-${v.id}-mt`,onClick:()=>{g(v)},children:[T.jsx(fp,{id:v.id,className:"app-switch__icon-nho"}),T.jsxs("span",{className:"app-switch__chu",children:[T.jsx("span",{id:`${S}-${v.id}-ten`,className:"app-switch__ten",children:v.name}),T.jsx("span",{id:`${S}-${v.id}-mt`,className:"app-switch__mo-ta",children:v.moTa})]}),M&&T.jsx("svg",{className:"app-switch__dau",viewBox:"0 0 24 24","aria-hidden":"true",children:T.jsx("path",{d:"M5 12.5l4.5 4.5L19 7.5"})})]},v.id)}),h&&T.jsx("p",{role:"alert",children:h})]})]})}const r2=T.jsx("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:T.jsx("path",{d:"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"})}),o2=T.jsxs("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round","aria-hidden":"true",children:[T.jsx("circle",{cx:"12",cy:"12",r:"4"}),T.jsx("path",{d:"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"})]});function l2({soFileLech:r,truocKhiDi:e,onDongBo:i,onHam:s,onCaiDat:l,nutHamRef:c,nen:h,onDoiNen:d}){return T.jsxs("header",{className:"thanh-tren noi","data-vfx-khoi":"0",children:[T.jsx(s2,{hienTai:"autozalo",truocKhiDi:e}),T.jsxs("div",{className:"ten-app","data-vfx-khoi":"5",children:[T.jsx("b",{children:"AutoZalo"}),T.jsx("span",{children:"Ghi sự kiện Zalo · thống kê"})]}),T.jsx("span",{className:"sp"}),T.jsx("button",{type:"button",className:"btn",onClick:i,children:"Đồng bộ"}),T.jsx("button",{type:"button",className:"btn",ref:c,onClick:s,title:r>0?`${r} file zca-js lệch so với mốc đã port`:void 0,children:r>0?`Hàm zca-js (${r})`:"Hàm zca-js"}),T.jsx("button",{type:"button",className:"btn",onClick:l,children:"Cài đặt"}),T.jsx("button",{type:"button",className:"btn nut-nen",onClick:d,"aria-label":h==="dark"?"Chuyển sang nền sáng":"Chuyển sang nền tối",title:h==="dark"?"Nền sáng":"Nền tối",children:h==="dark"?o2:r2})]})}const u2=400,c2=2e3;function f2(r,e,i=()=>({})){const s=bt.useRef(e),l=bt.useRef(i);bt.useEffect(()=>{s.current=e,l.current=i}),bt.useEffect(()=>{let c=!1,h=!1,d;const m=async()=>{d=void 0,h=!0;try{const S=await sn(r,l.current());c||s.current(S)}catch{}h=!1,c||(d=setTimeout(()=>{m()},document.visibilityState==="visible"?u2:c2))},p=()=>{c||h||document.visibilityState!=="visible"||(clearTimeout(d),m())};return m(),document.addEventListener("visibilitychange",p),()=>{c=!0,clearTimeout(d),document.removeEventListener("visibilitychange",p)}},[r])}const h2=5e3,d2=6e4;function p2(r){const[e,i]=bt.useState(null),[s,l]=bt.useState(""),c=bt.useRef(()=>{}),h=bt.useRef(null);bt.useEffect(()=>{let m=!0;c.current=()=>{fn.thongKe().then(S=>{m&&(i(S),l(""))},S=>{m&&l(S.message)})},c.current();const p=setInterval(()=>c.current(),d2);return()=>{m=!1,clearInterval(p),h.current!==null&&(clearTimeout(h.current),h.current=null)}},[]);const d=bt.useRef(r);return bt.useEffect(()=>{d.current!==r&&(d.current=r,h.current===null&&(h.current=setTimeout(()=>{h.current=null,c.current()},h2)))},[r]),{tk:e,loi:s}}const m2=()=>`g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`,g2=500;function am(r){(r==="dark"||r==="light")&&(document.documentElement.dataset.theme=r)}function _2(){const[r,e]=bt.useState(()=>i2()??e2()),[i,s]=bt.useState(null),[l,c]=bt.useState(""),[h,d]=bt.useState({loai:"cho"}),[m,p]=bt.useState(0),[S,g]=bt.useState(null),[v,M]=bt.useState(null),[b,N]=bt.useState(""),[x,y]=bt.useState([]),[w,P]=bt.useState(!1),[L,z]=bt.useState(!1),[I,E]=bt.useState(!1),[D,J]=bt.useState(null),[F,X]=bt.useState(!1),[$,lt]=bt.useState(0),{tk:G,loi:et}=p2($);bt.useEffect(()=>{(G||et)&&kT()},[G,et]);const[Y,q]=bt.useState({}),[ct,at]=bt.useState(()=>document.documentElement.dataset.theme==="dark"?"dark":"light"),ht=bt.useRef(null),yt=bt.useRef(!1);bt.useEffect(()=>{!F&&yt.current&&(yt.current=!1,ht.current?.focus())},[F]);const qt=bt.useRef(0),ee=bt.useRef(null),U=bt.useRef(null),[Q,xt]=bt.useState({}),[Et,Tt]=bt.useState(0),Gt=()=>{xt({}),Tt(kt=>kt+1)};bt.useEffect(()=>{jx(r)},[r]);const $t=()=>fn.trangThai().then(kt=>{ee.current=kt.nghe;const ie=kt.chrome&&kt.tab&&kt.dang_nhap&&kt.nghe==="dang_nghe";ie&&U.current===!1&&N(""),U.current=ie,g(kt)},()=>{}),Mt=()=>fn.danhMuc().then(kt=>{s(kt),c("")},kt=>c(kt.message));bt.useEffect(()=>{Mt(),$t(),fn.uiSettings().then(kt=>{const ie=kt.values["ui.theme"];am(ie),(ie==="dark"||ie==="light")&&at(ie),q(Wv(kt.values))},()=>{})},[]),f2("autozalo_poll",kt=>{const ie=kt;ie.events.length&&y(He=>[...[...ie.events].reverse(),...He].slice(0,g2)),ie.events.some(He=>He.loai==="message")&&lt(He=>He+1),qt.current=ie.next,J(ie.dong_bo??null),ie.trang_thai!==ee.current&&(ee.current=ie.trang_thai,$t())},()=>({since:qt.current}));const Nt=i?.ham.find(kt=>kt.ten===r.ham)??null,xe=h.loai==="dang_chay",ge=async kt=>{if(!Nt||xe)return;const{thamSo:ie,loi:He}=rb(Nt.tham_so?bS(Nt.tham_so):[],r.form,Q);if(He){d({loai:"loi",ham:Nt.ten,loi:new Error(He),ms:0});return}const W=m2(),dn=performance.now();d({loai:"dang_chay",ham:Nt.ten,id:W});try{const Ee=await fn.goi({ham:Nt.ten,tham_so:ie,id_goi:W,...kt===void 0?{}:{xac_nhan:kt}});d({loai:"xong",ham:Nt.ten,ketQua:Ee.ket_qua,ms:Math.round(performance.now()-dn)})}catch(Ee){d({loai:"loi",ham:Nt.ten,loi:Ee instanceof Error?Ee:new Error(String(Ee)),ms:Math.round(performance.now()-dn)})}finally{p(Ee=>Ee+1)}},Je=()=>{h.loai==="dang_chay"&&fn.huy(h.id).catch(()=>{})},Oe=async kt=>{if(v)return;M(kt==="ngat"?"ngat":"ket_noi"),N("");const ie={ket_noi:fn.ketNoi,dang_nhap:fn.dangNhap,bat_dau_nghe:fn.batDauNghe,ngat:fn.ngat}[kt];try{await ie()}catch(He){N(He.message)}finally{M(null),$t()}},Ce=S?.cap_nhat?.so_file??0,se=async kt=>{const ie=await fn.uiSettingsSet({"ui.azTenNhom":kt});q("ui.azTenNhom"in ie.values?Wv(ie.values):kt)},rn=()=>{yt.current=!0,X(!1)},$e=()=>{const kt=ct==="dark"?"light":"dark";am(kt),at(kt),fn.uiSettingsSet({"ui.theme":kt}).catch(()=>{})};return T.jsxs(kN,{nen:ct,dungNen:F,children:[T.jsxs("div",{className:"bento",inert:F,children:[T.jsx(l2,{soFileLech:Ce,truocKhiDi:()=>jx(r),onDongBo:()=>E(!0),onHam:()=>X(!0),onCaiDat:()=>P(!0),nutHamRef:ht,nen:ct,onDoiNen:$e}),T.jsxs("div",{className:"o-trai",children:[T.jsx(jN,{tk:G,loi:et}),T.jsx(KN,{tk:G})]}),T.jsx("section",{className:"o-ket-noi noi","aria-label":"Kết nối","data-vfx-khoi":"2",children:T.jsx(YN,{tt:S,dangLam:v,loi:b,soDongSuKien:G?.so_dong_su_kien??null,luuSuKien:G?.luu_su_kien??null,onHanhDong:kt=>{Oe(kt)}})}),T.jsx("div",{className:"o-phai","data-vfx-khoi":"3",children:T.jsx(QN,{tk:G,tenNhom:Y})}),T.jsx("section",{className:"o-su-kien noi","aria-label":"Sự kiện trực tiếp","data-vfx-khoi":"4","data-vfx-tinh":"",children:T.jsx($N,{ds:x,loai:i?.su_kien.map(kt=>kt.ten)??[],uid:S?.uid??null,an:r.locSuKien,onAn:kt=>e(ie=>({...ie,locSuKien:kt})),tenNhom:Y})})]}),T.jsxs(XN,{mo:F,moc:S?.moc??null,soFileLech:Ce,onDong:rn,onCapNhat:()=>z(!0),children:[T.jsx("aside",{className:"col trai","aria-label":"Danh sách hàm",children:i?T.jsx(fb,{ham:i.ham,chon:r.ham,onChon:kt=>{kt!==r.ham&&Gt(),e(ie=>ie.ham===kt?ie:{...ie,ham:kt,form:{}})},cuon:r.cuon.ds??0,onCuon:kt=>e(ie=>({...ie,cuon:{...ie.cuon,ds:kt}}))}):T.jsx("div",{className:l?"loi":"muted trong",role:l?"alert":void 0,children:l||"Đang tải danh mục…"})}),T.jsx("section",{className:"giua",children:Nt?T.jsx(db,{ham:Nt,form:r.form,onForm:kt=>{Object.keys(kt).length||Gt(),e(ie=>({...ie,form:kt}))},tep:Q,onTep:(kt,ie)=>xt(He=>{const{[kt]:W,...dn}=He;return ie===null?dn:{...dn,[kt]:ie}}),phienTep:Et,dangChay:xe,onChay:kt=>{ge(kt)},onHuy:Je},Nt.ten):r.ham&&!i?T.jsxs("p",{className:"muted",children:["Đang tải ",r.ham,"…"]}):T.jsx("p",{className:"muted",children:"Chọn một hàm ở cột trái."})}),T.jsx("aside",{className:"col","aria-label":"Kết quả",children:T.jsx(xb,{chay:h,phienNhatKy:m,tienTrinh:D})})]}),w&&T.jsx(JT,{dm:i,cong:S?.cong,onDong:()=>{P(!1),lt(kt=>kt+1)},onDoiKhoa:()=>{Mt()},nhom:G?.nhom??[],tenNhom:Y,dangNhap:!!S?.tab&&!!S.dang_nhap,onTenNhom:se}),L&&T.jsx($T,{onDong:()=>z(!1),onDaKiem:()=>{$t()}}),I&&T.jsx(nb,{onDong:()=>E(!1)})]})}am(window.__ppSettings?.["ui.theme"]);VT("autozalo");rT.createRoot(document.getElementById("root")).render(T.jsx(bt.StrictMode,{children:T.jsx(_2,{})}));
