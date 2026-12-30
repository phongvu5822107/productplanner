(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))r(l);new MutationObserver(l=>{for(const c of l)if(c.type==="childList")for(const h of c.addedNodes)h.tagName==="LINK"&&h.rel==="modulepreload"&&r(h)}).observe(document,{childList:!0,subtree:!0});function i(l){const c={};return l.integrity&&(c.integrity=l.integrity),l.referrerPolicy&&(c.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?c.credentials="include":l.crossOrigin==="anonymous"?c.credentials="omit":c.credentials="same-origin",c}function r(l){if(l.ep)return;l.ep=!0;const c=i(l);fetch(l.href,c)}})();var Md={exports:{}},ml={};var Uv;function eT(){if(Uv)return ml;Uv=1;var s=Symbol.for("react.transitional.element"),e=Symbol.for("react.fragment");function i(r,l,c){var h=null;if(c!==void 0&&(h=""+c),l.key!==void 0&&(h=""+l.key),"key"in l){c={};for(var d in l)d!=="key"&&(c[d]=l[d])}else c=l;return l=c.ref,{$$typeof:s,type:r,key:h,ref:l!==void 0?l:null,props:c}}return ml.Fragment=e,ml.jsx=i,ml.jsxs=i,ml}var Ov;function nT(){return Ov||(Ov=1,Md.exports=eT()),Md.exports}var T=nT(),Ed={exports:{}},ce={};var Pv;function iT(){if(Pv)return ce;Pv=1;var s=Symbol.for("react.transitional.element"),e=Symbol.for("react.portal"),i=Symbol.for("react.fragment"),r=Symbol.for("react.strict_mode"),l=Symbol.for("react.profiler"),c=Symbol.for("react.consumer"),h=Symbol.for("react.context"),d=Symbol.for("react.forward_ref"),m=Symbol.for("react.suspense"),p=Symbol.for("react.memo"),S=Symbol.for("react.lazy"),g=Symbol.for("react.activity"),v=Symbol.for("react.view_transition"),M=Symbol.iterator;function b(L){return L===null||typeof L!="object"?null:(L=M&&L[M]||L["@@iterator"],typeof L=="function"?L:null)}var N={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},x=Object.assign,y={};function w(L,Q,xt){this.props=L,this.context=Q,this.refs=y,this.updater=xt||N}w.prototype.isReactComponent={},w.prototype.setState=function(L,Q){if(typeof L!="object"&&typeof L!="function"&&L!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,L,Q,"setState")},w.prototype.forceUpdate=function(L){this.updater.enqueueForceUpdate(this,L,"forceUpdate")};function P(){}P.prototype=w.prototype;function U(L,Q,xt){this.props=L,this.context=Q,this.refs=y,this.updater=xt||N}var z=U.prototype=new P;z.constructor=U,x(z,w.prototype),z.isPureReactComponent=!0;var I=Array.isArray;function E(){}var D={H:null,A:null,T:null,S:null},J=Object.prototype.hasOwnProperty;function F(L,Q,xt){var Et=xt.ref;return{$$typeof:s,type:L,key:Q,ref:Et!==void 0?Et:null,props:xt}}function X(L,Q){return F(L.type,Q,L.props)}function $(L){return typeof L=="object"&&L!==null&&L.$$typeof===s}function lt(L){var Q={"=":"=0",":":"=2"};return"$"+L.replace(/[=:]/g,function(xt){return Q[xt]})}var G=/\/+/g;function et(L,Q){return typeof L=="object"&&L!==null&&L.key!=null?lt(""+L.key):Q.toString(36)}function Y(L){switch(L.status){case"fulfilled":return L.value;case"rejected":throw L.reason;default:switch(typeof L.status=="string"?L.then(E,E):(L.status="pending",L.then(function(Q){L.status==="pending"&&(L.status="fulfilled",L.value=Q)},function(Q){L.status==="pending"&&(L.status="rejected",L.reason=Q)})),L.status){case"fulfilled":return L.value;case"rejected":throw L.reason}}throw L}function q(L,Q,xt,Et,Tt){var Gt=typeof L;(Gt==="undefined"||Gt==="boolean")&&(L=null);var $t=!1;if(L===null)$t=!0;else switch(Gt){case"bigint":case"string":case"number":$t=!0;break;case"object":switch(L.$$typeof){case s:case e:$t=!0;break;case S:return $t=L._init,q($t(L._payload),Q,xt,Et,Tt)}}if($t)return Tt=Tt(L),$t=Et===""?"."+et(L,0):Et,I(Tt)?(xt="",$t!=null&&(xt=$t.replace(G,"$&/")+"/"),q(Tt,Q,xt,"",function(xe){return xe})):Tt!=null&&($(Tt)&&(Tt=X(Tt,xt+(Tt.key==null||L&&L.key===Tt.key?"":(""+Tt.key).replace(G,"$&/")+"/")+$t)),Q.push(Tt)),1;$t=0;var Mt=Et===""?".":Et+":";if(I(L))for(var Nt=0;Nt<L.length;Nt++)Et=L[Nt],Gt=Mt+et(Et,Nt),$t+=q(Et,Q,xt,Gt,Tt);else if(Nt=b(L),typeof Nt=="function")for(L=Nt.call(L),Nt=0;!(Et=L.next()).done;)Et=Et.value,Gt=Mt+et(Et,Nt++),$t+=q(Et,Q,xt,Gt,Tt);else if(Gt==="object"){if(typeof L.then=="function")return q(Y(L),Q,xt,Et,Tt);throw Q=String(L),Error("Objects are not valid as a React child (found: "+(Q==="[object Object]"?"object with keys {"+Object.keys(L).join(", ")+"}":Q)+"). If you meant to render a collection of children, use an array instead.")}return $t}function ct(L,Q,xt){if(L==null)return L;var Et=[],Tt=0;return q(L,Et,"","",function(Gt){return Q.call(xt,Gt,Tt++)}),Et}function at(L){if(L._status===-1){var Q=L._result,xt=Q();xt.then(function(Et){(L._status===0||L._status===-1)&&(L._status=1,L._result=Et,xt.status===void 0&&(xt.status="fulfilled",xt.value=Et))},function(Et){(L._status===0||L._status===-1)&&(L._status=2,L._result=Et,xt.status===void 0&&(xt.status="rejected",xt.reason=Et))}),L._status===-1&&(L._status=0,L._result=xt)}if(L._status===1)return L._result.default;throw L._result}var ht=typeof reportError=="function"?reportError:function(L){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var Q=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof L=="object"&&L!==null&&typeof L.message=="string"?String(L.message):String(L),error:L});if(!window.dispatchEvent(Q))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",L);return}console.error(L)};function yt(L){var Q=D.T,xt={};xt.types=Q!==null?Q.types:null,D.T=xt;try{var Et=L(),Tt=D.S;Tt!==null&&Tt(xt,Et),typeof Et=="object"&&Et!==null&&typeof Et.then=="function"&&Et.then(E,ht)}catch(Gt){ht(Gt)}finally{Q!==null&&xt.types!==null&&(Q.types=xt.types),D.T=Q}}function qt(L){var Q=D.T;if(Q!==null){var xt=Q.types;xt===null?Q.types=[L]:xt.indexOf(L)===-1&&xt.push(L)}else yt(qt.bind(null,L))}var ee={map:ct,forEach:function(L,Q,xt){ct(L,function(){Q.apply(this,arguments)},xt)},count:function(L){var Q=0;return ct(L,function(){Q++}),Q},toArray:function(L){return ct(L,function(Q){return Q})||[]},only:function(L){if(!$(L))throw Error("React.Children.only expected to receive a single React element child.");return L}};return ce.Activity=g,ce.Children=ee,ce.Component=w,ce.Fragment=i,ce.Profiler=l,ce.PureComponent=U,ce.StrictMode=r,ce.Suspense=m,ce.ViewTransition=v,ce.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=D,ce.__COMPILER_RUNTIME={__proto__:null,c:function(L){return D.H.useMemoCache(L)}},ce.addTransitionType=qt,ce.cache=function(L){return function(){return L.apply(null,arguments)}},ce.cacheSignal=function(){return null},ce.cloneElement=function(L,Q,xt){if(L==null)throw Error("The argument must be a React element, but you passed "+L+".");var Et=x({},L.props),Tt=L.key;if(Q!=null)for(Gt in Q.key!==void 0&&(Tt=""+Q.key),Q)!J.call(Q,Gt)||Gt==="key"||Gt==="__self"||Gt==="__source"||Gt==="ref"&&Q.ref===void 0||(Et[Gt]=Q[Gt]);var Gt=arguments.length-2;if(Gt===1)Et.children=xt;else if(1<Gt){for(var $t=Array(Gt),Mt=0;Mt<Gt;Mt++)$t[Mt]=arguments[Mt+2];Et.children=$t}return F(L.type,Tt,Et)},ce.createContext=function(L){return L={$$typeof:h,_currentValue:L,_currentValue2:L,_threadCount:0,Provider:null,Consumer:null},L.Provider=L,L.Consumer={$$typeof:c,_context:L},L},ce.createElement=function(L,Q,xt){var Et,Tt={},Gt=null;if(Q!=null)for(Et in Q.key!==void 0&&(Gt=""+Q.key),Q)J.call(Q,Et)&&Et!=="key"&&Et!=="__self"&&Et!=="__source"&&(Tt[Et]=Q[Et]);var $t=arguments.length-2;if($t===1)Tt.children=xt;else if(1<$t){for(var Mt=Array($t),Nt=0;Nt<$t;Nt++)Mt[Nt]=arguments[Nt+2];Tt.children=Mt}if(L&&L.defaultProps)for(Et in $t=L.defaultProps,$t)Tt[Et]===void 0&&(Tt[Et]=$t[Et]);return F(L,Gt,Tt)},ce.createRef=function(){return{current:null}},ce.forwardRef=function(L){return{$$typeof:d,render:L}},ce.isValidElement=$,ce.lazy=function(L){return{$$typeof:S,_payload:{_status:-1,_result:L},_init:at}},ce.memo=function(L,Q){return{$$typeof:p,type:L,compare:Q===void 0?null:Q}},ce.startTransition=yt,ce.unstable_useCacheRefresh=function(){return D.H.useCacheRefresh()},ce.use=function(L){return D.H.use(L)},ce.useActionState=function(L,Q,xt){return D.H.useActionState(L,Q,xt)},ce.useCallback=function(L,Q){return D.H.useCallback(L,Q)},ce.useContext=function(L){return D.H.useContext(L)},ce.useDebugValue=function(){},ce.useDeferredValue=function(L,Q){return D.H.useDeferredValue(L,Q)},ce.useEffect=function(L,Q){return D.H.useEffect(L,Q)},ce.useEffectEvent=function(L){return D.H.useEffectEvent(L)},ce.useId=function(){return D.H.useId()},ce.useImperativeHandle=function(L,Q,xt){return D.H.useImperativeHandle(L,Q,xt)},ce.useInsertionEffect=function(L,Q){return D.H.useInsertionEffect(L,Q)},ce.useLayoutEffect=function(L,Q){return D.H.useLayoutEffect(L,Q)},ce.useMemo=function(L,Q){return D.H.useMemo(L,Q)},ce.useOptimistic=function(L,Q){return D.H.useOptimistic(L,Q)},ce.useReducer=function(L,Q,xt){return D.H.useReducer(L,Q,xt)},ce.useRef=function(L){return D.H.useRef(L)},ce.useState=function(L){return D.H.useState(L)},ce.useSyncExternalStore=function(L,Q,xt){return D.H.useSyncExternalStore(L,Q,xt)},ce.useTransition=function(){return D.H.useTransition()},ce.version="19.3.1",ce}var Iv;function lm(){return Iv||(Iv=1,Ed.exports=iT()),Ed.exports}var bt=lm(),Td={exports:{}},gl={},bd={exports:{}},Ad={};var zv;function aT(){return zv||(zv=1,(function(s){function e(Y,q){var ct=Y.length;Y.push(q);t:for(;0<ct;){var at=ct-1>>>1,ht=Y[at];if(0<l(ht,q))Y[at]=q,Y[ct]=ht,ct=at;else break t}}function i(Y){return Y.length===0?null:Y[0]}function r(Y){if(Y.length===0)return null;var q=Y[0],ct=Y.pop();if(ct!==q){Y[0]=ct;t:for(var at=0,ht=Y.length,yt=ht>>>1;at<yt;){var qt=2*(at+1)-1,ee=Y[qt],L=qt+1,Q=Y[L];if(0>l(ee,ct))L<ht&&0>l(Q,ee)?(Y[at]=Q,Y[L]=ct,at=L):(Y[at]=ee,Y[qt]=ct,at=qt);else if(L<ht&&0>l(Q,ct))Y[at]=Q,Y[L]=ct,at=L;else break t}}return q}function l(Y,q){var ct=Y.sortIndex-q.sortIndex;return ct!==0?ct:Y.id-q.id}if(s.unstable_now=void 0,typeof performance=="object"&&typeof performance.now=="function"){var c=performance;s.unstable_now=function(){return c.now()}}else{var h=Date,d=h.now();s.unstable_now=function(){return h.now()-d}}var m=[],p=[],S=1,g=null,v=3,M=!1,b=!1,N=!1,x=!1,y=typeof setTimeout=="function"?setTimeout:null,w=typeof clearTimeout=="function"?clearTimeout:null,P=typeof setImmediate<"u"?setImmediate:null;function U(Y){for(var q=i(p);q!==null;){if(q.callback===null)r(p);else if(q.startTime<=Y)r(p),q.sortIndex=q.expirationTime,e(m,q);else break;q=i(p)}}function z(Y){if(N=!1,U(Y),!b)if(i(m)!==null)b=!0,I||(I=!0,$());else{var q=i(p);q!==null&&et(z,q.startTime-Y)}}var I=!1,E=-1,D=5,J=-1;function F(){return x?!0:!(s.unstable_now()-J<D)}function X(){if(x=!1,I){var Y=s.unstable_now();J=Y;var q=!0;try{t:{b=!1,N&&(N=!1,w(E),E=-1),M=!0;var ct=v;try{e:{for(U(Y),g=i(m);g!==null&&!(g.expirationTime>Y&&F());){var at=g.callback;if(typeof at=="function"){g.callback=null,v=g.priorityLevel;var ht=at(g.expirationTime<=Y);if(Y=s.unstable_now(),typeof ht=="function"){g.callback=ht,U(Y),q=!0;break e}g===i(m)&&r(m),U(Y)}else r(m);g=i(m)}if(g!==null)q=!0;else{var yt=i(p);yt!==null&&et(z,yt.startTime-Y),q=!1}}break t}finally{g=null,v=ct,M=!1}q=void 0}}finally{q?$():I=!1}}}var $;if(typeof P=="function")$=function(){P(X)};else if(typeof MessageChannel<"u"){var lt=new MessageChannel,G=lt.port2;lt.port1.onmessage=X,$=function(){G.postMessage(null)}}else $=function(){y(X,0)};function et(Y,q){E=y(function(){Y(s.unstable_now())},q)}s.unstable_IdlePriority=5,s.unstable_ImmediatePriority=1,s.unstable_LowPriority=4,s.unstable_NormalPriority=3,s.unstable_Profiling=null,s.unstable_UserBlockingPriority=2,s.unstable_cancelCallback=function(Y){Y.callback=null},s.unstable_forceFrameRate=function(Y){0>Y||125<Y?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):D=0<Y?Math.floor(1e3/Y):5},s.unstable_getCurrentPriorityLevel=function(){return v},s.unstable_next=function(Y){switch(v){case 1:case 2:case 3:var q=3;break;default:q=v}var ct=v;v=q;try{return Y()}finally{v=ct}},s.unstable_requestPaint=function(){x=!0},s.unstable_runWithPriority=function(Y,q){switch(Y){case 1:case 2:case 3:case 4:case 5:break;default:Y=3}var ct=v;v=Y;try{return q()}finally{v=ct}},s.unstable_scheduleCallback=function(Y,q,ct){var at=s.unstable_now();switch(typeof ct=="object"&&ct!==null?(ct=ct.delay,ct=typeof ct=="number"&&0<ct?at+ct:at):ct=at,Y){case 1:var ht=-1;break;case 2:ht=250;break;case 5:ht=1073741823;break;case 4:ht=1e4;break;default:ht=5e3}return ht=ct+ht,Y={id:S++,callback:q,priorityLevel:Y,startTime:ct,expirationTime:ht,sortIndex:-1},ct>at?(Y.sortIndex=ct,e(p,Y),i(m)===null&&Y===i(p)&&(N?(w(E),E=-1):N=!0,et(z,ct-at))):(Y.sortIndex=ht,e(m,Y),b||M||(b=!0,I||(I=!0,$()))),Y},s.unstable_shouldYield=F,s.unstable_wrapCallback=function(Y){var q=v;return function(){var ct=v;v=q;try{return Y.apply(this,arguments)}finally{v=ct}}}})(Ad)),Ad}var Bv;function rT(){return Bv||(Bv=1,bd.exports=aT()),bd.exports}var Rd={exports:{}},Fn={};var Fv;function sT(){if(Fv)return Fn;Fv=1;var s=lm();function e(S){var g="https://react.dev/errors/"+S;if(1<arguments.length){g+="?args[]="+encodeURIComponent(arguments[1]);for(var v=2;v<arguments.length;v++)g+="&args[]="+encodeURIComponent(arguments[v])}return"Minified React error #"+S+"; visit "+g+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function i(){}var r={d:{f:i,r:function(){throw Error(e(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},l=Symbol.for("react.portal"),c=Symbol.for("react.recoverable"),h=Symbol.for("react.optimistic_key");function d(S,g,v){var M=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:l,key:M==null?null:M===h?h:""+M,children:S,containerInfo:g,implementation:v}}var m=s.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function p(S,g){if(S==="font")return"";if(typeof g=="string")return g==="use-credentials"?g:""}return Fn.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=r,Fn.browser=function(S){return{$$typeof:c,_reason:S}},Fn.createPortal=function(S,g){var v=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!g||g.nodeType!==1&&g.nodeType!==9&&g.nodeType!==11)throw Error(e(299));return d(S,g,null,v)},Fn.flushSync=function(S){var g=m.T,v=r.p;try{if(m.T=null,r.p=2,S)return S()}finally{m.T=g,r.p=v,r.d.f()}},Fn.preconnect=function(S,g){typeof S=="string"&&(g?(g=g.crossOrigin,g=typeof g=="string"?g==="use-credentials"?g:"":void 0):g=null,r.d.C(S,g))},Fn.prefetchDNS=function(S){typeof S=="string"&&r.d.D(S)},Fn.preinit=function(S,g){if(typeof S=="string"&&g&&typeof g.as=="string"){var v=g.as,M=p(v,g.crossOrigin),b=typeof g.integrity=="string"?g.integrity:void 0,N=typeof g.fetchPriority=="string"?g.fetchPriority:void 0;v==="style"?r.d.S(S,typeof g.precedence=="string"?g.precedence:void 0,{crossOrigin:M,integrity:b,fetchPriority:N}):v==="script"&&r.d.X(S,{crossOrigin:M,integrity:b,fetchPriority:N,nonce:typeof g.nonce=="string"?g.nonce:void 0})}},Fn.preinitModule=function(S,g){if(typeof S=="string")if(typeof g=="object"&&g!==null){if(g.as==null||g.as==="script"){var v=p(g.as,g.crossOrigin);r.d.M(S,{crossOrigin:v,integrity:typeof g.integrity=="string"?g.integrity:void 0,nonce:typeof g.nonce=="string"?g.nonce:void 0,fetchPriority:typeof g.fetchPriority=="string"?g.fetchPriority:void 0})}}else g==null&&r.d.M(S)},Fn.preload=function(S,g){if(typeof S=="string"&&typeof g=="object"&&g!==null&&typeof g.as=="string"){var v=g.as,M=p(v,g.crossOrigin);r.d.L(S,v,{crossOrigin:M,integrity:typeof g.integrity=="string"?g.integrity:void 0,nonce:typeof g.nonce=="string"?g.nonce:void 0,type:typeof g.type=="string"?g.type:void 0,fetchPriority:typeof g.fetchPriority=="string"?g.fetchPriority:void 0,referrerPolicy:typeof g.referrerPolicy=="string"?g.referrerPolicy:void 0,imageSrcSet:typeof g.imageSrcSet=="string"?g.imageSrcSet:void 0,imageSizes:typeof g.imageSizes=="string"?g.imageSizes:void 0,media:typeof g.media=="string"?g.media:void 0})}},Fn.preloadModule=function(S,g){if(typeof S=="string")if(g){var v=p(g.as,g.crossOrigin);r.d.m(S,{as:typeof g.as=="string"&&g.as!=="script"?g.as:void 0,crossOrigin:v,integrity:typeof g.integrity=="string"?g.integrity:void 0,nonce:typeof g.nonce=="string"?g.nonce:void 0,fetchPriority:typeof g.fetchPriority=="string"?g.fetchPriority:void 0})}else r.d.m(S)},Fn.requestFormReset=function(S){r.d.r(S)},Fn.unstable_batchedUpdates=function(S,g){return S(g)},Fn.useFormState=function(S,g,v){return m.H.useFormState(S,g,v)},Fn.useFormStatus=function(){return m.H.useHostTransitionStatus()},Fn.version="19.3.1",Fn}var Hv;function oT(){if(Hv)return Rd.exports;Hv=1;function s(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(s)}catch(e){console.error(e)}}return s(),Rd.exports=sT(),Rd.exports}var Gv;function lT(){if(Gv)return gl;Gv=1;var s=rT(),e=lm(),i=oT();function r(t){var n="https://react.dev/errors/"+t;if(1<arguments.length){n+="?args[]="+encodeURIComponent(arguments[1]);for(var a=2;a<arguments.length;a++)n+="&args[]="+encodeURIComponent(arguments[a])}return"Minified React error #"+t+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function l(t){return!(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)}function c(t){for(var n=t,a=n;a&&!a.alternate;)n=a,(n.flags&4098)!==0&&(t=n.return),a=n.return;for(;n.return;)n=n.return;return n.tag===3?t:null}function h(t){if(t.tag===13){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function d(t){if(t.tag===31){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function m(t){if(c(t)!==t)throw Error(r(188))}function p(t){var n=t.alternate;if(!n){if(n=c(t),n===null)throw Error(r(188));return n!==t?null:t}for(var a=t,o=n;;){var u=a.return;if(u===null)break;var f=u.alternate;if(f===null){if(o=u.return,o!==null){a=o;continue}break}if(u.child===f.child){for(f=u.child;f;){if(f===a)return m(u),t;if(f===o)return m(u),n;f=f.sibling}throw Error(r(188))}if(a.return!==o.return)a=u,o=f;else{for(var _=!1,R=u.child;R;){if(R===a){_=!0,a=u,o=f;break}if(R===o){_=!0,o=u,a=f;break}R=R.sibling}if(!_){for(R=f.child;R;){if(R===a){_=!0,a=f,o=u;break}if(R===o){_=!0,o=f,a=u;break}R=R.sibling}if(!_)throw Error(r(189))}}if(a.alternate!==o)throw Error(r(190))}if(a.tag!==3)throw Error(r(188));return a.stateNode.current===a?t:n}function S(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t;for(t=t.child;t!==null;){if(n=S(t),n!==null)return n;t=t.sibling}return null}function g(t,n,a,o,u,f){for(;t!==null;){if((t.tag===5||t.tag===27||t.tag===6)&&a(t,o,u,f)||(t.tag!==22||t.memoizedState===null)&&(n||t.tag!==5&&t.tag!==27)&&g(t.child,n,a,o,u,f))return!0;t=t.sibling}return!1}function v(t){for(t=t.return;t!==null;){if(t.tag===3||t.tag===5||t.tag===27)return t;t=t.return}return null}function M(t){var n=!1;for(t=t.return;t!==null&&(t.tag===4&&(n=!0),!(t.tag===3||t.tag===5||t.tag===27));)t=t.return;return n}function b(t){var n=[null,null],a=v(t);return a===null||N(n,t,a.child,{foundSelf:!1}),n}function N(t,n,a,o){for(;a!==null;){if(a===n)o.foundSelf=!0;else if(a.tag===5||a.tag===27||a.tag===6){if(o.foundSelf)return t[1]=a,!0;t[0]=a}else if((a.tag!==22||a.memoizedState===null)&&N(t,n,a.child,o))return!0;a=a.sibling}return!1}function x(t){switch(t.tag){case 5:case 27:case 6:return t.stateNode;case 3:return t.stateNode.containerInfo;default:throw Error(r(559))}}var y=null,w=null;function P(t,n,a){return t===a?!0:t===n?(y=t,!0):!1}function U(t,n,a){return t===a?(w=t,!1):t===n?(w!==null&&(y=t),!0):!1}function z(t){if(t===null)return null;do t=t===null?null:t.return;while(t&&t.tag!==5&&t.tag!==27&&t.tag!==3);return t||null}function I(t,n,a){for(var o=0,u=t;u;u=a(u))o++;u=0;for(var f=n;f;f=a(f))u++;for(;0<o-u;)t=a(t),o--;for(;0<u-o;)n=a(n),u--;for(;o--;){if(t===n||n!==null&&t===n.alternate)return t;t=a(t),n=a(n)}return null}var E=Object.assign,D=Symbol.for("react.element"),J=Symbol.for("react.transitional.element"),F=Symbol.for("react.portal"),X=Symbol.for("react.fragment"),$=Symbol.for("react.strict_mode"),lt=Symbol.for("react.profiler"),G=Symbol.for("react.consumer"),et=Symbol.for("react.context"),Y=Symbol.for("react.forward_ref"),q=Symbol.for("react.suspense"),ct=Symbol.for("react.suspense_list"),at=Symbol.for("react.memo"),ht=Symbol.for("react.lazy"),yt=Symbol.for("react.activity"),qt=Symbol.for("react.legacy_hidden"),ee=Symbol.for("react.memo_cache_sentinel"),L=Symbol.for("react.view_transition"),Q=Symbol.for("react.recoverable"),xt=Symbol.iterator;function Et(t){return t===null||typeof t!="object"?null:(t=xt&&t[xt]||t["@@iterator"],typeof t=="function"?t:null)}var Tt=Symbol.for("react.client.reference");function Gt(t){if(t==null)return null;if(typeof t=="function")return t.$$typeof===Tt?null:t.displayName||t.name||null;if(typeof t=="string")return t;switch(t){case X:return"Fragment";case lt:return"Profiler";case $:return"StrictMode";case q:return"Suspense";case ct:return"SuspenseList";case yt:return"Activity";case L:return"ViewTransition"}if(typeof t=="object")switch(t.$$typeof){case F:return"Portal";case et:return t.displayName||"Context";case G:return(t._context.displayName||"Context")+".Consumer";case Y:var n=t.render;return t=t.displayName,t||(t=n.displayName||n.name||"",t=t!==""?"ForwardRef("+t+")":"ForwardRef"),t;case at:return n=t.displayName||null,n!==null?n:Gt(t.type)||"Memo";case ht:n=t._payload,t=t._init;try{return Gt(t(n))}catch{}}return null}var $t=Array.isArray,Mt=e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Nt=i.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,xe={pending:!1,data:null,method:null,action:null},ge=[],Je=-1;function Oe(t){return{current:t}}function Ce(t){0>Je||(t.current=ge[Je],ge[Je]=null,Je--)}function re(t,n){Je++,ge[Je]=t.current,t.current=n}var sn=Oe(null),$e=Oe(null),kt=Oe(null),ie=Oe(null);function He(t,n){switch(re(kt,n),re($e,t),re(sn,null),n.nodeType){case 9:case 11:t=(t=n.documentElement)&&(t=t.namespaceURI)?V_(t):0;break;default:if(t=n.tagName,n=n.namespaceURI)n=V_(n),t=k_(n,t);else switch(t){case"svg":t=1;break;case"math":t=2;break;default:t=0}}Ce(sn),re(sn,t)}function W(){Ce(sn),Ce($e),Ce(kt)}function dn(t){var n=t.memoizedState;n!==null&&(Ys._currentValue=n.memoizedState,re(ie,t)),n=sn.current;var a=k_(n,t.type);n!==a&&(re($e,t),re(sn,a))}function Ee(t){$e.current===t&&(Ce(sn),Ce($e)),ie.current===t&&(Ce(ie),Ys._currentValue=xe)}var je,Bt;function Ke(t){if(je===void 0)try{throw Error()}catch(a){var n=a.stack.trim().match(/\n( *(at )?)/);je=n&&n[1]||"",Bt=-1<a.stack.indexOf(`
    at`)?" (<anonymous>)":-1<a.stack.indexOf("@")?"@unknown:0:0":""}return`
`+je+t+Bt}var ne=!1;function le(t,n){if(!t||ne)return"";ne=!0;var a=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var o={DetermineComponentFrameRoot:function(){try{if(n){var vt=function(){throw Error()};if(Object.defineProperty(vt.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(vt,[])}catch(Ht){var j=Ht}Reflect.construct(t,[],vt)}else{try{vt.call()}catch(Ht){j=Ht}vt=!1;try{var st=Object.getOwnPropertyDescriptor(t.prototype,"props");Object.defineProperty(t.prototype,"props",{configurable:!0,set:function(){throw Error()}}),vt=!0,new t}finally{vt&&(st!==void 0?Object.defineProperty(t.prototype,"props",st):delete t.prototype.props)}}}else{try{throw Error()}catch(Ht){j=Ht}(vt=t())&&typeof vt.catch=="function"&&vt.catch(function(){})}}catch(Ht){if(Ht&&j&&typeof Ht.stack=="string")return[Ht.stack,j.stack]}return[null,null]}};o.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var u=Object.getOwnPropertyDescriptor(o.DetermineComponentFrameRoot,"name");u&&u.configurable&&Object.defineProperty(o.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var f=o.DetermineComponentFrameRoot(),_=f[0],R=f[1];if(_&&R){var B=_.split(`
`),Z=R.split(`
`);for(u=o=0;o<B.length&&!B[o].includes("DetermineComponentFrameRoot");)o++;for(;u<Z.length&&!Z[u].includes("DetermineComponentFrameRoot");)u++;if(o===B.length||u===Z.length)for(o=B.length-1,u=Z.length-1;1<=o&&0<=u&&B[o]!==Z[u];)u--;for(;1<=o&&0<=u;o--,u--)if(B[o]!==Z[u]){if(o!==1||u!==1)do if(o--,u--,0>u||B[o]!==Z[u]){var ot=`
`+B[o].replace(" at new "," at ");return t.displayName&&ot.includes("<anonymous>")&&(ot=ot.replace("<anonymous>",t.displayName)),ot}while(1<=o&&0<=u);break}}}finally{ne=!1,Error.prepareStackTrace=a}return(a=t?t.displayName||t.name:"")?Ke(a):""}function O(t,n){switch(t.tag){case 26:case 27:case 5:return Ke(t.type);case 16:return Ke("Lazy");case 13:return t.child!==n&&n!==null?Ke("Suspense Fallback"):Ke("Suspense");case 19:return Ke("SuspenseList");case 0:case 15:return le(t.type,!1);case 11:return le(t.type.render,!1);case 1:return le(t.type,!0);case 31:return Ke("Activity");case 30:return Ke("ViewTransition");default:return""}}function A(t){try{var n="",a=null;do n+=O(t,a),a=t,t=t.return;while(t);return n}catch(o){return`
Error generating stack: `+o.message+`
`+o.stack}}var nt=Object.prototype.hasOwnProperty,Rt=s.unstable_scheduleCallback,St=s.unstable_cancelCallback,Lt=s.unstable_shouldYield,It=s.unstable_requestPaint,dt=s.unstable_now,gt=s.unstable_getCurrentPriorityLevel,Ut=s.unstable_ImmediatePriority,H=s.unstable_UserBlockingPriority,mt=s.unstable_NormalPriority,pt=s.unstable_LowPriority,Ot=s.unstable_IdlePriority,Ct=s.log,Pt=s.unstable_setDisableYieldValue,Jt=null,ae=null;function At(t){if(typeof Ct=="function"&&Pt(t),ae&&typeof ae.setStrictMode=="function")try{ae.setStrictMode(Jt,t)}catch{}}var Yt=Math.clz32?Math.clz32:Ie,de=Math.log,Vt=Math.LN2;function Ie(t){return t>>>=0,t===0?32:31-(de(t)/Vt|0)|0}var on=256,ri=262144,Ar=4194304;function Li(t){var n=t&42;if(n!==0)return n;switch(t&-t){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return t&-t;case 262144:case 524288:case 1048576:case 2097152:return t&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return t&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return t}}function ss(t,n,a){var o=t.pendingLanes;if(o===0)return 0;var u=0,f=t.suspendedLanes,_=t.pingedLanes;t=t.warmLanes;var R=o&134217727;return R!==0?(o=R&~f,o!==0?u=Li(o):(_&=R,_!==0?u=Li(_):a||(a=R&~t,a!==0&&(u=Li(a))))):(R=o&~f,R!==0?u=Li(R):_!==0?u=Li(_):a||(a=o&~t,a!==0&&(u=Li(a)))),u===0?0:n!==0&&n!==u&&(n&f)===0&&(f=u&-u,a=n&-n,f>=a||f===32&&(a&4194048)!==0)?n:u}function Ba(t,n){return(t.pendingLanes&~(t.suspendedLanes&~t.pingedLanes)&n)===0}function Mo(t,n){(n&8)!==0&&(n|=n&32);var a=t.entangledLanes;if(a!==0)for(t=t.entanglements,a&=n;0<a;){var o=31-Yt(a),u=1<<o;n|=t[o],a&=~u}return n}function fa(t,n){switch(t){case 1:case 2:case 4:case 8:case 64:return n+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function os(){var t=Ar;return Ar<<=1,(Ar&62914560)===0&&(Ar=4194304),t}function ls(t){for(var n=[],a=0;31>a;a++)n.push(t);return n}function Fa(t,n){t.pendingLanes|=n,n!==268435456&&(t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0)}function us(t,n,a,o,u,f){var _=t.pendingLanes;t.pendingLanes=a,t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0,t.expiredLanes&=a,t.entangledLanes&=a,t.errorRecoveryDisabledLanes&=a,t.shellSuspendCounter=0;var R=t.entanglements,B=t.expirationTimes,Z=t.hiddenUpdates;for(a=_&~a;0<a;){var ot=31-Yt(a),vt=1<<ot;R[ot]=0,B[ot]=-1;var j=Z[ot];if(j!==null)for(Z[ot]=null,ot=0;ot<j.length;ot++){var st=j[ot];st!==null&&(st.lane&=-536870913)}a&=~vt}o!==0&&Eo(t,o,0),f!==0&&u===0&&t.tag!==0&&(t.suspendedLanes|=f&~(_&~n))}function Eo(t,n,a){t.pendingLanes|=n,t.suspendedLanes&=~n;var o=31-Yt(n);t.entangledLanes|=n,t.entanglements[o]=t.entanglements[o]|1073741824|a&261930}function To(t,n){var a=t.entangledLanes|=n;for(t=t.entanglements;a;){var o=31-Yt(a),u=1<<o;u&n|t[o]&n&&(t[o]|=n),a&=~u}}function Ha(t,n){var a=n&-n;return a=(a&42)!==0?1:bo(a),(a&(t.suspendedLanes|n))!==0?0:a}function bo(t){switch(t){case 2:t=1;break;case 8:t=4;break;case 32:t=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:t=128;break;case 268435456:t=134217728;break;default:t=0}return t}function cs(t){return t&=-t,2<t?8<t?(t&134217727)!==0?32:268435456:8:2}function Ao(){var t=Nt.p;return t!==0?t:(t=window.event,t===void 0?32:Av(t.type))}function zl(t,n){var a=Nt.p;try{return Nt.p=t,n()}finally{Nt.p=a}}var Ui=Math.random().toString(36).slice(2),Tn="__reactFiber$"+Ui,Un="__reactProps$"+Ui,C="__reactContainer$"+Ui,V="__reactEvents$"+Ui,ut="__reactListeners$"+Ui,it="__reactHandles$"+Ui,rt="__reactResources$"+Ui,wt="__reactMarker$"+Ui,Wt="__reactLoad$"+Ui;function Dt(t){delete t[Tn],delete t[Un],delete t[ut],delete t[it]}function Ft(t){var n;if(n=t[Tn])return n;for(var a=t.parentNode;a;){if(n=a[C]||a[Tn]){if(a=n.alternate,n.child!==null||a!==null&&a.child!==null)for(t=sv(t);t!==null;){if(a=t[Tn])return a;t=sv(t)}return n}t=a,a=t.parentNode}return null}function Kt(t){if(t=t[Tn]||t[C]){var n=t.tag;if(n===5||n===6||n===13||n===31||n===26||n===27||n===3)return t}return null}function se(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t.stateNode;throw Error(r(33))}function pe(t){var n=t[rt];return n||(n=t[rt]={hoistableStyles:new Map,hoistableScripts:new Map}),n}function zt(t){t[wt]=!0}function ye(t){t[Wt]=void 0}var ln=new Set,ke={};function Ne(t,n){un(t,n),un(t+"Capture",n)}function un(t,n){for(ke[t]=n,t=0;t<n.length;t++)ln.add(n[t])}var Zt=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),Cn={},Le={};function ha(t){return nt.call(Le,t)?!0:nt.call(Cn,t)?!1:Zt.test(t)?Le[t]=!0:(Cn[t]=!0,!1)}var ue=!1;function Rr(){var t=ue;return ue=!1,t}function si(t,n,a){if(ha(n))if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":t.removeAttribute(n);return;case"boolean":var o=n.toLowerCase().slice(0,5);if(o!=="data-"&&o!=="aria-"){t.removeAttribute(n);return}}t.setAttribute(n,a)}}function _i(t,n,a){if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(n);return}t.setAttribute(n,a)}}function me(t,n,a,o){if(o===null)t.removeAttribute(a);else{switch(typeof o){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(a);return}t.setAttributeNS(n,a,o)}}function ze(t){switch(typeof t){case"bigint":case"boolean":case"number":case"string":case"undefined":return t;case"object":return t;default:return""}}function Zn(t){var n=t.type;return(t=t.nodeName)&&t.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function nn(t,n,a){var o=Object.getOwnPropertyDescriptor(t.constructor.prototype,n);if(!t.hasOwnProperty(n)&&typeof o<"u"&&typeof o.get=="function"&&typeof o.set=="function"){var u=o.get,f=o.set;return Object.defineProperty(t,n,{configurable:!0,get:function(){return u.call(this)},set:function(_){a=""+_,f.call(this,_)}}),Object.defineProperty(t,n,{enumerable:o.enumerable}),{getValue:function(){return a},setValue:function(_){a=""+_},stopTracking:function(){t._valueTracker=null,delete t[n]}}}}function pn(t){if(!t._valueTracker){var n=Zn(t)?"checked":"value";t._valueTracker=nn(t,n,""+t[n])}}function vi(t){if(!t)return!1;var n=t._valueTracker;if(!n)return!0;var a=n.getValue(),o="";return t&&(o=Zn(t)?t.checked?"true":"false":t.value),t=o,t!==a?(n.setValue(t),!0):!1}var Bl=/[\n"\\]/g;function xi(t){return t.replace(Bl,function(n){return"\\"+n.charCodeAt(0).toString(16)+" "})}function Jc(t,n,a,o,u,f,_,R){t.name="",_!=null&&typeof _!="function"&&typeof _!="symbol"&&typeof _!="boolean"?t.type=_:t.removeAttribute("type"),n!=null?_==="number"?(n===0&&t.value===""||t.value!=n)&&(t.value=""+ze(n)):t.value!==""+ze(n)&&(t.value=""+ze(n)):_!=="submit"&&_!=="reset"||t.removeAttribute("value"),n!=null?_==="number"&&t.value==n?$c(t,ze(t.value)):$c(t,ze(n)):a!=null?$c(t,ze(a)):o!=null&&t.removeAttribute("value"),u==null&&f!=null&&(t.defaultChecked=!!f),u!=null&&(t.checked=u&&typeof u!="function"&&typeof u!="symbol"),R!=null&&typeof R!="function"&&typeof R!="symbol"&&typeof R!="boolean"?t.name=""+ze(R):t.removeAttribute("name")}function Dm(t,n,a,o,u,f,_,R){if(f!=null&&typeof f!="function"&&typeof f!="symbol"&&typeof f!="boolean"&&(t.type=f),n!=null||a!=null){if(!(f!=="submit"&&f!=="reset"||n!=null)){pn(t);return}a=a!=null?""+ze(a):"",n=n!=null?""+ze(n):a,R||n===t.value||(t.value=n),t.defaultValue=n}o=o??u,o=typeof o!="function"&&typeof o!="symbol"&&!!o,t.checked=R?t.checked:!!o,t.defaultChecked=!!o,_!=null&&typeof _!="function"&&typeof _!="symbol"&&typeof _!="boolean"&&(t.name=_),pn(t)}function $c(t,n){t.defaultValue!==""+n&&(t.defaultValue=""+n)}function fs(t,n,a,o){if(t=t.options,n){n={};for(var u=0;u<a.length;u++)n["$"+a[u]]=!0;for(a=0;a<t.length;a++)u=n.hasOwnProperty("$"+t[a].value),t[a].selected!==u&&(t[a].selected=u),u&&o&&(t[a].defaultSelected=!0)}else{for(a=""+ze(a),n=null,u=0;u<t.length;u++){if(t[u].value===a){t[u].selected=!0,o&&(t[u].defaultSelected=!0);return}n!==null||t[u].disabled||(n=t[u])}n!==null&&(n.selected=!0)}}function Lm(t,n,a){if(n!=null&&(n=""+ze(n),n!==t.value&&(t.value=n),a==null)){t.defaultValue!==n&&(t.defaultValue=n);return}t.defaultValue=a!=null?""+ze(a):""}function Um(t,n,a,o){if(n==null){if(o!=null){if(a!=null)throw Error(r(92));if($t(o)){if(1<o.length)throw Error(r(93));o=o[0]}a=o}a==null&&(a=""),n=a}a=ze(n),t.defaultValue=a,o=t.textContent,o===a&&o!==""&&o!==null&&(t.value=o),pn(t)}function hs(t,n){if(n){var a=t.firstChild;if(a&&a===t.lastChild&&a.nodeType===3){a.nodeValue=n;return}}t.textContent=n}var Ey=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function Om(t,n,a){var o=n.indexOf("--")===0;a==null||typeof a=="boolean"||a===""?o?t.setProperty(n,""):n==="float"?t.cssFloat="":t[n]="":o?t.setProperty(n,a):typeof a!="number"||a===0||Ey.has(n)?n==="float"?t.cssFloat=a:t[n]=(""+a).trim():t[n]=a+"px"}function Pm(t,n,a){if(n!=null&&typeof n!="object")throw Error(r(62));if(t=t.style,a!=null){for(var o in a)!a.hasOwnProperty(o)||n!=null&&n.hasOwnProperty(o)||(o.indexOf("--")===0?t.setProperty(o,""):o==="float"?t.cssFloat="":t[o]="",ue=!0);for(var u in n)o=n[u],n.hasOwnProperty(u)&&a[u]!==o&&(Om(t,u,o),ue=!0)}else for(var f in n)n.hasOwnProperty(f)&&Om(t,f,n[f])}function tf(t){if(t.indexOf("-")===-1)return!1;switch(t){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var Ty=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),by=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function Fl(t){return by.test(""+t)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":t}function qi(){}var ef=null;function nf(t){return t=t.target||t.srcElement||window,t.correspondingUseElement&&(t=t.correspondingUseElement),t.nodeType===3?t.parentNode:t}var ds=null,ps=null;function Im(t){var n=Kt(t);if(n&&(t=n.stateNode)){var a=t[Un]||null;t:switch(t=n.stateNode,n.type){case"input":if(Jc(t,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name),n=a.name,a.type==="radio"&&n!=null){for(a=t;a.parentNode;)a=a.parentNode;for(a=a.querySelectorAll('input[name="'+xi(""+n)+'"][type="radio"]'),n=0;n<a.length;n++){var o=a[n];if(o!==t&&o.form===t.form){var u=o[Un]||null;if(!u)throw Error(r(90));Jc(o,u.value,u.defaultValue,u.defaultValue,u.checked,u.defaultChecked,u.type,u.name)}}for(n=0;n<a.length;n++)o=a[n],o.form===t.form&&vi(o)}break t;case"textarea":Lm(t,a.value,a.defaultValue);break t;case"select":n=a.value,n!=null&&fs(t,!!a.multiple,n,!1)}}}var af=!1;function zm(t,n,a){if(af)return t(n,a);af=!0;try{var o=t(n);return o}finally{if(af=!1,(ds!==null||ps!==null)&&(Fu(),ds&&(n=ds,t=ps,ps=ds=null,Im(n),t)))for(n=0;n<t.length;n++)Im(t[n])}}function Ro(t,n){var a=t.stateNode;if(a===null)return null;var o=a[Un]||null;if(o===null)return null;a=o[n];t:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(o=!o.disabled)||(t=t.type,o=!(t==="button"||t==="input"||t==="select"||t==="textarea")),t=!o;break t;default:t=!1}if(t)return null;if(a&&typeof a!="function")throw Error(r(231,n,typeof a));return a}var da=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),rf=!1;if(da)try{var Co={};Object.defineProperty(Co,"passive",{get:function(){rf=!0}}),window.addEventListener("test",Co,Co),window.removeEventListener("test",Co,Co)}catch{rf=!1}var Ga=null,sf=null,Hl=null;function Bm(){if(Hl)return Hl;var t,n=sf,a=n.length,o,u="value"in Ga?Ga.value:Ga.textContent,f=u.length;for(t=0;t<a&&n[t]===u[t];t++);var _=a-t;for(o=1;o<=_&&n[a-o]===u[f-o];o++);return Hl=u.slice(t,1<o?1-o:void 0)}function Gl(t){var n=t.keyCode;return"charCode"in t?(t=t.charCode,t===0&&n===13&&(t=13)):t=n,t===10&&(t=13),32<=t||t===13?t:0}function Vl(){return!0}function Fm(){return!1}function Xn(t){function n(a,o,u,f,_){this._reactName=a,this._targetInst=u,this.type=o,this.nativeEvent=f,this.target=_,this.currentTarget=null;for(var R in t)t.hasOwnProperty(R)&&(a=t[R],this[R]=a?a(f):f[R]);return this.isDefaultPrevented=(f.defaultPrevented!=null?f.defaultPrevented:f.returnValue===!1)?Vl:Fm,this.isPropagationStopped=Fm,this}return E(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=Vl)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=Vl)},persist:function(){},isPersistent:Vl}),n}var Va={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(t){return t.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},kl=Xn(Va),No=E({},Va,{view:0,detail:0}),Ay=Xn(No),of,lf,wo,Xl=E({},No,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:cf,button:0,buttons:0,relatedTarget:function(t){return t.relatedTarget===void 0?t.fromElement===t.srcElement?t.toElement:t.fromElement:t.relatedTarget},movementX:function(t){return"movementX"in t?t.movementX:(t!==wo&&(wo&&t.type==="mousemove"?(of=t.screenX-wo.screenX,lf=t.screenY-wo.screenY):lf=of=0,wo=t),of)},movementY:function(t){return"movementY"in t?t.movementY:lf}}),Hm=Xn(Xl),Ry=E({},Xl,{dataTransfer:0}),Cy=Xn(Ry),Ny=E({},No,{relatedTarget:0}),uf=Xn(Ny),wy=E({},Va,{animationName:0,elapsedTime:0,pseudoElement:0}),Dy=Xn(wy),Ly=E({},Va,{clipboardData:function(t){return"clipboardData"in t?t.clipboardData:window.clipboardData}}),Uy=Xn(Ly),Oy=E({},Va,{data:0}),Gm=Xn(Oy),Py={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Iy={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},zy={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function By(t){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(t):(t=zy[t])?!!n[t]:!1}function cf(){return By}var Fy=E({},No,{key:function(t){if(t.key){var n=Py[t.key]||t.key;if(n!=="Unidentified")return n}return t.type==="keypress"?(t=Gl(t),t===13?"Enter":String.fromCharCode(t)):t.type==="keydown"||t.type==="keyup"?Iy[t.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:cf,charCode:function(t){return t.type==="keypress"?Gl(t):0},keyCode:function(t){return t.type==="keydown"||t.type==="keyup"?t.keyCode:0},which:function(t){return t.type==="keypress"?Gl(t):t.type==="keydown"||t.type==="keyup"?t.keyCode:0}}),Hy=Xn(Fy),Gy=E({},Xl,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Vm=Xn(Gy),Vy=E({},Va,{submitter:0}),ky=Xn(Vy),Xy=E({},No,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:cf}),qy=Xn(Xy),Wy=E({},Va,{propertyName:0,elapsedTime:0,pseudoElement:0}),Yy=Xn(Wy),jy=E({},Xl,{deltaX:function(t){return"deltaX"in t?t.deltaX:"wheelDeltaX"in t?-t.wheelDeltaX:0},deltaY:function(t){return"deltaY"in t?t.deltaY:"wheelDeltaY"in t?-t.wheelDeltaY:"wheelDelta"in t?-t.wheelDelta:0},deltaZ:0,deltaMode:0}),Ky=Xn(jy),Zy=E({},Va,{newState:0,oldState:0,source:0}),Qy=Xn(Zy),Jy=[9,13,27,32],ff=da&&"CompositionEvent"in window,Do=null;da&&"documentMode"in document&&(Do=document.documentMode);var $y=da&&"TextEvent"in window&&!Do,km=da&&(!ff||Do&&8<Do&&11>=Do),Xm=" ",qm=!1;function Wm(t,n){switch(t){case"keyup":return Jy.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Ym(t){return t=t.detail,typeof t=="object"&&"data"in t?t.data:null}var ms=!1;function tM(t,n){switch(t){case"compositionend":return Ym(n);case"keypress":return n.which!==32?null:(qm=!0,Xm);case"textInput":return t=n.data,t===Xm&&qm?null:t;default:return null}}function eM(t,n){if(ms)return t==="compositionend"||!ff&&Wm(t,n)?(t=Bm(),Hl=sf=Ga=null,ms=!1,t):null;switch(t){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return km&&n.locale!=="ko"?null:n.data;default:return null}}var nM={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function jm(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n==="input"?!!nM[t.type]:n==="textarea"}function Km(t,n,a,o){ds?ps?ps.push(o):ps=[o]:ds=o,n=qu(n,"onChange"),0<n.length&&(a=new kl("onChange","change",null,a,o),t.push({event:a,listeners:n}))}var Lo=null,Uo=null;function iM(t){I_(t,0)}function ql(t){var n=se(t);if(vi(n))return t}function Zm(t,n){if(t==="change")return n}var Qm=!1;if(da){var hf;if(da){var df="oninput"in document;if(!df){var Jm=document.createElement("div");Jm.setAttribute("oninput","return;"),df=typeof Jm.oninput=="function"}hf=df}else hf=!1;Qm=hf&&(!document.documentMode||9<document.documentMode)}function $m(){Lo&&(Lo.detachEvent("onpropertychange",tg),Uo=Lo=null)}function tg(t){if(t.propertyName==="value"&&ql(Uo)){var n=[];Km(n,Uo,t,nf(t)),zm(iM,n)}}function aM(t,n,a){t==="focusin"?($m(),Lo=n,Uo=a,Lo.attachEvent("onpropertychange",tg)):t==="focusout"&&$m()}function rM(t){if(t==="selectionchange"||t==="keyup"||t==="keydown")return ql(Uo)}function sM(t,n){if(t==="click")return ql(n)}function oM(t,n){if(t==="input"||t==="change")return ql(n)}function lM(t,n){return t===n&&(t!==0||1/t===1/n)||t!==t&&n!==n}var oi=typeof Object.is=="function"?Object.is:lM;function Oo(t,n){if(oi(t,n))return!0;if(typeof t!="object"||t===null||typeof n!="object"||n===null)return!1;var a=Object.keys(t),o=Object.keys(n);if(a.length!==o.length)return!1;for(o=0;o<a.length;o++){var u=a[o];if(!nt.call(n,u)||!oi(t[u],n[u]))return!1}return!0}function pf(t){if(t=t||(typeof document<"u"?document:void 0),typeof t>"u")return null;try{return t.activeElement||t.body}catch{return t.body}}function eg(t){for(;t&&t.firstChild;)t=t.firstChild;return t}function ng(t,n){var a=eg(t);t=0;for(var o;a;){if(a.nodeType===3){if(o=t+a.textContent.length,t<=n&&o>=n)return{node:a,offset:n-t};t=o}t:{for(;a;){if(a.nextSibling){a=a.nextSibling;break t}a=a.parentNode}a=void 0}a=eg(a)}}function ig(t,n){return t&&n?t===n?!0:t&&t.nodeType===3?!1:n&&n.nodeType===3?ig(t,n.parentNode):"contains"in t?t.contains(n):t.compareDocumentPosition?!!(t.compareDocumentPosition(n)&16):!1:!1}function ag(t){t=t!=null&&t.ownerDocument!=null&&t.ownerDocument.defaultView!=null?t.ownerDocument.defaultView:window;for(var n=pf(t.document);n instanceof t.HTMLIFrameElement;){try{var a=typeof n.contentWindow.location.href=="string"}catch{a=!1}if(a)t=n.contentWindow;else break;n=pf(t.document)}return n}function mf(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n&&(n==="input"&&(t.type==="text"||t.type==="search"||t.type==="tel"||t.type==="url"||t.type==="password")||n==="textarea"||t.contentEditable==="true")}var uM=da&&"documentMode"in document&&11>=document.documentMode,gs=null,gf=null,Po=null,_f=!1;function rg(t,n,a){var o=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;_f||gs==null||gs!==pf(o)||(o=gs,"selectionStart"in o&&mf(o)?o={start:o.selectionStart,end:o.selectionEnd}:(o=(o.ownerDocument&&o.ownerDocument.defaultView||window).getSelection(),o={anchorNode:o.anchorNode,anchorOffset:o.anchorOffset,focusNode:o.focusNode,focusOffset:o.focusOffset}),Po&&Oo(Po,o)||(Po=o,o=qu(gf,"onSelect"),0<o.length&&(n=new kl("onSelect","select",null,n,a),t.push({event:n,listeners:o}),n.target=gs)))}function Cr(t,n){var a={};return a[t.toLowerCase()]=n.toLowerCase(),a["Webkit"+t]="webkit"+n,a["Moz"+t]="moz"+n,a}var _s={animationend:Cr("Animation","AnimationEnd"),animationiteration:Cr("Animation","AnimationIteration"),animationstart:Cr("Animation","AnimationStart"),transitionrun:Cr("Transition","TransitionRun"),transitionstart:Cr("Transition","TransitionStart"),transitioncancel:Cr("Transition","TransitionCancel"),transitionend:Cr("Transition","TransitionEnd")},vf={},sg={};da&&(sg=document.createElement("div").style,"AnimationEvent"in window||(delete _s.animationend.animation,delete _s.animationiteration.animation,delete _s.animationstart.animation),"TransitionEvent"in window||delete _s.transitionend.transition);function Nr(t){if(vf[t])return vf[t];if(!_s[t])return t;var n=_s[t],a;for(a in n)if(n.hasOwnProperty(a)&&a in sg)return vf[t]=n[a];return t}var og=Nr("animationend"),lg=Nr("animationiteration"),ug=Nr("animationstart"),cM=Nr("transitionrun"),fM=Nr("transitionstart"),hM=Nr("transitioncancel"),cg=Nr("transitionend"),fg=new Map,xf="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");xf.push("scrollEnd");function Oi(t,n){fg.set(t,n),Ne(n,[t])}var dM=0;function pa(t,n){if(t.name!=null&&t.name!=="auto")return t.name;if(n.autoName!==null)return n.autoName;t=Bi.identifierPrefix;var a=dM++;return t="_"+t+"t_"+a.toString(32)+"_",n.autoName=t}function hg(t){if(t==null||typeof t=="string")return t;var n=null,a=zs;if(a!==null)for(var o=0;o<a.length;o++){var u=t[a[o]];if(u!=null){if(u==="none")return"none";n=n==null?u:n+(" "+u)}}return n??t.default}function ma(t,n){return t=hg(t),n=hg(n),n==null?t==="auto"?null:t:n==="auto"?null:n}var Wl=typeof reportError=="function"?reportError:function(t){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var n=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof t=="object"&&t!==null&&typeof t.message=="string"?String(t.message):String(t),error:t});if(!window.dispatchEvent(n))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",t);return}console.error(t)},Si=[],vs=0,Sf=0;function Yl(){for(var t=vs,n=Sf=vs=0;n<t;){var a=Si[n];Si[n++]=null;var o=Si[n];Si[n++]=null;var u=Si[n];Si[n++]=null;var f=Si[n];if(Si[n++]=null,o!==null&&u!==null){var _=o.pending;_===null?u.next=u:(u.next=_.next,_.next=u),o.pending=u}f!==0&&dg(a,u,f)}}function jl(t,n,a,o){Si[vs++]=t,Si[vs++]=n,Si[vs++]=a,Si[vs++]=o,Sf|=o,t.lanes|=o,t=t.alternate,t!==null&&(t.lanes|=o)}function yf(t,n,a,o){return jl(t,n,a,o),Kl(t)}function wr(t,n){return jl(t,null,null,n),Kl(t)}function dg(t,n,a){t.lanes|=a;var o=t.alternate;o!==null&&(o.lanes|=a);for(var u=!1,f=t.return;f!==null;)f.childLanes|=a,o=f.alternate,o!==null&&(o.childLanes|=a),f.tag===22&&(t=f.stateNode,t===null||t._visibility&1||(u=!0)),t=f,f=f.return;return t.tag===3?(f=t.stateNode,u&&n!==null&&(u=31-Yt(a),t=f.hiddenUpdates,o=t[u],o===null?t[u]=[n]:o.push(n),n.lane=a|536870912),f):null}function Kl(t){if(50<il)throw il=0,Bu=null,Error(r(185));for(var n=t.return;n!==null;)t=n,n=t.return;return t.tag===3?t.stateNode:null}var xs={};function pM(t,n,a,o){this.tag=t,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=o,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Qn(t,n,a,o){return new pM(t,n,a,o)}function Mf(t){return t=t.prototype,!(!t||!t.isReactComponent)}function ga(t,n){var a=t.alternate;return a===null?(a=Qn(t.tag,n,t.key,t.mode),a.elementType=t.elementType,a.type=t.type,a.stateNode=t.stateNode,a.alternate=t,t.alternate=a):(a.pendingProps=n,a.type=t.type,a.flags=0,a.subtreeFlags=0,a.deletions=null),a.flags=t.flags&1206910976,a.childLanes=t.childLanes,a.lanes=t.lanes,a.child=t.child,a.memoizedProps=t.memoizedProps,a.memoizedState=t.memoizedState,a.updateQueue=t.updateQueue,n=t.dependencies,a.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},a.sibling=t.sibling,a.index=t.index,a.ref=t.ref,a.refCleanup=t.refCleanup,a}function pg(t,n){t.flags&=1206910978;var a=t.alternate;return a===null?(t.childLanes=0,t.lanes=n,t.child=null,t.subtreeFlags=0,t.memoizedProps=null,t.memoizedState=null,t.updateQueue=null,t.dependencies=null,t.stateNode=null):(t.childLanes=a.childLanes,t.lanes=a.lanes,t.child=a.child,t.subtreeFlags=0,t.deletions=null,t.memoizedProps=a.memoizedProps,t.memoizedState=a.memoizedState,t.updateQueue=a.updateQueue,t.type=a.type,n=a.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext}),t}function Zl(t,n,a,o,u,f){var _=0;if(o=t,typeof o=="function")Mf(o)&&(_=1);else if(typeof o=="string")_=VE(t,a,sn.current)?26:t==="html"||t==="head"||t==="body"?27:5;else t:switch(o){case yt:return t=Qn(31,a,n,u),t.elementType=yt,t.lanes=f,t;case X:return Dr(a.children,u,f,n);case $:_=8,u|=24;break;case lt:return t=Qn(12,a,n,u|2),t.elementType=lt,t.lanes=f,t;case q:return t=Qn(13,a,n,u),t.elementType=q,t.lanes=f,t;case ct:return t=Qn(19,a,n,u),t.elementType=ct,t.lanes=f,t;case qt:case L:return t=u|32,t=Qn(30,a,n,t),t.elementType=L,t.lanes=f,t.stateNode={autoName:null,paired:null,clones:null,ref:null},t;default:if(typeof o=="object"&&o!==null)switch(o.$$typeof){case et:_=10;break t;case G:_=9;break t;case Y:_=11;break t;case at:_=14;break t;case ht:_=16,o=null;break t}_=29,a=Error(r(130,t===null?"null":typeof t,"")),o=null}return n=Qn(_,a,n,u),n.elementType=t,n.type=o,n.lanes=f,n}function Dr(t,n,a,o){return t=Qn(7,t,o,n),t.lanes=a,t}function Ef(t,n,a){return t=Qn(6,t,null,n),t.lanes=a,t}function mg(t){var n=Qn(18,null,null,0);return n.stateNode=t,n}function Tf(t,n,a){return n=Qn(4,t.children!==null?t.children:[],t.key,n),n.lanes=a,n.stateNode={containerInfo:t.containerInfo,pendingChildren:null,implementation:t.implementation},n}var gg=new WeakMap;function yi(t,n){if(typeof t=="object"&&t!==null){var a=gg.get(t);return a!==void 0?a:(n={value:t,source:n,stack:A(n)},gg.set(t,n),n)}return{value:t,source:n,stack:A(n)}}var Ss=[],ys=0,Ql=null,Io=0,Mi=[],Ei=0,ka=null,Wi=1,Yi="";function _a(t,n){Ss[ys++]=Io,Ss[ys++]=Ql,Ql=t,Io=n}function _g(t,n,a){Mi[Ei++]=Wi,Mi[Ei++]=Yi,Mi[Ei++]=ka,ka=t;var o=Wi;t=Yi;var u=32-Yt(o)-1;o&=~(1<<u),a+=1;var f=32-Yt(n)+u;if(30<f){var _=u-u%5;f=(o&(1<<_)-1).toString(32),o>>=_,u-=_,Wi=1<<32-Yt(n)+u|a<<u|o,Yi=f+t}else Wi=1<<f|a<<u|o,Yi=t}function Jl(t){t.return!==null&&(_a(t,1),_g(t,1,0))}function bf(t){for(;t===Ql;)Ql=Ss[--ys],Ss[ys]=null,Io=Ss[--ys],Ss[ys]=null;for(;t===ka;)ka=Mi[--Ei],Mi[Ei]=null,Yi=Mi[--Ei],Mi[Ei]=null,Wi=Mi[--Ei],Mi[Ei]=null}function vg(t,n){Mi[Ei++]=Wi,Mi[Ei++]=Yi,Mi[Ei++]=ka,Wi=n.id,Yi=n.overflow,ka=t}var Nn=null,tn=null,Me=!1,Xa=null,Ti=!1,Af=Error(r(519));function qa(t){var n=Error(r(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw zo(yi(n,t)),Af}function xg(t){var n=t.stateNode,a=t.type,o=t.memoizedProps;switch(n[Tn]=t,n[Un]=o,a){case"dialog":be("cancel",n),be("close",n);break;case"iframe":case"object":case"embed":be("load",n);break;case"video":case"audio":for(a=0;a<rl.length;a++)be(rl[a],n);break;case"source":be("error",n);break;case"img":case"image":case"link":be("error",n),be("load",n);break;case"details":be("toggle",n);break;case"input":be("invalid",n),Dm(n,o.value,o.defaultValue,o.checked,o.defaultChecked,o.type,o.name,!0);break;case"select":be("invalid",n);break;case"textarea":be("invalid",n),Um(n,o.value,o.defaultValue,o.children)}a=o.children,typeof a!="string"&&typeof a!="number"&&typeof a!="bigint"||n.textContent===""+a||o.suppressHydrationWarning===!0||H_(n.textContent,a)?(o.popover!=null&&(be("beforetoggle",n),be("toggle",n)),o.onScroll!=null&&be("scroll",n),o.onScrollEnd!=null&&be("scrollend",n),o.onClick!=null&&(n.onclick=qi),n=!0):n=!1,n||qa(t,!0)}function $l(t){for(Nn=t.return;Nn;)switch(Nn.tag){case 5:case 31:case 13:Ti=!1;return;case 27:case 3:Ti=!0;return;default:Nn=Nn.return}}function Ms(t){if(t!==Nn)return!1;if(!Me)return $l(t),Me=!0,!1;var n=t.tag,a;if((a=n!==3&&n!==27)&&((a=n===5)&&(a=t.type,a=!(a!=="form"&&a!=="button")||nd(t.type,t.memoizedProps)),a=!a),a&&tn&&qa(t),$l(t),n===13){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(r(317));tn=rv(t)}else if(n===31){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(r(317));tn=rv(t)}else n===27?(n=tn,or(t.type)?(t=fd,fd=null,tn=t):tn=n):tn=Nn?Ai(t.stateNode.nextSibling):null;return!0}function Lr(){tn=Nn=null,Me=!1}function Rf(){var t=Xa;return t!==null&&(ti===null?ti=t:ti.push.apply(ti,t),Xa=null),t}function zo(t){Xa===null?Xa=[t]:Xa.push(t)}var Cf=Oe(null),Ur=null,va=null;function Wa(t,n,a){re(Cf,n._currentValue),n._currentValue=a}function xa(t){t._currentValue=Cf.current,Ce(Cf)}function tu(t,n,a){for(;t!==null;){var o=t.alternate;if((t.childLanes&n)!==n?(t.childLanes|=n,o!==null&&(o.childLanes|=n)):o!==null&&(o.childLanes&n)!==n&&(o.childLanes|=n),t===a)break;t=t.return}}function Nf(t,n,a,o){var u=t.child;for(u!==null&&(u.return=t);u!==null;){var f=u.dependencies;if(f!==null){var _=u.child;f=f.firstContext;t:for(;f!==null;){var R=f;f=u;for(var B=0;B<n.length;B++)if(R.context===n[B]){f.lanes|=a,R=f.alternate,R!==null&&(R.lanes|=a),tu(f.return,a,t),o||(_=null);break t}f=R.next}}else if(u.tag===18){if(_=u.return,_===null)throw Error(r(341));_.lanes|=a,f=_.alternate,f!==null&&(f.lanes|=a),tu(_,a,t),_=null}else u.tag===13&&u.memoizedState!==null&&u.memoizedState.dehydrated===null?(u.lanes|=a,_=u.alternate,_!==null&&(_.lanes|=a),tu(u.return,a,t),_=u.child,_=_!==null?_.sibling:null):_=u.child;if(_!==null)_.return=u;else for(_=u;_!==null;){if(_===t){_=null;break}if(u=_.sibling,u!==null){u.return=_.return,_=u;break}_=_.return}u=_}}function Or(t,n,a,o){t=null;for(var u=n,f=!1;u!==null;){if(!f){if((u.flags&524288)!==0)f=!0;else if((u.flags&262144)!==0)break}if(u.tag===10){var _=u.alternate;if(_===null)throw Error(r(387));if(_=_.memoizedProps,_!==null){var R=u.type;oi(u.pendingProps.value,_.value)||(t!==null?t.push(R):t=[R])}}else if(u===ie.current){if(_=u.alternate,_===null)throw Error(r(387));_.memoizedState.memoizedState!==u.memoizedState.memoizedState&&(t!==null?t.push(Ys):t=[Ys])}u=u.return}return t!==null&&Nf(n,t,a,o),n.flags|=262144,t!==null}function eu(t){for(t=t.firstContext;t!==null;){if(!oi(t.context._currentValue,t.memoizedValue))return!0;t=t.next}return!1}function Pr(t){Ur=t,va=null,t=t.dependencies,t!==null&&(t.firstContext=null)}function On(t){return Sg(Ur,t)}function nu(t,n){return Ur===null&&Pr(t),Sg(t,n)}function Sg(t,n){var a=n._currentValue;if(n={context:n,memoizedValue:a,next:null},va===null){if(t===null)throw Error(r(308));va=n,t.dependencies={lanes:0,firstContext:n},t.flags|=524288}else va=va.next=n;return a}var mM=typeof AbortController<"u"?AbortController:function(){var t=[],n=this.signal={aborted:!1,addEventListener:function(a,o){t.push(o)}};this.abort=function(){n.aborted=!0,t.forEach(function(a){return a()})}},gM=s.unstable_scheduleCallback,_M=s.unstable_NormalPriority,xn={$$typeof:et,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function wf(){return{controller:new mM,data:new Map,refCount:0}}function Bo(t){t.refCount--,t.refCount===0&&gM(_M,function(){t.controller.abort()})}function yg(t,n){if((t.pendingLanes&4194048)!==0){var a=t.transitionTypes;for(a===null&&(a=t.transitionTypes=[]),t=0;t<n.length;t++){var o=n[t];a.indexOf(o)===-1&&a.push(o)}}}var Fo=null;function vM(t){var n=t.transitionTypes;return t.transitionTypes=null,n}var Ho=null,Df=0,Ir=0,Es=null;function xM(t,n){if(Ho===null){var a=Ho=[];Df=0,Ir=Yh(),Es={status:"pending",value:void 0,then:function(o){a.push(o)}}}return Df++,n.then(Mg,Mg),n}function Mg(){if(--Df===0&&(Fo=null,Ho!==null)){Es!==null&&(Es.status="fulfilled");var t=Ho;Ho=null,Ir=0,Es=null;for(var n=0;n<t.length;n++)(0,t[n])()}}function SM(t,n){var a=[],o={status:"pending",value:null,reason:null,then:function(u){a.push(u)}};return t.then(function(){o.status="fulfilled",o.value=n;for(var u=0;u<a.length;u++)(0,a[u])(n)},function(u){for(o.status="rejected",o.reason=u,u=0;u<a.length;u++)(0,a[u])(void 0)}),o}var Eg=Mt.S;Mt.S=function(t,n){if(m_=dt(),typeof n=="object"&&n!==null&&typeof n.then=="function"&&xM(t,n),Fo!==null)for(var a=Gs;a!==null;)yg(a,Fo),a=a.next;if(a=t.types,a!==null){for(var o=Gs;o!==null;)yg(o,a),o=o.next;if(Ir!==0){o=Fo,o===null&&(o=Fo=[]);for(var u=0;u<a.length;u++){var f=a[u];o.indexOf(f)===-1&&o.push(f)}}}Eg!==null&&Eg(t,n)};var zr=Oe(null);function Lf(){var t=zr.current;return t!==null?t:Qe.pooledCache}function iu(t,n){n===null?re(zr,zr.current):re(zr,n.pool)}function Tg(){var t=Lf();return t===null?null:{parent:xn._currentValue,pool:t}}var Ts=Error(r(460)),Uf=Error(r(474)),au=Error(r(542)),ru={then:function(){}};function bg(t){return t=t.status,t==="fulfilled"||t==="rejected"}function Ag(t,n,a){switch(a=t[a],a===void 0?t.push(n):a!==n&&(n.then(qi,qi),n=a),n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Cg(t),t===void 0&&!("reason"in n)?Error(r(600)):t;default:if(typeof n.status=="string")n.then(qi,qi);else{if(t=Qe,t!==null&&100<t.shellSuspendCounter)throw Error(r(482));t=n,t.status="pending",t.then(function(o){if(n.status==="pending"){var u=n;u.status="fulfilled",u.value=o}},function(o){if(n.status==="pending"){var u=n;u.status="rejected",u.reason=o}})}switch(n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Cg(t),t}throw Fr=n,Ts}}function Br(t){try{var n=t._init;return n(t._payload)}catch(a){throw a!==null&&typeof a=="object"&&typeof a.then=="function"?(Fr=a,Ts):a}}var Fr=null;function Rg(){if(Fr===null)throw Error(r(459));var t=Fr;return Fr=null,t}function Cg(t){if(t===Ts||t===au)throw Error(r(483))}var bs=null,Go=0;function su(t){var n=Go;return Go+=1,bs===null&&(bs=[]),Ag(bs,t,n)}function Ya(t,n){n=n.props.ref,t.ref=n!==void 0?n:null}function ou(t,n){throw n.$$typeof===D?Error(r(525)):(t=Object.prototype.toString.call(n),Error(r(31,t==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":t)))}function Ng(t){function n(K,k){if(t){var tt=K.deletions;tt===null?(K.deletions=[k],K.flags|=16):tt.push(k)}}function a(K,k){if(!t)return null;for(;k!==null;)n(K,k),k=k.sibling;return null}function o(K){for(var k=new Map;K!==null;)K.key===null?k.set(K.index,K):k.set(K.key,K),K=K.sibling;return k}function u(K,k){return K=ga(K,k),K.index=0,K.sibling=null,K}function f(K,k,tt){return K.index=tt,t?(tt=K.alternate,tt!==null?(tt=tt.index,tt<k?(K.flags|=2,k):tt):(K.flags|=134217730,k)):(K.flags|=1048576,k)}function _(K){return t&&K.alternate===null&&(K.flags|=134217730),K}function R(K,k,tt,_t){return k===null||k.tag!==6?(k=Ef(tt,K.mode,_t),k.return=K,k):(k=u(k,tt),k.return=K,k)}function B(K,k,tt,_t){var jt=tt.type;return jt===X?(K=ot(K,k,tt.props.children,_t,tt.key),Ya(K,tt),K):k!==null&&(k.elementType===jt||typeof jt=="object"&&jt!==null&&jt.$$typeof===ht&&Br(jt)===k.type)?(k=u(k,tt.props),Ya(k,tt),k.return=K,k):(k=Zl(tt.type,tt.key,tt.props,null,K.mode,_t),Ya(k,tt),k.return=K,k)}function Z(K,k,tt,_t){return k===null||k.tag!==4||k.stateNode.containerInfo!==tt.containerInfo||k.stateNode.implementation!==tt.implementation?(k=Tf(tt,K.mode,_t),k.return=K,k):(k=u(k,tt.children||[]),k.return=K,k)}function ot(K,k,tt,_t,jt){return k===null||k.tag!==7?(k=Dr(tt,K.mode,_t,jt),k.return=K,k):(k=u(k,tt),k.return=K,k)}function vt(K,k,tt){if(typeof k=="string"&&k!==""||typeof k=="number"||typeof k=="bigint")return k=Ef(""+k,K.mode,tt),k.return=K,k;if(typeof k=="object"&&k!==null){switch(k.$$typeof){case J:return tt=Zl(k.type,k.key,k.props,null,K.mode,tt),Ya(tt,k),tt.return=K,tt;case F:return k=Tf(k,K.mode,tt),k.return=K,k;case ht:return k=Br(k),vt(K,k,tt)}if($t(k)||Et(k))return k=Dr(k,K.mode,tt,null),k.return=K,k;if(typeof k.then=="function")return vt(K,su(k),tt);if(k.$$typeof===et)return vt(K,nu(K,k),tt);ou(K,k)}return null}function j(K,k,tt,_t){var jt=k!==null?k.key:null;if(typeof tt=="string"&&tt!==""||typeof tt=="number"||typeof tt=="bigint")return jt!==null?null:R(K,k,""+tt,_t);if(typeof tt=="object"&&tt!==null){switch(tt.$$typeof){case J:return tt.key===jt?B(K,k,tt,_t):null;case F:return tt.key===jt?Z(K,k,tt,_t):null;case ht:return tt=Br(tt),j(K,k,tt,_t)}if($t(tt)||Et(tt))return jt!==null?null:ot(K,k,tt,_t,null);if(typeof tt.then=="function")return j(K,k,su(tt),_t);if(tt.$$typeof===et)return j(K,k,nu(K,tt),_t);ou(K,tt)}return null}function st(K,k,tt,_t,jt){if(typeof _t=="string"&&_t!==""||typeof _t=="number"||typeof _t=="bigint")return K=K.get(tt)||null,R(k,K,""+_t,jt);if(typeof _t=="object"&&_t!==null){switch(_t.$$typeof){case J:return K=K.get(_t.key===null?tt:_t.key)||null,B(k,K,_t,jt);case F:return K=K.get(_t.key===null?tt:_t.key)||null,Z(k,K,_t,jt);case ht:return _t=Br(_t),st(K,k,tt,_t,jt)}if($t(_t)||Et(_t))return K=K.get(tt)||null,ot(k,K,_t,jt,null);if(typeof _t.then=="function")return st(K,k,tt,su(_t),jt);if(_t.$$typeof===et)return st(K,k,tt,nu(k,_t),jt);ou(k,_t)}return null}function Ht(K,k,tt,_t){for(var jt=null,Re=null,te=k,oe=k=0,Mn=null;te!==null&&oe<tt.length;oe++){te.index>oe?(Mn=te,te=null):Mn=te.sibling;var Ue=j(K,te,tt[oe],_t);if(Ue===null){te===null&&(te=Mn);break}t&&te&&Ue.alternate===null&&n(K,te),k=f(Ue,k,oe),Re===null?jt=Ue:Re.sibling=Ue,Re=Ue,te=Mn}if(oe===tt.length)return a(K,te),Me&&_a(K,oe),jt;if(te===null){for(;oe<tt.length;oe++)te=vt(K,tt[oe],_t),te!==null&&(k=f(te,k,oe),Re===null?jt=te:Re.sibling=te,Re=te);return Me&&_a(K,oe),jt}for(te=o(te);oe<tt.length;oe++)Mn=st(te,K,oe,tt[oe],_t),Mn!==null&&(t&&(Ue=Mn.alternate,Ue!==null&&te.delete(Ue.key===null?oe:Ue.key)),k=f(Mn,k,oe),Re===null?jt=Mn:Re.sibling=Mn,Re=Mn);return t&&te.forEach(function(hr){return n(K,hr)}),Me&&_a(K,oe),jt}function Qt(K,k,tt,_t){if(tt==null)throw Error(r(151));for(var jt=null,Re=null,te=k,oe=k=0,Mn=null,Ue=tt.next();te!==null&&!Ue.done;oe++,Ue=tt.next()){te.index>oe?(Mn=te,te=null):Mn=te.sibling;var hr=j(K,te,Ue.value,_t);if(hr===null){te===null&&(te=Mn);break}t&&te&&hr.alternate===null&&n(K,te),k=f(hr,k,oe),Re===null?jt=hr:Re.sibling=hr,Re=hr,te=Mn}if(Ue.done)return a(K,te),Me&&_a(K,oe),jt;if(te===null){for(;!Ue.done;oe++,Ue=tt.next())Ue=vt(K,Ue.value,_t),Ue!==null&&(k=f(Ue,k,oe),Re===null?jt=Ue:Re.sibling=Ue,Re=Ue);return Me&&_a(K,oe),jt}for(te=o(te);!Ue.done;oe++,Ue=tt.next())Ue=st(te,K,oe,Ue.value,_t),Ue!==null&&(t&&(Mn=Ue.alternate,Mn!==null&&te.delete(Mn.key===null?oe:Mn.key)),k=f(Ue,k,oe),Re===null?jt=Ue:Re.sibling=Ue,Re=Ue);return t&&te.forEach(function(tT){return n(K,tT)}),Me&&_a(K,oe),jt}function ve(K,k,tt,_t){if(typeof tt=="object"&&tt!==null&&tt.type===X&&tt.key===null&&tt.props.ref===void 0&&(tt=tt.props.children),typeof tt=="object"&&tt!==null){switch(tt.$$typeof){case J:t:{for(var jt=tt.key;k!==null;){if(k.key===jt){if(jt=tt.type,jt===X){if(k.tag===7){a(K,k.sibling),_t=u(k,tt.props.children),Ya(_t,tt),_t.return=K,K=_t;break t}}else if(k.elementType===jt||typeof jt=="object"&&jt!==null&&jt.$$typeof===ht&&Br(jt)===k.type){a(K,k.sibling),_t=u(k,tt.props),Ya(_t,tt),_t.return=K,K=_t;break t}a(K,k);break}else n(K,k);k=k.sibling}tt.type===X?(_t=Dr(tt.props.children,K.mode,_t,tt.key),Ya(_t,tt),_t.return=K,K=_t):(_t=Zl(tt.type,tt.key,tt.props,null,K.mode,_t),Ya(_t,tt),_t.return=K,K=_t)}return _(K);case F:t:{for(jt=tt.key;k!==null;){if(k.key===jt)if(k.tag===4&&k.stateNode.containerInfo===tt.containerInfo&&k.stateNode.implementation===tt.implementation){a(K,k.sibling),_t=u(k,tt.children||[]),_t.return=K,K=_t;break t}else{a(K,k);break}else n(K,k);k=k.sibling}_t=Tf(tt,K.mode,_t),_t.return=K,K=_t}return _(K);case ht:return tt=Br(tt),ve(K,k,tt,_t)}if($t(tt))return Ht(K,k,tt,_t);if(Et(tt)){if(jt=Et(tt),typeof jt!="function")throw Error(r(150));return tt=jt.call(tt),Qt(K,k,tt,_t)}if(typeof tt.then=="function")return ve(K,k,su(tt),_t);if(tt.$$typeof===et)return ve(K,k,nu(K,tt),_t);ou(K,tt)}return typeof tt=="string"&&tt!==""||typeof tt=="number"||typeof tt=="bigint"?(tt=""+tt,k!==null&&k.tag===6?(a(K,k.sibling),_t=u(k,tt),_t.return=K,K=_t):(a(K,k),_t=Ef(tt,K.mode,_t),_t.return=K,K=_t),_(K)):a(K,k)}return function(K,k,tt,_t){try{Go=0;var jt=ve(K,k,tt,_t);return bs=null,jt}catch(te){if(te===Ts||te===au)throw te;var Re=Qn(29,te,null,K.mode);return Re.lanes=_t,Re.return=K,Re}}}var Hr=Ng(!0),wg=Ng(!1),ja=!1;function Of(t){t.updateQueue={baseState:t.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function Pf(t,n){t=t.updateQueue,n.updateQueue===t&&(n.updateQueue={baseState:t.baseState,firstBaseUpdate:t.firstBaseUpdate,lastBaseUpdate:t.lastBaseUpdate,shared:t.shared,callbacks:null})}function Ka(t){return{lane:t,tag:0,payload:null,callback:null,next:null}}function Za(t,n,a){var o=t.updateQueue;if(o===null)return null;if(o=o.shared,(Be&2)!==0){var u=o.pending;return u===null?n.next=n:(n.next=u.next,u.next=n),o.pending=n,n=Kl(t),dg(t,null,a),n}return jl(t,o,n,a),Kl(t)}function Vo(t,n,a){if(n=n.updateQueue,n!==null&&(n=n.shared,(a&4194048)!==0)){var o=n.lanes;o&=t.pendingLanes,a|=o,n.lanes=a,To(t,a)}}function If(t,n){var a=t.updateQueue,o=t.alternate;if(o!==null&&(o=o.updateQueue,a===o)){var u=null,f=null;if(a=a.firstBaseUpdate,a!==null){do{var _={lane:a.lane,tag:a.tag,payload:a.payload,callback:null,next:null};f===null?u=f=_:f=f.next=_,a=a.next}while(a!==null);f===null?u=f=n:f=f.next=n}else u=f=n;a={baseState:o.baseState,firstBaseUpdate:u,lastBaseUpdate:f,shared:o.shared,callbacks:o.callbacks},t.updateQueue=a;return}t=a.lastBaseUpdate,t===null?a.firstBaseUpdate=n:t.next=n,a.lastBaseUpdate=n}var zf=!1;function ko(){if(zf){var t=Es;if(t!==null)throw t}}function Xo(t,n,a,o){zf=!1;var u=t.updateQueue;ja=!1;var f=u.firstBaseUpdate,_=u.lastBaseUpdate,R=u.shared.pending;if(R!==null){u.shared.pending=null;var B=R,Z=B.next;B.next=null,_===null?f=Z:_.next=Z,_=B;var ot=t.alternate;ot!==null&&(ot=ot.updateQueue,R=ot.lastBaseUpdate,R!==_&&(R===null?ot.firstBaseUpdate=Z:R.next=Z,ot.lastBaseUpdate=B))}if(f!==null){var vt=u.baseState;_=0,ot=Z=B=null,R=f;do{var j=R.lane&-536870913,st=j!==R.lane;if(st?(Ae&j)===j:(o&j)===j){j!==0&&j===Ir&&(zf=!0),ot!==null&&(ot=ot.next={lane:0,tag:R.tag,payload:R.payload,callback:null,next:null});t:{var Ht=t,Qt=R;j=n;var ve=a;switch(Qt.tag){case 1:if(Ht=Qt.payload,typeof Ht=="function"){vt=Ht.call(ve,vt,j);break t}vt=Ht;break t;case 3:Ht.flags=Ht.flags&-65537|128;case 0:if(Ht=Qt.payload,j=typeof Ht=="function"?Ht.call(ve,vt,j):Ht,j==null)break t;vt=E({},vt,j);break t;case 2:ja=!0}}j=R.callback,j!==null&&(t.flags|=64,st&&(t.flags|=8192),st=u.callbacks,st===null?u.callbacks=[j]:st.push(j))}else st={lane:j,tag:R.tag,payload:R.payload,callback:R.callback,next:null},ot===null?(Z=ot=st,B=vt):ot=ot.next=st,_|=j;if(R=R.next,R===null){if(R=u.shared.pending,R===null)break;st=R,R=st.next,st.next=null,u.lastBaseUpdate=st,u.shared.pending=null}}while(!0);ot===null&&(B=vt),u.baseState=B,u.firstBaseUpdate=Z,u.lastBaseUpdate=ot,f===null&&(u.shared.lanes=0),ir|=_,t.lanes=_,t.memoizedState=vt}}function Dg(t,n){if(typeof t!="function")throw Error(r(191,t));t.call(n)}function Lg(t,n){var a=t.callbacks;if(a!==null)for(t.callbacks=null,t=0;t<a.length;t++)Dg(a[t],n)}var Qa=Oe(null),lu=Oe(0);function Ug(t,n){t=Ta,re(lu,t),re(Qa,n),Ta=t|n.baseLanes}function Bf(){re(lu,Ta),re(Qa,Qa.current)}function Ff(){Ta=lu.current,Ce(Qa),Ce(lu)}var Pn=Oe(null),Gn=null;function Ja(t){var n=t.alternate;re(In,In.current&1),re(Pn,t),Gn===null&&(n===null||Qa.current!==null||n.memoizedState!==null)&&(Gn=t)}function Hf(t){re(In,In.current),re(Pn,t),Gn===null&&(Gn=t)}function Og(t){t.tag===22?(re(In,In.current),re(Pn,t),Gn===null&&(Gn=t)):$a()}function $a(){re(In,In.current),re(Pn,Pn.current)}function li(t){Ce(Pn),Gn===t&&(Gn=null),Ce(In)}var In=Oe(0);function qo(t,n){re(Pn,Pn.current),re(In,n)}function Gf(t){Ce(In),Ce(Pn),Gn===t&&(Gn=null)}function uu(t){for(var n=t;n!==null;){if(n.tag===13){var a=n.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||ud(a)||cd(a)))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!=="independent"){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}var Sa=0,_e=null,Ze=null,Sn=null,cu=!1,As=!1,Gr=!1,fu=0,Wo=0,Rs=null,yM=0;function mn(){throw Error(r(321))}function Vf(t,n){if(n===null)return!1;for(var a=0;a<n.length&&a<t.length;a++)if(!oi(t[a],n[a]))return!1;return!0}function kf(t,n,a,o,u,f){return Sa=f,_e=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,Mt.H=t===null||t.memoizedState===null?_0:v0,Gr=!1,f=a(o,u),Gr=!1,As&&(f=Ig(n,a,o,u)),Pg(t),f}function Pg(t){Mt.H=vu;var n=Ze!==null&&Ze.next!==null;if(Sa=0,Sn=Ze=_e=null,cu=!1,Wo=0,Rs=null,n)throw Error(r(300));t===null||yn||(t=t.dependencies,t!==null&&eu(t)&&(yn=!0))}function Ig(t,n,a,o){_e=t;var u=0;do{if(As&&(Rs=null),Wo=0,As=!1,25<=u)throw Error(r(301));if(u+=1,Sn=Ze=null,t.updateQueue!=null){var f=t.updateQueue;f.lastEffect=null,f.events=null,f.stores=null,f.memoCache!=null&&(f.memoCache.index=0)}Mt.H=NM,f=n(a,o)}while(As);return f}function MM(){var t=Mt.H,n=t.useState()[0];return n=typeof n.then=="function"?Yo(n):n,t=t.useState()[0],(Ze!==null?Ze.memoizedState:null)!==t&&(_e.flags|=1024),n}function Xf(){var t=fu!==0;return fu=0,t}function qf(t,n,a){n.updateQueue=t.updateQueue,n.flags&=-2053,t.lanes&=~a}function Wf(t){if(cu){for(t=t.memoizedState;t!==null;){var n=t.queue;n!==null&&(n.pending=null),t=t.next}cu=!1}Sa=0,Sn=Ze=_e=null,As=!1,Wo=fu=0,Rs=null}function qn(){var t={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Sn===null?_e.memoizedState=Sn=t:Sn=Sn.next=t,Sn}function _n(){if(Ze===null){var t=_e.alternate;t=t!==null?t.memoizedState:null}else t=Ze.next;var n=Sn===null?_e.memoizedState:Sn.next;if(n!==null)Sn=n,Ze=t;else{if(t===null)throw _e.alternate===null?Error(r(467)):Error(r(310));Ze=t,t={memoizedState:Ze.memoizedState,baseState:Ze.baseState,baseQueue:Ze.baseQueue,queue:Ze.queue,next:null},Sn===null?_e.memoizedState=Sn=t:Sn=Sn.next=t}return Sn}function hu(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Yo(t){var n=Wo;return Wo+=1,Rs===null&&(Rs=[]),t=Ag(Rs,t,n),n=_e,(Sn===null?n.memoizedState:Sn.next)===null&&(n=n.alternate,Mt.H=n===null||n.memoizedState===null?_0:v0),t}function du(t){if(t!==null&&typeof t=="object"){if(typeof t.then=="function")return Yo(t);if(t.$$typeof===Q)return;if(t.$$typeof===et)return On(t)}throw Error(r(438,String(t)))}function Yf(t){var n=null,a=_e.updateQueue;if(a!==null&&(n=a.memoCache),n==null){var o=_e.alternate;o!==null&&(o=o.updateQueue,o!==null&&(o=o.memoCache,o!=null&&(n={data:o.data.map(function(u){return u.slice()}),index:0})))}if(n==null&&(n={data:[],index:0}),a===null&&(a=hu(),_e.updateQueue=a),a.memoCache=n,a=n.data[n.index],a===void 0)for(a=n.data[n.index]=Array(t),o=0;o<t;o++)a[o]=ee;return n.index++,a}function ya(t,n){return typeof n=="function"?n(t):n}function pu(t){var n=_n();return jf(n,Ze,t)}function jf(t,n,a){var o=t.queue;if(o===null)throw Error(r(311));o.lastRenderedReducer=a;var u=t.baseQueue,f=o.pending;if(f!==null){if(u!==null){var _=u.next;u.next=f.next,f.next=_}n.baseQueue=u=f,o.pending=null}if(f=t.baseState,u===null)t.memoizedState=f;else{n=u.next;var R=_=null,B=null,Z=n,ot=!1;do{var vt=Z.lane&-536870913;if(vt!==Z.lane?(Ae&vt)===vt:(Sa&vt)===vt){var j=Z.revertLane;if(j===0)B!==null&&(B=B.next={lane:0,revertLane:0,gesture:null,action:Z.action,hasEagerState:Z.hasEagerState,eagerState:Z.eagerState,next:null}),vt===Ir&&(ot=!0);else if((Sa&j)===j){Z=Z.next,j===Ir&&(ot=!0);continue}else vt={lane:0,revertLane:Z.revertLane,gesture:null,action:Z.action,hasEagerState:Z.hasEagerState,eagerState:Z.eagerState,next:null},B===null?(R=B=vt,_=f):B=B.next=vt,_e.lanes|=j,ir|=j;vt=Z.action,Gr&&a(f,vt),f=Z.hasEagerState?Z.eagerState:a(f,vt)}else j={lane:vt,revertLane:Z.revertLane,gesture:Z.gesture,action:Z.action,hasEagerState:Z.hasEagerState,eagerState:Z.eagerState,next:null},B===null?(R=B=j,_=f):B=B.next=j,_e.lanes|=vt,ir|=vt;Z=Z.next}while(Z!==null&&Z!==n);if(B===null?_=f:B.next=R,!oi(f,t.memoizedState)&&(yn=!0,ot&&(a=Es,a!==null)))throw a;t.memoizedState=f,t.baseState=_,t.baseQueue=B,o.lastRenderedState=f}return u===null&&(o.lanes=0),[t.memoizedState,o.dispatch]}function Kf(t){var n=_n(),a=n.queue;if(a===null)throw Error(r(311));a.lastRenderedReducer=t;var o=a.dispatch,u=a.pending,f=n.memoizedState;if(u!==null){a.pending=null;var _=u=u.next;do f=t(f,_.action),_=_.next;while(_!==u);oi(f,n.memoizedState)||(yn=!0),n.memoizedState=f,n.baseQueue===null&&(n.baseState=f),a.lastRenderedState=f}return[f,o]}function zg(t,n,a){var o=_e,u=_n(),f=Me;if(f){if(a===void 0)throw Error(r(407));a=a()}else a=n();var _=!oi((Ze||u).memoizedState,a);if(_&&(u.memoizedState=a,yn=!0),u=u.queue,Jf(Hg.bind(null,o,u,t),[t]),t=u.getSnapshot!==n||_||Sn!==null&&(Sn.memoizedState.tag&1)!==0,Cs(t?9:8,{destroy:void 0},Fg.bind(null,o,u,a,n),null),t){if(o.flags|=2048,Qe===null)throw Error(r(349));f||(Sa&127)!==0||Bg(o,n,a)}return a}function Bg(t,n,a){t.flags|=16384,t={getSnapshot:n,value:a},n=_e.updateQueue,n===null?(n=hu(),_e.updateQueue=n,n.stores=[t]):(a=n.stores,a===null?n.stores=[t]:a.push(t))}function Fg(t,n,a,o){n.value=a,n.getSnapshot=o,Gg(n)&&Vg(t)}function Hg(t,n,a){return a(function(){Gg(n)&&Vg(t)})}function Gg(t){var n=t.getSnapshot;t=t.value;try{var a=n();return!oi(t,a)}catch{return!0}}function Vg(t){var n=wr(t,2);n!==null&&ei(n,t,2)}function Zf(t){var n=qn();if(typeof t=="function"){var a=t;if(t=a(),Gr){At(!0);try{a()}finally{At(!1)}}}return n.memoizedState=n.baseState=t,n.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:ya,lastRenderedState:t},n}function kg(t,n,a,o){return t.baseState=a,jf(t,Ze,typeof o=="function"?o:ya)}function EM(t,n,a,o,u){if(_u(t))throw Error(r(485));if(t=n.action,t!==null){var f={payload:u,action:t,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(_){f.listeners.push(_)}};Mt.T!==null?a(!0):f.isTransition=!1,o(f),a=n.pending,a===null?(f.next=n.pending=f,Xg(n,f)):(f.next=a.next,n.pending=a.next=f)}}function Xg(t,n){var a=n.action,o=n.payload,u=t.state;if(n.isTransition){var f=Mt.T,_={};_.types=f!==null?f.types:null,Mt.T=_;try{var R=a(u,o),B=Mt.S;B!==null&&B(_,R),qg(t,n,R)}catch(Z){Qf(t,n,Z)}finally{f!==null&&_.types!==null&&(f.types=_.types),Mt.T=f}}else try{f=a(u,o),qg(t,n,f)}catch(Z){Qf(t,n,Z)}}function qg(t,n,a){a!==null&&typeof a=="object"&&typeof a.then=="function"?a.then(function(o){Wg(t,n,o)},function(o){return Qf(t,n,o)}):Wg(t,n,a)}function Wg(t,n,a){n.status="fulfilled",n.value=a,Yg(n),t.state=a,n=t.pending,n!==null&&(a=n.next,a===n?t.pending=null:(a=a.next,n.next=a,Xg(t,a)))}function Qf(t,n,a){var o=t.pending;if(t.pending=null,o!==null){o=o.next;do n.status="rejected",n.reason=a,Yg(n),n=n.next;while(n!==o)}t.action=null}function Yg(t){t=t.listeners;for(var n=0;n<t.length;n++)(0,t[n])()}function jg(t,n){return n}function Kg(t,n){if(Me){var a=Qe.formState;if(a!==null){t:{var o=_e;if(Me){if(tn){e:{for(var u=tn,f=Ti;u.nodeType!==8;){if(!f){u=null;break e}if(u=Ai(u.nextSibling),u===null){u=null;break e}}f=u.data,u=f==="F!"||f==="F"?u:null}if(u){tn=Ai(u.nextSibling),o=u.data==="F!";break t}}qa(o)}o=!1}o&&(n=a[0])}}return a=qn(),a.memoizedState=a.baseState=n,o={pending:null,lanes:0,dispatch:null,lastRenderedReducer:jg,lastRenderedState:n},a.queue=o,a=p0.bind(null,_e,o),o.dispatch=a,o=Zf(!1),f=ih.bind(null,_e,!1,o.queue),o=qn(),u={state:n,dispatch:null,action:t,pending:null},o.queue=u,a=EM.bind(null,_e,u,f,a),u.dispatch=a,o.memoizedState=t,[n,a,!1]}function Zg(t){var n=_n();return Qg(n,Ze,t)}function Qg(t,n,a){if(n=jf(t,n,jg)[0],t=pu(ya)[0],typeof n=="object"&&n!==null&&typeof n.then=="function")try{var o=Yo(n)}catch(_){throw _===Ts?au:_}else o=n;n=_n();var u=n.queue,f=u.dispatch;return a!==n.memoizedState&&(_e.flags|=2048,Cs(9,{destroy:void 0},TM.bind(null,u,a),null)),[o,f,t]}function TM(t,n){t.action=n}function Jg(t){var n=_n(),a=Ze;if(a!==null)return Qg(n,a,t);_n(),n=n.memoizedState,a=_n();var o=a.queue.dispatch;return a.memoizedState=t,[n,o,!1]}function Cs(t,n,a,o){return t={tag:t,create:a,deps:o,inst:n,next:null},n=_e.updateQueue,n===null&&(n=hu(),_e.updateQueue=n),a=n.lastEffect,a===null?n.lastEffect=t.next=t:(o=a.next,a.next=t,t.next=o,n.lastEffect=t),t}function $g(){return _n().memoizedState}function mu(t,n,a,o){var u=qn();_e.flags|=t,u.memoizedState=Cs(1|n,{destroy:void 0},a,o===void 0?null:o)}function gu(t,n,a,o){var u=_n();o=o===void 0?null:o;var f=u.memoizedState.inst;Ze!==null&&o!==null&&Vf(o,Ze.memoizedState.deps)?u.memoizedState=Cs(n,f,a,o):(_e.flags|=t,u.memoizedState=Cs(1|n,f,a,o))}function t0(t,n){mu(8390656,8,t,n)}function Jf(t,n){gu(2048,8,t,n)}function bM(t){_e.flags|=4;var n=_e.updateQueue;if(n===null)n=hu(),_e.updateQueue=n,n.events=[t];else{var a=n.events;a===null?n.events=[t]:a.push(t)}}function e0(t){var n=_n().memoizedState;return bM({ref:n,nextImpl:t}),function(){if((Be&2)!==0)throw Error(r(440));return n.impl.apply(void 0,arguments)}}function n0(t,n){return gu(4,2,t,n)}function i0(t,n){return gu(4,4,t,n)}function a0(t,n){if(typeof n=="function"){t=t();var a=n(t);return function(){typeof a=="function"?a():n(null)}}if(n!=null)return t=t(),n.current=t,function(){n.current=null}}function r0(t,n,a){a=a!=null?a.concat([t]):null,gu(4,4,a0.bind(null,n,t),a)}function $f(){}function s0(t,n){var a=_n();n=n===void 0?null:n;var o=a.memoizedState;return n!==null&&Vf(n,o[1])?o[0]:(a.memoizedState=[t,n],t)}function o0(t,n){var a=_n();n=n===void 0?null:n;var o=a.memoizedState;if(n!==null&&Vf(n,o[1]))return o[0];if(o=t(),Gr){At(!0);try{t()}finally{At(!1)}}return a.memoizedState=[o,n],o}function th(t,n,a){return a===void 0||(Sa&1073741824)!==0&&(Ae&261930)===0?t.memoizedState=n:(t.memoizedState=a,t=__(),_e.lanes|=t,ir|=t,a)}function l0(t,n,a,o){return oi(a,n)?a:Qa.current!==null?(t=th(t,a,o),oi(t,n)||(yn=!0),t):(Sa&106)===0||(Sa&1073741824)!==0&&(Ae&261930)===0?(yn=!0,t.memoizedState=a):(t=__(),_e.lanes|=t,ir|=t,n)}function u0(t,n,a,o,u){var f=Nt.p;Nt.p=f!==0&&8>f?f:8;var _=Mt.T,R={};R.types=_!==null?_.types:null,Mt.T=R,ih(t,!1,n,a);try{var B=u(),Z=Mt.S;if(Z!==null&&Z(R,B),B!==null&&typeof B=="object"&&typeof B.then=="function"){var ot=SM(B,o);jo(t,n,ot,hi(t))}else jo(t,n,o,hi(t))}catch(vt){jo(t,n,{then:function(){},status:"rejected",reason:vt},hi())}finally{Nt.p=f,_!==null&&R.types!==null&&(_.types=R.types),Mt.T=_}}function AM(){}function eh(t,n,a,o){if(t.tag!==5)throw Error(r(476));var u=c0(t).queue;u0(t,u,n,xe,a===null?AM:function(){return f0(t),a(o)})}function c0(t){var n=t.memoizedState;if(n!==null)return n;n={memoizedState:xe,baseState:xe,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:ya,lastRenderedState:xe},next:null};var a={};return n.next={memoizedState:a,baseState:a,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:ya,lastRenderedState:a},next:null},t.memoizedState=n,t=t.alternate,t!==null&&(t.memoizedState=n),n}function f0(t){var n=c0(t);n.next===null&&(n=t.alternate.memoizedState),jo(t,n.next.queue,{},hi())}function nh(){return On(Ys)}function h0(){return _n().memoizedState}function d0(){return _n().memoizedState}function RM(t){for(var n=t.return;n!==null;){switch(n.tag){case 24:case 3:var a=hi();t=Ka(a);var o=Za(n,t,a);o!==null&&(ei(o,n,a),Vo(o,n,a)),n={cache:wf()},t.payload=n;return}n=n.return}}function CM(t,n,a){var o=hi();a={lane:o,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},_u(t)?m0(n,a):(a=yf(t,n,a,o),a!==null&&(ei(a,t,o),g0(a,n,o)))}function p0(t,n,a){var o=hi();jo(t,n,a,o)}function jo(t,n,a,o){var u={lane:o,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};if(_u(t))m0(n,u);else{var f=t.alternate;if(t.lanes===0&&(f===null||f.lanes===0)&&(f=n.lastRenderedReducer,f!==null))try{var _=n.lastRenderedState,R=f(_,a);if(u.hasEagerState=!0,u.eagerState=R,oi(R,_))return jl(t,n,u,0),Qe===null&&Yl(),!1}catch{}if(a=yf(t,n,u,o),a!==null)return ei(a,t,o),g0(a,n,o),!0}return!1}function ih(t,n,a,o){if(o={lane:2,revertLane:Yh(),gesture:null,action:o,hasEagerState:!1,eagerState:null,next:null},_u(t)){if(n)throw Error(r(479))}else n=yf(t,a,o,2),n!==null&&ei(n,t,2)}function _u(t){var n=t.alternate;return t===_e||n!==null&&n===_e}function m0(t,n){As=cu=!0;var a=t.pending;a===null?n.next=n:(n.next=a.next,a.next=n),t.pending=n}function g0(t,n,a){if((a&4194048)!==0){var o=n.lanes;o&=t.pendingLanes,a|=o,n.lanes=a,To(t,a)}}var vu={readContext:On,use:du,useCallback:mn,useContext:mn,useEffect:mn,useImperativeHandle:mn,useLayoutEffect:mn,useInsertionEffect:mn,useMemo:mn,useReducer:mn,useRef:mn,useState:mn,useDebugValue:mn,useDeferredValue:mn,useTransition:mn,useSyncExternalStore:mn,useId:mn,useHostTransitionStatus:mn,useFormState:mn,useActionState:mn,useOptimistic:mn,useMemoCache:mn,useCacheRefresh:mn,useEffectEvent:mn},_0={readContext:On,use:du,useCallback:function(t,n){return qn().memoizedState=[t,n===void 0?null:n],t},useContext:On,useEffect:t0,useImperativeHandle:function(t,n,a){a=a!=null?a.concat([t]):null,mu(4194308,4,a0.bind(null,n,t),a)},useLayoutEffect:function(t,n){return mu(4194308,4,t,n)},useInsertionEffect:function(t,n){mu(4,2,t,n)},useMemo:function(t,n){var a=qn();n=n===void 0?null:n;var o=t();if(Gr){At(!0);try{t()}finally{At(!1)}}return a.memoizedState=[o,n],o},useReducer:function(t,n,a){var o=qn();if(a!==void 0){var u=a(n);if(Gr){At(!0);try{a(n)}finally{At(!1)}}}else u=n;return o.memoizedState=o.baseState=u,t={pending:null,lanes:0,dispatch:null,lastRenderedReducer:t,lastRenderedState:u},o.queue=t,t=t.dispatch=CM.bind(null,_e,t),[o.memoizedState,t]},useRef:function(t){var n=qn();return t={current:t},n.memoizedState=t},useState:function(t){t=Zf(t);var n=t.queue,a=p0.bind(null,_e,n);return n.dispatch=a,[t.memoizedState,a]},useDebugValue:$f,useDeferredValue:function(t,n){var a=qn();return th(a,t,n)},useTransition:function(){var t=Zf(!1);return t=u0.bind(null,_e,t.queue,!0,!1),qn().memoizedState=t,[!1,t]},useSyncExternalStore:function(t,n,a){var o=_e,u=qn();if(Me){if(a===void 0)throw Error(r(407));a=a()}else{if(a=n(),Qe===null)throw Error(r(349));(Ae&127)!==0||Bg(o,n,a)}u.memoizedState=a;var f={value:a,getSnapshot:n};return u.queue=f,t0(Hg.bind(null,o,f,t),[t]),o.flags|=2048,Cs(9,{destroy:void 0},Fg.bind(null,o,f,a,n),null),a},useId:function(){var t=qn(),n=Qe.identifierPrefix;if(Me){var a=Yi,o=Wi;a=(o&~(1<<32-Yt(o)-1)).toString(32)+a,n="_"+n+"R_"+a,a=fu++,0<a&&(n+="H"+a.toString(32)),n+="_"}else a=yM++,n="_"+n+"r_"+a.toString(32)+"_";return t.memoizedState=n},useHostTransitionStatus:nh,useFormState:Kg,useActionState:Kg,useOptimistic:function(t){var n=qn();n.memoizedState=n.baseState=t;var a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return n.queue=a,n=ih.bind(null,_e,!0,a),a.dispatch=n,[t,n]},useMemoCache:Yf,useCacheRefresh:function(){return qn().memoizedState=RM.bind(null,_e)},useEffectEvent:function(t){var n=qn(),a={impl:t};return n.memoizedState=a,function(){if((Be&2)!==0)throw Error(r(440));return a.impl.apply(void 0,arguments)}}},v0={readContext:On,use:du,useCallback:s0,useContext:On,useEffect:Jf,useImperativeHandle:r0,useInsertionEffect:n0,useLayoutEffect:i0,useMemo:o0,useReducer:pu,useRef:$g,useState:function(){return pu(ya)},useDebugValue:$f,useDeferredValue:function(t,n){var a=_n();return l0(a,Ze.memoizedState,t,n)},useTransition:function(){var t=pu(ya)[0],n=_n().memoizedState;return[typeof t=="boolean"?t:Yo(t),n]},useSyncExternalStore:zg,useId:h0,useHostTransitionStatus:nh,useFormState:Zg,useActionState:Zg,useOptimistic:function(t,n){var a=_n();return kg(a,Ze,t,n)},useMemoCache:Yf,useCacheRefresh:d0,useEffectEvent:e0},NM={readContext:On,use:du,useCallback:s0,useContext:On,useEffect:Jf,useImperativeHandle:r0,useInsertionEffect:n0,useLayoutEffect:i0,useMemo:o0,useReducer:Kf,useRef:$g,useState:function(){return Kf(ya)},useDebugValue:$f,useDeferredValue:function(t,n){var a=_n();return Ze===null?th(a,t,n):l0(a,Ze.memoizedState,t,n)},useTransition:function(){var t=Kf(ya)[0],n=_n().memoizedState;return[typeof t=="boolean"?t:Yo(t),n]},useSyncExternalStore:zg,useId:h0,useHostTransitionStatus:nh,useFormState:Jg,useActionState:Jg,useOptimistic:function(t,n){var a=_n();return Ze!==null?kg(a,Ze,t,n):(a.baseState=t,[t,a.queue.dispatch])},useMemoCache:Yf,useCacheRefresh:d0,useEffectEvent:e0};function ah(t,n,a,o){n=t.memoizedState,a=a(o,n),a=a==null?n:E({},n,a),t.memoizedState=a,t.lanes===0&&(t.updateQueue.baseState=a)}var rh={enqueueSetState:function(t,n,a){t=t._reactInternals;var o=hi(),u=Ka(o);u.payload=n,a!=null&&(u.callback=a),n=Za(t,u,o),n!==null&&(ei(n,t,o),Vo(n,t,o))},enqueueReplaceState:function(t,n,a){t=t._reactInternals;var o=hi(),u=Ka(o);u.tag=1,u.payload=n,a!=null&&(u.callback=a),n=Za(t,u,o),n!==null&&(ei(n,t,o),Vo(n,t,o))},enqueueForceUpdate:function(t,n){t=t._reactInternals;var a=hi(),o=Ka(a);o.tag=2,n!=null&&(o.callback=n),n=Za(t,o,a),n!==null&&(ei(n,t,a),Vo(n,t,a))}};function x0(t,n,a,o,u,f,_){return t=t.stateNode,typeof t.shouldComponentUpdate=="function"?t.shouldComponentUpdate(o,f,_):n.prototype&&n.prototype.isPureReactComponent?!Oo(a,o)||!Oo(u,f):!0}function S0(t,n,a,o){t=n.state,typeof n.componentWillReceiveProps=="function"&&n.componentWillReceiveProps(a,o),typeof n.UNSAFE_componentWillReceiveProps=="function"&&n.UNSAFE_componentWillReceiveProps(a,o),n.state!==t&&rh.enqueueReplaceState(n,n.state,null)}function Vr(t,n){var a=n;if("ref"in n){a={};for(var o in n)o!=="ref"&&(a[o]=n[o])}if(t=t.defaultProps){a===n&&(a=E({},a));for(var u in t)a[u]===void 0&&(a[u]=t[u])}return a}function y0(t){Wl(t)}function M0(t){console.error(t)}function E0(t){Wl(t)}function xu(t,n){try{var a=t.onUncaughtError;a(n.value,{componentStack:n.stack})}catch(o){setTimeout(function(){throw o})}}function T0(t,n,a){try{var o=t.onCaughtError;o(a.value,{componentStack:a.stack,errorBoundary:n.tag===1?n.stateNode:null})}catch(u){setTimeout(function(){throw u})}}function sh(t,n,a){return a=Ka(a),a.tag=3,a.payload={element:null},a.callback=function(){xu(t,n)},a}function b0(t){return t=Ka(t),t.tag=3,t}function A0(t,n,a,o){var u=a.type.getDerivedStateFromError;if(typeof u=="function"){var f=o.value;t.payload=function(){return u(f)},t.callback=function(){T0(n,a,o)}}var _=a.stateNode;_!==null&&typeof _.componentDidCatch=="function"&&(t.callback=function(){T0(n,a,o),typeof u!="function"&&(ar===null?ar=new Set([this]):ar.add(this));var R=o.stack;this.componentDidCatch(o.value,{componentStack:R!==null?R:""})})}function wM(t,n,a,o,u){if(a.flags|=32768,o!==null&&typeof o=="object"&&typeof o.then=="function"){if(n=a.alternate,n!==null&&Or(n,a,u,!0),a=Pn.current,a!==null){switch(a.tag){case 31:case 13:case 19:return Gn===null?Hu():a.alternate===null&&gn===0&&(gn=3),a.flags&=-257,a.flags|=65536,a.lanes=u,o===ru?a.flags|=16384:(n=a.updateQueue,n===null?a.updateQueue=new Set([o]):n.add(o),Xh(t,o,u)),!1;case 22:return a.flags|=65536,o===ru?a.flags|=16384:(n=a.updateQueue,n===null?(n={transitions:null,markerInstances:null,retryQueue:new Set([o])},a.updateQueue=n):(a=n.retryQueue,a===null?n.retryQueue=new Set([o]):a.add(o)),Xh(t,o,u)),!1}throw Error(r(435,a.tag))}return Xh(t,o,u),Hu(),!1}if(Me)return n=Pn.current,n!==null?((n.flags&65536)===0&&(n.flags|=256),n.flags|=65536,n.lanes=u,o!==Af&&(t=Error(r(422),{cause:o}),zo(yi(t,a)))):(o!==Af&&(n=Error(r(423),{cause:o}),zo(yi(n,a))),t=t.current.alternate,t.flags|=65536,u&=-u,t.lanes|=u,o=yi(o,a),u=sh(t.stateNode,o,u),If(t,u),gn!==4&&(gn=2)),!1;var f=Error(r(520),{cause:o});if(f=yi(f,a),nl===null?nl=[f]:nl.push(f),gn!==4&&(gn=2),n===null)return!0;o=yi(o,a),a=n;do{switch(a.tag){case 3:return a.flags|=65536,t=u&-u,a.lanes|=t,t=sh(a.stateNode,o,t),If(a,t),!1;case 1:if(n=a.type,f=a.stateNode,(a.flags&128)===0&&(typeof n.getDerivedStateFromError=="function"||f!==null&&typeof f.componentDidCatch=="function"&&(ar===null||!ar.has(f))))return a.flags|=65536,u&=-u,a.lanes|=u,u=b0(u),A0(u,t,a,o),If(a,u),!1;break;case 22:if(a.memoizedState!==null)return a.flags|=65536,!1}a=a.return}while(a!==null);return!1}var oh=Error(r(461)),yn=!1;function bn(t,n,a,o){n.child=t===null?wg(n,null,a,o):Hr(n,t.child,a,o)}function R0(t,n,a,o,u){a=a.render;var f=n.ref;if("ref"in o){var _={};for(var R in o)R!=="ref"&&(_[R]=o[R])}else _=o;return Pr(n),o=kf(t,n,a,_,f,u),R=Xf(),t!==null&&!yn?(qf(t,n,u),Ma(t,n,u)):(Me&&R&&Jl(n),n.flags|=1,bn(t,n,o,u),n.child)}function C0(t,n,a,o,u){if(t===null){var f=a.type;return typeof f=="function"&&!Mf(f)&&f.defaultProps===void 0&&a.compare===null?(n.tag=15,n.type=f,N0(t,n,f,o,u)):(t=Zl(a.type,null,o,n,n.mode,u),t.ref=n.ref,t.return=n,n.child=t)}if(f=t.child,!mh(t,u)){var _=f.memoizedProps;if(a=a.compare,a=a!==null?a:Oo,a(_,o)&&t.ref===n.ref)return Ma(t,n,u)}return n.flags|=1,t=ga(f,o),t.ref=n.ref,t.return=n,n.child=t}function N0(t,n,a,o,u){if(t!==null){var f=t.memoizedProps;if(Oo(f,o)&&t.ref===n.ref)if(yn=!1,n.pendingProps=o=f,mh(t,u))(t.flags&131072)!==0&&(yn=!0);else return n.lanes=t.lanes,Ma(t,n,u)}return lh(t,n,a,o,u)}function w0(t,n,a,o){var u=o.children,f=t!==null?t.memoizedState:null;if(t===null&&n.stateNode===null&&(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),o.mode==="hidden"){if((n.flags&128)!==0){if(f=f!==null?f.baseLanes|a:a,t!==null){for(o=n.child=t.child,u=0;o!==null;)u=u|o.lanes|o.childLanes,o=o.sibling;o=u&~f}else o=0,n.child=null;return D0(t,n,f,a,o)}if((a&536870912)!==0)n.memoizedState={baseLanes:0,cachePool:null},t!==null&&iu(n,f!==null?f.cachePool:null),f!==null?Ug(n,f):Bf(),Og(n);else return o=n.lanes=536870912,D0(t,n,f!==null?f.baseLanes|a:a,a,o)}else f!==null?(iu(n,f.cachePool),Ug(n,f),$a(),n.memoizedState=null):(t!==null&&iu(n,null),Bf(),$a());return bn(t,n,u,a),n.child}function Ko(t,n){return t!==null&&t.tag===22||n.stateNode!==null||(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),n.sibling}function D0(t,n,a,o,u){var f=Lf();return f=f===null?null:{parent:xn._currentValue,pool:f},n.memoizedState={baseLanes:a,cachePool:f},t!==null&&iu(n,null),Bf(),Og(n),t!==null&&Or(t,n,o,!0),n.childLanes=u,null}function Su(t,n){return n=yu({mode:n.mode,children:n.children},t.mode),n.ref=t.ref,t.child=n,n.return=t,n}function L0(t,n,a){return Hr(n,t.child,null,a),t=Su(n,n.pendingProps),t.flags|=2,li(n),n.memoizedState=null,t}function DM(t,n,a){var o=n.pendingProps,u=(n.flags&128)!==0;if(n.flags&=-129,t===null){if(Me){if(o.mode==="hidden")return t=Su(n,o),n.lanes=536870912,t.memoizedState={baseLanes:0,cachePool:null},Ko(null,t);if(Hf(n),(t=tn)?(t=av(t,Ti),t=t!==null&&t.data==="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:ka!==null?{id:Wi,overflow:Yi}:null,retryLane:536870912,hydrationErrors:null},a=mg(t),a.return=n,n.child=a,Nn=n,tn=null)):t=null,t===null)throw qa(n);return n.lanes=536870912,null}return Su(n,o)}var f=t.memoizedState;if(f!==null){var _=f.dehydrated;if(Hf(n),u)if(n.flags&256)n.flags&=-257,n=L0(t,n,a);else if(n.memoizedState!==null)n.child=t.child,n.flags|=128,n=null;else throw Error(r(558));else if(yn||Or(t,n,a,!1),u=(a&t.childLanes)!==0,yn||u){if(Qa.current===null){if(o=Qe,o!==null&&(_=Ha(o,a),_!==0&&_!==f.retryLane))throw f.retryLane=_,wr(t,_),ei(o,t,_),oh;Hu()}n=L0(t,n,a)}else t=f.treeContext,tn=Ai(_.nextSibling),Nn=n,Me=!0,Xa=null,Ti=!1,t!==null&&vg(n,t),n=Su(n,o),n.flags|=134221824;return n}return t=ga(t.child,{mode:o.mode,children:o.children}),t.ref=n.ref,n.child=t,t.return=n,t}function Ns(t,n){var a=n.ref;if(a===null)t!==null&&t.ref!==null&&(n.flags|=4194816);else{if(typeof a!="function"&&typeof a!="object")throw Error(r(284));(t===null||t.ref!==a)&&(n.flags|=4194816)}}function lh(t,n,a,o,u){return Pr(n),a=kf(t,n,a,o,void 0,u),o=Xf(),t!==null&&!yn?(qf(t,n,u),Ma(t,n,u)):(Me&&o&&Jl(n),n.flags|=1,bn(t,n,a,u),n.child)}function U0(t,n,a,o,u,f){return Pr(n),n.updateQueue=null,a=Ig(n,o,a,u),Pg(t),o=Xf(),t!==null&&!yn?(qf(t,n,f),Ma(t,n,f)):(Me&&o&&Jl(n),n.flags|=1,bn(t,n,a,f),n.child)}function O0(t,n,a,o,u){if(Pr(n),n.stateNode===null){var f=xs,_=a.contextType;typeof _=="object"&&_!==null&&(f=On(_)),f=new a(o,f),n.memoizedState=f.state!==null&&f.state!==void 0?f.state:null,f.updater=rh,n.stateNode=f,f._reactInternals=n,f=n.stateNode,f.props=o,f.state=n.memoizedState,f.refs={},Of(n),_=a.contextType,f.context=typeof _=="object"&&_!==null?On(_):xs,f.state=n.memoizedState,_=a.getDerivedStateFromProps,typeof _=="function"&&(ah(n,a,_,o),f.state=n.memoizedState),typeof a.getDerivedStateFromProps=="function"||typeof f.getSnapshotBeforeUpdate=="function"||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(_=f.state,typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount(),_!==f.state&&rh.enqueueReplaceState(f,f.state,null),Xo(n,o,f,u),ko(),f.state=n.memoizedState),typeof f.componentDidMount=="function"&&(n.flags|=4194308),o=!0}else if(t===null){f=n.stateNode;var R=n.memoizedProps,B=Vr(a,R);f.props=B;var Z=f.context,ot=a.contextType;_=xs,typeof ot=="object"&&ot!==null&&(_=On(ot));var vt=a.getDerivedStateFromProps;ot=typeof vt=="function"||typeof f.getSnapshotBeforeUpdate=="function",R=n.pendingProps!==R,ot||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(R||Z!==_)&&S0(n,f,o,_),ja=!1;var j=n.memoizedState;f.state=j,Xo(n,o,f,u),ko(),Z=n.memoizedState,R||j!==Z||ja?(typeof vt=="function"&&(ah(n,a,vt,o),Z=n.memoizedState),(B=ja||x0(n,a,B,o,j,Z,_))?(ot||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount()),typeof f.componentDidMount=="function"&&(n.flags|=4194308)):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),n.memoizedProps=o,n.memoizedState=Z),f.props=o,f.state=Z,f.context=_,o=B):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),o=!1)}else{f=n.stateNode,Pf(t,n),_=n.memoizedProps,ot=Vr(a,_),f.props=ot,vt=n.pendingProps,j=f.context,Z=a.contextType,B=xs,typeof Z=="object"&&Z!==null&&(B=On(Z)),R=a.getDerivedStateFromProps,(Z=typeof R=="function"||typeof f.getSnapshotBeforeUpdate=="function")||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(_!==vt||j!==B)&&S0(n,f,o,B),ja=!1,j=n.memoizedState,f.state=j,Xo(n,o,f,u),ko();var st=n.memoizedState;_!==vt||j!==st||ja||t!==null&&t.dependencies!==null&&eu(t.dependencies)?(typeof R=="function"&&(ah(n,a,R,o),st=n.memoizedState),(ot=ja||x0(n,a,ot,o,j,st,B)||t!==null&&t.dependencies!==null&&eu(t.dependencies))?(Z||typeof f.UNSAFE_componentWillUpdate!="function"&&typeof f.componentWillUpdate!="function"||(typeof f.componentWillUpdate=="function"&&f.componentWillUpdate(o,st,B),typeof f.UNSAFE_componentWillUpdate=="function"&&f.UNSAFE_componentWillUpdate(o,st,B)),typeof f.componentDidUpdate=="function"&&(n.flags|=4),typeof f.getSnapshotBeforeUpdate=="function"&&(n.flags|=1024)):(typeof f.componentDidUpdate!="function"||_===t.memoizedProps&&j===t.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||_===t.memoizedProps&&j===t.memoizedState||(n.flags|=1024),n.memoizedProps=o,n.memoizedState=st),f.props=o,f.state=st,f.context=B,o=ot):(typeof f.componentDidUpdate!="function"||_===t.memoizedProps&&j===t.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||_===t.memoizedProps&&j===t.memoizedState||(n.flags|=1024),o=!1)}return f=o,Ns(t,n),o=(n.flags&128)!==0,f||o?(f=n.stateNode,a=o&&typeof a.getDerivedStateFromError!="function"?null:f.render(),n.flags|=1,t!==null&&o?(n.child=Hr(n,t.child,null,u),n.child=Hr(n,null,a,u)):bn(t,n,a,u),n.memoizedState=f.state,t=n.child):t=Ma(t,n,u),t}function P0(t,n,a,o){return Lr(),n.flags|=256,bn(t,n,a,o),n.child}var uh={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function ch(t){return{baseLanes:t,cachePool:Tg()}}function fh(t,n,a){return t=t!==null?t.childLanes&~a:0,n&&(t|=fi),t}function I0(t,n,a){var o=n.pendingProps,u=!1,f=(n.flags&128)!==0,_;if((_=f)||(_=t!==null&&t.memoizedState===null?!1:(In.current&2)!==0),_&&(u=!0,n.flags&=-129),_=(n.flags&32)!==0,n.flags&=-33,t===null){if(Me){if(u?Ja(n):$a(),(t=tn)?(t=av(t,Ti),t=t!==null&&t.data!=="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:ka!==null?{id:Wi,overflow:Yi}:null,retryLane:536870912,hydrationErrors:null},a=mg(t),a.return=n,n.child=a,Nn=n,tn=null)):t=null,t===null)throw qa(n);return cd(t)?n.lanes=32:n.lanes=536870912,null}return f=o.children,o=o.fallback,u?($a(),u=n.mode,f=yu({mode:"hidden",children:f},u),o=Dr(o,u,a,null),f.return=n,o.return=n,f.sibling=o,n.child=f,o=n.child,o.memoizedState=ch(a),o.childLanes=fh(t,_,a),n.memoizedState=uh,Ko(null,o)):(Ja(n),hh(n,f))}var R=t.memoizedState;if(R!==null){var B=R.dehydrated;if(B!==null)return LM(t,n,f,_,o,B,R,a)}return u?($a(),u=o.fallback,f=n.mode,R=t.child,B=R.sibling,o=ga(R,{mode:"hidden",children:o.children}),o.subtreeFlags=R.subtreeFlags&1206910976,B!==null?u=ga(B,u):(u=Dr(u,f,a,null),u.flags|=2),u.return=n,o.return=n,o.sibling=u,n.child=o,Ko(null,o),o=n.child,u=t.child.memoizedState,u===null?u=ch(a):(f=u.cachePool,f!==null?(R=xn._currentValue,f=f.parent!==R?{parent:R,pool:R}:f):f=Tg(),u={baseLanes:u.baseLanes|a,cachePool:f}),o.memoizedState=u,o.childLanes=fh(t,_,a),n.memoizedState=uh,Ko(t.child,o)):(Ja(n),a=t.child,t=a.sibling,a=ga(a,{mode:"visible",children:o.children}),a.return=n,a.sibling=null,t!==null&&(_=n.deletions,_===null?(n.deletions=[t],n.flags|=16):_.push(t)),n.child=a,n.memoizedState=null,a)}function hh(t,n){return n=yu({mode:"visible",children:n},t.mode),n.return=t,t.child=n}function yu(t,n){return t=Qn(22,t,null,n),t.lanes=0,t}function Mu(t,n,a){return Hr(n,t.child,null,a),t=hh(n,n.pendingProps.children),t.flags|=2,n.memoizedState=null,t}function LM(t,n,a,o,u,f,_,R){if(a)return n.flags&256?(Ja(n),n.flags&=-257,Mu(t,n,R)):n.memoizedState!==null?($a(),n.child=t.child,n.flags|=128,null):($a(),f=u.fallback,_=n.mode,u=yu({mode:"visible",children:u.children},_),f=Dr(f,_,R,null),f.flags|=2,u.return=n,f.return=n,u.sibling=f,n.child=u,Hr(n,t.child,null,R),u=n.child,u.memoizedState=ch(R),u.childLanes=fh(t,o,R),n.memoizedState=uh,Ko(null,u));if(Ja(n),cd(f)){if(o=f.nextSibling&&f.nextSibling.dataset,o)var B=o.dgst;return o=B,o!==""&&(u=Error(r(419)),u.stack="",u.digest=o,zo({value:u,source:null,stack:null})),Mu(t,n,R)}if(yn||Or(t,n,R,!1),o=(R&t.childLanes)!==0,yn||o){if(Qa.current!==null)return Mu(t,n,R);if(o=Qe,o!==null&&(u=Ha(o,R),u!==0&&u!==_.retryLane))throw _.retryLane=u,wr(t,u),ei(o,t,u),oh;return ud(f)||Hu(),Mu(t,n,R)}return ud(f)?(n.flags|=192,n.child=t.child,null):(t=_.treeContext,tn=Ai(f.nextSibling),Nn=n,Me=!0,Xa=null,Ti=!1,t!==null&&vg(n,t),n=hh(n,u.children),n.flags|=134221824,n)}function z0(t,n,a){t.lanes|=n;var o=t.alternate;o!==null&&(o.lanes|=n),tu(t.return,n,a)}function B0(t){for(var n=null;t!==null;){var a=t.alternate;a!==null&&uu(a)===null&&(n=t),t=t.sibling}return n}function Eu(t,n,a,o,u,f){var _=t.memoizedState;_===null?t.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:o,tail:a,tailMode:u,treeForkCount:f}:(_.isBackwards=n,_.rendering=null,_.renderingStartTime=0,_.last=o,_.tail=a,_.tailMode=u,_.treeForkCount=f)}function dh(t){var n=t.child;for(t.child=null;n!==null;){var a=n.sibling;n.sibling=t.child,t.child=n,n=a}}function ph(t,n,a){var o=n.pendingProps,u=o.revealOrder,f=o.tail;o=o.children;var _=In.current;if(n.flags&128)return qo(n,_),null;var R=(_&2)!==0;if(R?(_=_&1|2,n.flags|=128):_&=1,qo(n,_),u==="backwards"&&t!==null?(dh(t),bn(t,n,o,a),dh(t)):bn(t,n,o,a),o=Me?Io:0,!R&&t!==null&&(t.flags&128)!==0)t:for(t=n.child;t!==null;){if(t.tag===13)t.memoizedState!==null&&z0(t,a,n);else if(t.tag===19)z0(t,a,n);else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break t;for(;t.sibling===null;){if(t.return===null||t.return===n)break t;t=t.return}t.sibling.return=t.return,t=t.sibling}switch(u){case"backwards":a=B0(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null,dh(n)),Eu(n,!0,u,null,f,o);break;case"unstable_legacy-backwards":for(a=null,u=n.child,n.child=null;u!==null;){if(t=u.alternate,t!==null&&uu(t)===null){n.child=u;break}t=u.sibling,u.sibling=a,a=u,u=t}Eu(n,!0,a,null,f,o);break;case"together":Eu(n,!1,null,null,void 0,o);break;case"independent":n.memoizedState=null;break;default:a=B0(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null),Eu(n,!1,u,a,f,o)}return n.child}function F0(t,n,a){var o=n.pendingProps;return Wa(n,n.type,o.value),bn(t,n,o.children,a),n.child}function Ma(t,n,a){if(t!==null&&(n.dependencies=t.dependencies),ir|=n.lanes,(a&n.childLanes)===0)if(t!==null){if(Or(t,n,a,!1),(a&n.childLanes)===0)return null}else return null;if(t!==null&&n.child!==t.child)throw Error(r(153));if(n.child!==null){for(t=n.child,a=ga(t,t.pendingProps),n.child=a,a.return=n;t.sibling!==null;)t=t.sibling,a=a.sibling=ga(t,t.pendingProps),a.return=n;a.sibling=null}return n.child}function mh(t,n){return(t.lanes&n)!==0?!0:(t=t.dependencies,!!(t!==null&&eu(t)))}function UM(t,n,a){switch(n.tag){case 3:He(n,n.stateNode.containerInfo),Wa(n,xn,t.memoizedState.cache),Lr();break;case 27:case 5:dn(n);break;case 4:He(n,n.stateNode.containerInfo);break;case 10:Wa(n,n.type,n.memoizedProps.value);break;case 31:if(n.memoizedState!==null)return n.flags|=128,Hf(n),null;break;case 13:var o=n.memoizedState;if(o!==null){if(o.dehydrated!==null)return Ja(n),n.flags|=128,null;o=Or(t,n,a,!1);var u=n.child.childLanes;return o||(a&u)!==0?I0(t,n,a):(Ja(n),t=Ma(t,n,a),t!==null?t.sibling:null)}Ja(n);break;case 19:if(n.flags&128)return ph(t,n,a);if(u=(t.flags&128)!==0,o=(a&n.childLanes)!==0,o||(Or(t,n,a,!1),o=(a&n.childLanes)!==0),u){if(o)return ph(t,n,a);n.flags|=128}if(u=n.memoizedState,u!==null&&(u.rendering=null,u.tail=null,u.lastEffect=null),qo(n,In.current),o)break;return null;case 22:return n.lanes=0,w0(t,n,a,n.pendingProps);case 24:Wa(n,xn,t.memoizedState.cache)}return Ma(t,n,a)}function H0(t,n,a){if(t!==null)if(t.memoizedProps!==n.pendingProps)yn=!0;else{if(!mh(t,a)&&(n.flags&128)===0)return yn=!1,UM(t,n,a);yn=(t.flags&131072)!==0}else yn=!1,Me&&(n.flags&1048576)!==0&&_g(n,Io,n.index);switch(n.lanes=0,n.tag){case 16:t:{var o=n.pendingProps;if(t=Br(n.elementType),n.type=t,typeof t=="function")Mf(t)?(o=Vr(t,o),n.tag=1,n=O0(null,n,t,o,a)):(n.tag=0,n=lh(null,n,t,o,a));else{if(t!=null){var u=t.$$typeof;if(u===Y){n.tag=11,n=R0(null,n,t,o,a);break t}else if(u===at){n.tag=14,n=C0(null,n,t,o,a);break t}else if(u===et){n.tag=10,n.type=t,n=F0(null,n,a);break t}}throw n=Gt(t)||t,Error(r(306,n,""))}}return n;case 0:return lh(t,n,n.type,n.pendingProps,a);case 1:return o=n.type,u=Vr(o,n.pendingProps),O0(t,n,o,u,a);case 3:t:{if(He(n,n.stateNode.containerInfo),t===null)throw Error(r(387));o=n.pendingProps;var f=n.memoizedState;u=f.element,Pf(t,n),Xo(n,o,null,a);var _=n.memoizedState;if(o=_.cache,Wa(n,xn,o),o!==f.cache&&Nf(n,[xn],a,!0),ko(),o=_.element,f.isDehydrated)if(f={element:o,isDehydrated:!1,cache:_.cache},n.updateQueue.baseState=f,n.memoizedState=f,n.flags&256){n=P0(t,n,o,a);break t}else if(o!==u){u=yi(Error(r(424)),n),zo(u),n=P0(t,n,o,a);break t}else for(t=n.stateNode.containerInfo,t.nodeType===9?t=t.body:t=t.nodeName==="HTML"?t.ownerDocument.body:t,tn=Ai(t.firstChild),Nn=n,Me=!0,Xa=null,Ti=!0,a=wg(n,null,o,a),n.child=a;a;)a.flags=a.flags&-3|134221824,a=a.sibling;else{if(Lr(),o===u){n=Ma(t,n,a);break t}bn(t,n,o,a)}n=n.child}return n;case 26:return Ns(t,n),t===null?(a=fv(n.type,null,n.pendingProps,null))?n.memoizedState=a:Me||(n.stateNode=X_(n.type,n.pendingProps,kt.current,n)):n.memoizedState=fv(n.type,t.memoizedProps,n.pendingProps,t.memoizedState),null;case 27:return dn(n),t===null&&Me&&(o=n.stateNode=ov(n.type,n.pendingProps,kt.current),Nn=n,Ti=!0,u=tn,or(n.type)?(fd=u,tn=Ai(o.firstChild)):tn=u),bn(t,n,n.pendingProps.children,a),Ns(t,n),t===null&&(n.flags|=4194304),n.child;case 5:return t===null&&Me&&((u=o=tn)&&(o=RE(o,n.type,n.pendingProps,Ti),o!==null?(n.stateNode=o,Nn=n,tn=Ai(o.firstChild),Ti=!1,u=!0):u=!1),u||qa(n)),dn(n),u=n.type,f=n.pendingProps,_=t!==null?t.memoizedProps:null,o=f.children,nd(u,f)?o=null:_!==null&&nd(u,_)&&(n.flags|=32),n.memoizedState!==null&&(u=kf(t,n,MM,null,null,a),Ys._currentValue=u),Ns(t,n),bn(t,n,o,a),n.child;case 6:return t===null&&Me&&((t=a=tn)&&(a=CE(a,n.pendingProps,Ti),a!==null?(n.stateNode=a,Nn=n,tn=null,t=!0):t=!1),t||qa(n)),null;case 13:return I0(t,n,a);case 4:return He(n,n.stateNode.containerInfo),o=n.pendingProps,t===null?n.child=Hr(n,null,o,a):bn(t,n,o,a),n.child;case 11:return R0(t,n,n.type,n.pendingProps,a);case 7:return o=n.pendingProps,Ns(t,n),bn(t,n,o,a),n.child;case 8:return bn(t,n,n.pendingProps.children,a),n.child;case 12:return bn(t,n,n.pendingProps.children,a),n.child;case 10:return F0(t,n,a);case 9:return u=n.type._context,o=n.pendingProps.children,Pr(n),u=On(u),o=o(u),n.flags|=1,bn(t,n,o,a),n.child;case 14:return C0(t,n,n.type,n.pendingProps,a);case 15:return N0(t,n,n.type,n.pendingProps,a);case 19:return ph(t,n,a);case 31:return DM(t,n,a);case 22:return w0(t,n,a,n.pendingProps);case 24:return Pr(n),o=On(xn),t===null?(u=Lf(),u===null&&(u=Qe,f=wf(),u.pooledCache=f,f.refCount++,f!==null&&(u.pooledCacheLanes|=a),u=f),n.memoizedState={parent:o,cache:u},Of(n),Wa(n,xn,u)):((t.lanes&a)!==0&&(Pf(t,n),Xo(n,null,null,a),ko()),u=t.memoizedState,f=n.memoizedState,u.parent!==o?(u={parent:o,cache:o},n.memoizedState=u,n.lanes===0&&(n.memoizedState=n.updateQueue.baseState=u),Wa(n,xn,o)):(o=f.cache,Wa(n,xn,o),o!==u.cache&&Nf(n,[xn],a,!0))),bn(t,n,n.pendingProps.children,a),n.child;case 30:return n.stateNode===null&&(n.stateNode={autoName:null,paired:null,clones:null,ref:null}),o=n.pendingProps,o.name!=null&&o.name!=="auto"?n.flags|=t===null?18882560:18874368:Me&&Jl(n),t!==null&&t.memoizedProps.name!==o.name?n.flags|=4194816:Ns(t,n),bn(t,n,o.children,a),n.child;case 29:throw n.pendingProps}throw Error(r(156,n.tag))}function Ea(t){t.flags|=4}function gh(t,n,a,o,u){var f;if((f=(t.mode&32)!==0)&&(f=a===null?mv(n,o):mv(n,o)&&(o.src!==a.src||o.srcSet!==a.srcSet)),f){if(t.flags|=16777216,(u&335544128)===u)if(t.stateNode.complete)t.flags|=8192;else if(y_())t.flags|=8192;else throw Fr=ru,Uf}else t.flags&=-16777217}function G0(t,n){if(n.type!=="stylesheet"||(n.state.loading&4)!==0)t.flags&=-16777217;else if(t.flags|=16777216,!gv(n))if(y_())t.flags|=8192;else throw Fr=ru,Uf}function Tu(t,n){n!==null&&(t.flags|=4),t.flags&16384&&(n=t.tag!==22?os():536870912,t.lanes|=n,Os|=n)}function Zo(t,n){if(!Me)switch(t.tailMode){case"visible":break;case"collapsed":for(var a=t.tail,o=null;a!==null;)a.alternate!==null&&(o=a),a=a.sibling;o===null?n||t.tail===null?t.tail=null:t.tail.sibling=null:o.sibling=null;break;default:for(n=t.tail,a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?t.tail=null:a.sibling=null}}function en(t){var n=t.alternate!==null&&t.alternate.child===t.child,a=0,o=0;if(n)for(var u=t.child;u!==null;)a|=u.lanes|u.childLanes,o|=u.subtreeFlags&1206910976,o|=u.flags&1206910976,u.return=t,u=u.sibling;else for(u=t.child;u!==null;)a|=u.lanes|u.childLanes,o|=u.subtreeFlags,o|=u.flags,u.return=t,u=u.sibling;return t.subtreeFlags|=o,t.childLanes=a,n}function OM(t,n,a){var o=n.pendingProps;switch(bf(n),n.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return en(n),null;case 1:return en(n),null;case 3:return a=n.stateNode,o=null,t!==null&&(o=t.memoizedState.cache),n.memoizedState.cache!==o&&(n.flags|=2048),xa(xn),W(),a.pendingContext&&(a.context=a.pendingContext,a.pendingContext=null),(t===null||t.child===null)&&(Ms(n)?Ea(n):t===null||t.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,Rf())),en(n),null;case 26:var u=n.type,f=n.memoizedState;return t===null?(Ea(n),f!==null?(en(n),G0(n,f)):(en(n),gh(n,u,null,o,a))):f?f!==t.memoizedState?(Ea(n),en(n),G0(n,f)):(en(n),n.flags&=-16777217):(t=t.memoizedProps,t!==o&&Ea(n),en(n),gh(n,u,t,o,a)),null;case 27:if(Ee(n),a=kt.current,u=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==o&&Ea(n);else{if(!o){if(n.stateNode===null)throw Error(r(166));return en(n),n.subtreeFlags&=-33554433,null}t=sn.current,Ms(n)?xg(n):(t=ov(u,o,a),n.stateNode=t,Ea(n))}return en(n),n.subtreeFlags&=-33554433,null;case 5:if(Ee(n),u=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==o&&Ea(n);else{if(!o){if(n.stateNode===null)throw Error(r(166));return en(n),n.subtreeFlags&=-33554433,null}if(f=sn.current,Ms(n))xg(n);else{var _=ol(kt.current);switch(f){case 1:f=_.createElementNS("http://www.w3.org/2000/svg",u);break;case 2:f=_.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;default:switch(u){case"svg":f=_.createElementNS("http://www.w3.org/2000/svg",u);break;case"math":f=_.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;case"script":f=_.createElement("div"),f.innerHTML="<script><\/script>",f=f.removeChild(f.firstChild);break;case"select":f=typeof o.is=="string"?_.createElement("select",{is:o.is}):_.createElement("select"),o.multiple?f.multiple=!0:o.size&&(f.size=o.size);break;default:f=typeof o.is=="string"?_.createElement(u,{is:o.is}):_.createElement(u)}}f[Tn]=n,f[Un]=o;t:for(_=n.child;_!==null;){if(_.tag===5||_.tag===6)f.appendChild(_.stateNode);else if(_.tag!==4&&_.tag!==27&&_.child!==null){_.child.return=_,_=_.child;continue}if(_===n)break t;for(;_.sibling===null;){if(_.return===null||_.return===n)break t;_=_.return}_.sibling.return=_.return,_=_.sibling}n.stateNode=f;t:switch(Bn(f,u,o),u){case"button":case"input":case"select":case"textarea":o=!!o.autoFocus;break t;case"img":o=!0;break t;default:o=!1}o&&Ea(n)}}return en(n),n.subtreeFlags&=-33554433,gh(n,n.type,t===null?null:t.memoizedProps,n.pendingProps,a),null;case 6:if(t&&n.stateNode!=null)t.memoizedProps!==o&&Ea(n);else{if(typeof o!="string"&&n.stateNode===null)throw Error(r(166));if(t=kt.current,Ms(n)){if(t=n.stateNode,a=n.memoizedProps,o=null,u=Nn,u!==null)switch(u.tag){case 27:case 5:o=u.memoizedProps}t[Tn]=n,t=!!(t.nodeValue===a||o!==null&&o.suppressHydrationWarning===!0||H_(t.nodeValue,a)),t||qa(n,!0)}else t=ol(t).createTextNode(o),t[Tn]=n,n.stateNode=t}return en(n),null;case 31:if(a=n.memoizedState,t===null||t.memoizedState!==null){if(o=Ms(n),a!==null){if(t===null){if(!o)throw Error(r(318));if(t=n.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(r(557));t[Tn]=n}else Lr(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;en(n),t=!1}else a=Rf(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=a),t=!0;if(!t)return n.flags&256?(li(n),n):(li(n),null);if((n.flags&128)!==0)throw Error(r(558))}return en(n),null;case 13:if(o=n.memoizedState,t===null||t.memoizedState!==null&&t.memoizedState.dehydrated!==null){if(u=Ms(n),o!==null&&o.dehydrated!==null){if(t===null){if(!u)throw Error(r(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(r(317));u[Tn]=n}else Lr(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;en(n),u=!1}else u=Rf(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=u),u=!0;if(!u)return n.flags&256?(li(n),n):(li(n),null)}return li(n),(n.flags&128)!==0?(n.lanes=a,n):(a=o!==null,t=t!==null&&t.memoizedState!==null,a&&(o=n.child,u=null,o.alternate!==null&&o.alternate.memoizedState!==null&&o.alternate.memoizedState.cachePool!==null&&(u=o.alternate.memoizedState.cachePool.pool),f=null,o.memoizedState!==null&&o.memoizedState.cachePool!==null&&(f=o.memoizedState.cachePool.pool),f!==u&&(o.flags|=2048)),a!==t&&a&&(n.child.flags|=8192),Tu(n,n.updateQueue),en(n),null);case 4:return W(),t===null&&Qh(n.stateNode.containerInfo),n.flags|=67108864,en(n),null;case 10:return xa(n.type),en(n),null;case 19:if(Gf(n),o=n.memoizedState,o===null)return en(n),null;if(u=(n.flags&128)!==0,f=o.rendering,f===null)if(u)Zo(o,!1);else{if(gn!==0||t!==null&&(t.flags&128)!==0)for(t=n.child;t!==null;){if(f=uu(t),f!==null){for(n.flags|=128,Zo(o,!1),t=f.updateQueue,n.updateQueue=t,Tu(n,t),n.subtreeFlags=0,t=a,a=n.child;a!==null;)pg(a,t),a=a.sibling;return qo(n,In.current&1|2),Me&&_a(n,o.treeForkCount),n.child}t=t.sibling}o.tail!==null&&dt()>Iu&&(n.flags|=128,u=!0,Zo(o,!1),n.lanes=4194304)}else{if(!u)if(t=uu(f),t!==null){if(n.flags|=128,u=!0,t=t.updateQueue,n.updateQueue=t,Tu(n,t),Zo(o,!0),o.tail===null&&o.tailMode!=="collapsed"&&o.tailMode!=="visible"&&!f.alternate&&!Me)return en(n),null}else 2*dt()-o.renderingStartTime>Iu&&a!==536870912&&(n.flags|=128,u=!0,Zo(o,!1),n.lanes=4194304);o.isBackwards?(f.sibling=n.child,n.child=f):(t=o.last,t!==null?t.sibling=f:n.child=f,o.last=f)}if(o.tail!==null){t=o.tail;t:{for(a=t;a!==null;){if(a.alternate!==null){a=!1;break t}a=a.sibling}a=!0}return o.rendering=t,o.tail=t.sibling,o.renderingStartTime=dt(),t.sibling=null,f=In.current,f=u?f&1|2:f&1,o.tailMode==="visible"||o.tailMode==="collapsed"||!a||Me?qo(n,f):(a=f,re(Pn,n),re(In,a),Gn===null&&(Gn=n)),Me&&_a(n,o.treeForkCount),t}return en(n),null;case 22:case 23:return li(n),Ff(),o=n.memoizedState!==null,t!==null?t.memoizedState!==null!==o&&(n.flags|=8192):o&&(n.flags|=8192),o?(a&536870912)!==0&&(n.flags&128)===0&&(en(n),n.subtreeFlags&6&&(n.flags|=8192)):en(n),a=n.updateQueue,a!==null&&Tu(n,a.retryQueue),a=null,t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),o=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(o=n.memoizedState.cachePool.pool),o!==a&&(n.flags|=2048),t!==null&&Ce(zr),null;case 24:return a=null,t!==null&&(a=t.memoizedState.cache),n.memoizedState.cache!==a&&(n.flags|=2048),xa(xn),en(n),null;case 25:return null;case 30:return n.flags|=33554432,en(n),null}throw Error(r(156,n.tag))}function PM(t,n){switch(bf(n),n.tag){case 1:return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 3:return xa(xn),W(),t=n.flags,(t&65536)!==0&&(t&128)===0?(n.flags=t&-65537|128,n):null;case 26:case 27:case 5:return Ee(n),null;case 31:if(n.memoizedState!==null){if(li(n),n.alternate===null)throw Error(r(340));Lr()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 13:if(li(n),t=n.memoizedState,t!==null&&t.dehydrated!==null){if(n.alternate===null)throw Error(r(340));Lr()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 19:return Gf(n),t=n.flags,t&65536?(n.flags=t&-65537|128,t=n.memoizedState,t!==null&&(t.rendering=null,t.tail=null),n.flags|=4,n):null;case 4:return W(),null;case 10:return xa(n.type),null;case 22:case 23:return li(n),Ff(),t!==null&&Ce(zr),t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 24:return xa(xn),null;case 25:return null;default:return null}}function V0(t,n){switch(bf(n),n.tag){case 3:xa(xn),W();break;case 26:case 27:case 5:Ee(n);break;case 4:W();break;case 31:n.memoizedState!==null&&li(n);break;case 13:li(n);break;case 19:Gf(n);break;case 10:xa(n.type);break;case 22:case 23:li(n),Ff(),t!==null&&Ce(zr);break;case 24:xa(xn)}}function Qo(t,n){try{var a=n.updateQueue,o=a!==null?a.lastEffect:null;if(o!==null){var u=o.next;a=u;do{if((a.tag&t)===t){o=void 0;var f=a.create,_=a.inst;o=f(),_.destroy=o}a=a.next}while(a!==u)}}catch(R){qe(n,n.return,R)}}function tr(t,n,a){try{var o=n.updateQueue,u=o!==null?o.lastEffect:null;if(u!==null){var f=u.next;o=f;do{if((o.tag&t)===t){var _=o.inst,R=_.destroy;if(R!==void 0){_.destroy=void 0,u=n;var B=a,Z=R;try{Z()}catch(ot){qe(u,B,ot)}}}o=o.next}while(o!==f)}}catch(ot){qe(n,n.return,ot)}}function k0(t){var n=t.updateQueue;if(n!==null){var a=t.stateNode;try{Lg(n,a)}catch(o){qe(t,t.return,o)}}}function X0(t,n,a){a.props=Vr(t.type,t.memoizedProps),a.state=t.memoizedState;try{a.componentWillUnmount()}catch(o){qe(t,n,o)}}function ji(t,n){try{var a=t.ref;if(a!==null){switch(t.tag){case 26:case 27:case 5:var o=t.stateNode;break;case 30:var u=t.stateNode,f=pa(t.memoizedProps,u);(u.ref===null||u.ref.name!==f)&&(u.ref=Q_(f)),o=u.ref;break;case 7:if(t.stateNode===null){var _=new di(t);g(t.child,!1,bE,_,void 0,void 0),t.stateNode=_}o=t.stateNode;break;default:o=t.stateNode}typeof a=="function"?t.refCleanup=a(o):a.current=o}}catch(R){qe(t,n,R)}}function zn(t,n){var a=t.ref,o=t.refCleanup;if(a!==null)if(typeof o=="function")try{o()}catch(u){qe(t,n,u)}finally{t.refCleanup=null,t=t.alternate,t!=null&&(t.refCleanup=null)}else if(typeof a=="function")try{a(null)}catch(u){qe(t,n,u)}else a.current=null}function bu(t,n){if((t.tag===5||t.tag===27||t.tag===6)&&t.alternate===null&&n!==null)for(var a=0;a<n.length;a++)iv(t.stateNode,n[a])}function q0(t){for(var n=t.return;n!==null&&(vh(n)&&iv(t.stateNode,n.stateNode),!_h(n));)n=n.return}function Jo(t){for(var n=t.return;n!==null&&(vh(n)&&AE(t.stateNode,n.stateNode),!_h(n));)n=n.return}function _h(t){return t.tag===5||t.tag===3||t.tag===27}function vh(t){return t&&t.tag===7&&t.stateNode!==null}function xh(t){var n=t.type,a=t.memoizedProps,o=t.stateNode;try{t:switch(n){case"button":case"input":case"select":case"textarea":a.autoFocus&&o.focus();break t;case"img":a.src?o.src=a.src:a.srcSet&&(o.srcset=a.srcSet)}}catch(u){qe(t,t.return,u)}}function Sh(t,n,a){try{var o=t.stateNode;oE(o,t.type,a,n),o[Un]=n}catch(u){qe(t,t.return,u)}}function W0(t){return t.tag===5||t.tag===3||t.tag===26||t.tag===27&&or(t.type)||t.tag===4}function yh(t){t:for(;;){for(;t.sibling===null;){if(t.return===null||W0(t.return))return null;t=t.return}for(t.sibling.return=t.return,t=t.sibling;t.tag!==5&&t.tag!==6&&t.tag!==18;){if(t.tag===27&&or(t.type)||t.flags&2||t.child===null||t.tag===4)continue t;t.child.return=t,t=t.child}if(!(t.flags&2))return t.stateNode}}function Mh(t,n,a,o){var u=t.tag;if(u===5||u===6)u=t.stateNode,n?(a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a).insertBefore(u,n):(n=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,n.appendChild(u),a=a._reactRootContainer,a!=null||n.onclick!==null||(n.onclick=qi)),bu(t,o),ue=!0;else if(u!==4&&(u===27&&(bu(t,o),o=null,or(t.type)&&(a=t.stateNode,n=null)),t=t.child,t!==null))for(Mh(t,n,a,o),t=t.sibling;t!==null;)Mh(t,n,a,o),t=t.sibling}function Au(t,n,a,o){var u=t.tag;if(u===5||u===6)u=t.stateNode,n?a.insertBefore(u,n):a.appendChild(u),bu(t,o),ue=!0;else if(u!==4&&(u===27&&(bu(t,o),o=null,or(t.type)&&(a=t.stateNode)),t=t.child,t!==null))for(Au(t,n,a,o),t=t.sibling;t!==null;)Au(t,n,a,o),t=t.sibling}function Y0(t){var n=t.stateNode,a=t.memoizedProps;try{for(var o=t.type,u=n.attributes;u.length;)n.removeAttributeNode(u[0]);Bn(n,o,a),n[Tn]=t,n[Un]=a}catch(f){qe(t,t.return,f)}}var Ru=!1,ui=null;function j0(t){(t.tag===30||(t.subtreeFlags&33554432)!==0)&&(Ru=!0)}var Ki=null;function K0(){var t=Ki;return Ki=null,t}var Jn=0;function ws(t,n,a,o,u){return Jn=0,Z0(t.child,n,a,o,u)}function Z0(t,n,a,o,u){for(var f=!1;t!==null;){if(t.tag===5){var _=t.stateNode;if(o!==null){var R=rd(_);o.push(R),R.view&&(f=!0)}else f||rd(_).view&&(f=!0);Ru=!0,K_(_,Jn===0?n:n+"_"+Jn,a),Jn++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&u||Z0(t.child,n,a,o,u)&&(f=!0));t=t.sibling}return f}function Zi(t,n){for(;t!==null;)t.tag===5?Z_(t.stateNode,t.memoizedProps):(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&n||Zi(t.child,n)),t=t.sibling}function Cu(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if((t.tag!==22||t.memoizedState===null)&&(Cu(t),t.tag===30&&(t.flags&18874368)!==0&&t.stateNode.paired)){var n=t.memoizedProps;if(n.name==null||n.name==="auto")throw Error(r(544));var a=n.name;n=ma(n.default,n.share),n!=="none"&&(ws(t,a,n,null,!1)||Zi(t.child,!1))}t=t.sibling}}function Eh(t,n){if(t.tag===30){var a=t.stateNode,o=t.memoizedProps,u=pa(o,a),f=ma(o.default,a.paired?o.share:o.enter);f!=="none"?ws(t,u,f,null,!1)?(Cu(t),a.paired||n||Bs(t,o.onEnter)):Zi(t.child,!1):Cu(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)Eh(t,n),t=t.sibling;else Cu(t)}function Th(t){if(ui!==null&&ui.size!==0){var n=ui;if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var a=t.memoizedProps,o=a.name;if(o!=null&&o!=="auto"){var u=n.get(o);if(u!==void 0){var f=ma(a.default,a.share);if(f!=="none"&&(ws(t,o,f,null,!1)?(f=t.stateNode,u.paired=f,f.paired=u,Bs(t,a.onShare)):Zi(t.child,!1)),n.delete(o),n.size===0)break}}}Th(t)}t=t.sibling}}}function bh(t){if(t.tag===30){var n=t.memoizedProps,a=pa(n,t.stateNode),o=ui!==null?ui.get(a):void 0,u=ma(n.default,o!==void 0?n.share:n.exit);u!=="none"&&(ws(t,a,u,null,!1)?o!==void 0?(u=t.stateNode,o.paired=u,u.paired=o,ui.delete(a),Bs(t,n.onShare)):Bs(t,n.onExit):Zi(t.child,!1)),ui!==null&&Th(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)bh(t),t=t.sibling;else ui!==null&&Th(t)}function Q0(t){for(t=t.child;t!==null;){if(t.tag===30){var n=t.memoizedProps,a=pa(n,t.stateNode);n=ma(n.default,n.update),t.flags&=-5,n!=="none"&&ws(t,a,n,t.memoizedState=[],!1)}else(t.subtreeFlags&33554432)!==0&&Q0(t);t=t.sibling}}function Ah(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var n=t.stateNode;n.paired!==null&&(n.paired=null,Zi(t.child,!1))}Ah(t)}t=t.sibling}}function Nu(t){if(t.tag===30)t.stateNode.paired=null,Zi(t.child,!1),Ah(t);else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)Nu(t),t=t.sibling;else Ah(t)}function J0(t){for(t=t.child;t!==null;)t.tag===30?Zi(t.child,!1):(t.subtreeFlags&33554432)!==0&&J0(t),t=t.sibling}function Rh(t,n,a,o,u,f,_){for(var R=!1;n!==null;){if(n.tag===5){var B=n.stateNode;if(f!==null&&Jn<f.length){var Z=f[Jn],ot=rd(B);(Z.view||ot.view)&&(R=!0);var vt;if(vt=(t.flags&4)===0)if(ot.clip)vt=!0;else{vt=Z.rect;var j=ot.rect;vt=vt.y!==j.y||vt.x!==j.x||vt.height!==j.height||vt.width!==j.width}vt&&(t.flags|=4),ot.abs?ot=!Z.abs:(Z=Z.rect,ot=ot.rect,ot=Z.height!==ot.height||Z.width!==ot.width),ot&&(t.flags|=32)}else t.flags|=32;(t.flags&4)!==0&&K_(B,Jn===0?a:a+"_"+Jn,u),R&&(t.flags&4)!==0||(Ki===null&&(Ki=[]),Ki.push(B,Jn===0?o:o+"_"+Jn,n.memoizedProps)),Jn++}else(n.tag!==22||n.memoizedState===null)&&(n.tag===30&&_?t.flags|=n.flags&32:Rh(t,n.child,a,o,u,f,_)&&(R=!0));n=n.sibling}return R}function $0(t,n){for(t=t.child;t!==null;){if(t.tag===30){var a=t.memoizedProps,o=t.stateNode,u=pa(a,o),f=ma(a.default,a.update),_;_=t.memoizedState,t.memoizedState=null,o=t;var R=t.child;Jn=0,u=Rh(o,R,u,u,f,_,!1),(t.flags&4)!==0&&u&&Bs(t,a.onUpdate)}else(t.subtreeFlags&33554432)!==0&&$0(t);t=t.sibling}}var wn=!1,Ge=!1,Qi=!1,Ch=!1,t_=typeof WeakSet=="function"?WeakSet:Set,Dn=null,Ji=!1,$o=!1,wu=!1,Nh=!1;function IM(t,n,a){if(t=t.containerInfo,td=js,t=ag(t),mf(t)){if("selectionStart"in t)var o={start:t.selectionStart,end:t.selectionEnd};else t:{o=(o=t.ownerDocument)&&o.defaultView||window;var u=o.getSelection&&o.getSelection();if(u&&u.rangeCount!==0){o=u.anchorNode;var f=u.anchorOffset,_=u.focusNode;u=u.focusOffset;try{o.nodeType,_.nodeType}catch{o=null;break t}var R=0,B=-1,Z=-1,ot=0,vt=0,j=t,st=null;e:for(;;){for(var Ht;j!==o||f!==0&&j.nodeType!==3||(B=R+f),j!==_||u!==0&&j.nodeType!==3||(Z=R+u),j.nodeType===3&&(R+=j.nodeValue.length),(Ht=j.firstChild)!==null;)st=j,j=Ht;for(;;){if(j===t)break e;if(st===o&&++ot===f&&(B=R),st===_&&++vt===u&&(Z=R),(Ht=j.nextSibling)!==null)break;j=st,st=j.parentNode}j=Ht}o=B===-1||Z===-1?null:{start:B,end:Z}}else o=null}o=o||{start:0,end:0}}else o=null;for(ed={focusedElem:t,selectionRange:o},js=!1,a=(a&335544064)===a,Dn=n,n=a?9270:1024;Dn!==null;){if(t=Dn,a&&(o=t.deletions,o!==null))for(f=0;f<o.length;f++)a&&bh(o[f]);if(t.alternate===null&&(t.flags&2)!==0)a&&j0(t),Du(a);else{if(t.tag===22){if(o=t.alternate,t.memoizedState!==null){o!==null&&o.memoizedState===null&&a&&bh(o),Du(a);continue}else if(o!==null&&o.memoizedState!==null){a&&j0(t),Du(a);continue}}o=t.child,(t.subtreeFlags&n)!==0&&o!==null?(o.return=t,Dn=o):(a&&Q0(t),Du(a))}}ui=null}function Du(t){for(;Dn!==null;){var n=Dn,a=t,o=n.alternate,u=n.flags;switch(n.tag){case 0:case 11:case 15:break;case 1:if((u&1024)!==0&&o!==null){a=void 0,u=o.memoizedProps,o=o.memoizedState;var f=n.stateNode;try{var _=Vr(n.type,u);a=f.getSnapshotBeforeUpdate(_,o),f.__reactInternalSnapshotBeforeUpdate=a}catch(R){qe(n,n.return,R)}}break;case 3:if((u&1024)!==0){if(o=n.stateNode.containerInfo,a=o.nodeType,a===9)ld(o);else if(a===1)switch(o.nodeName){case"HEAD":case"HTML":case"BODY":ld(o);break;default:o.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:a&&o!==null&&(a=pa(o.memoizedProps,o.stateNode),u=n.memoizedProps,u=ma(u.default,u.update),u!=="none"&&ws(o,a,u,o.memoizedState=[],!0));break;default:if((u&1024)!==0)throw Error(r(163))}if(o=n.sibling,o!==null){o.return=n.return,Dn=o;break}Dn=n.return}}function e_(t,n,a){var o=a.flags;switch(a.tag){case 0:case 11:case 15:$i(t,a),o&4&&Qo(5,a);break;case 1:if($i(t,a),o&4)if(t=a.stateNode,n===null)try{t.componentDidMount()}catch(_){qe(a,a.return,_)}else{var u=Vr(a.type,n.memoizedProps);n=n.memoizedState;try{t.componentDidUpdate(u,n,t.__reactInternalSnapshotBeforeUpdate)}catch(_){qe(a,a.return,_)}}o&64&&k0(a),o&512&&ji(a,a.return);break;case 3:if($i(t,a),o&64&&(t=a.updateQueue,t!==null)){if(n=null,a.child!==null)switch(a.child.tag){case 27:case 5:n=a.child.stateNode;break;case 1:n=a.child.stateNode}try{Lg(t,n)}catch(_){qe(a,a.return,_)}}break;case 27:n===null&&o&4&&Y0(a);case 26:case 5:$i(t,a),n===null&&o&4&&xh(a),o&512&&ji(a,a.return);break;case 12:$i(t,a);break;case 31:$i(t,a),o&4&&r_(t,a);break;case 13:$i(t,a),o&4&&s_(t,a),o&64&&(t=a.memoizedState,t!==null&&(t=t.dehydrated,t!==null&&(a=jM.bind(null,a),NE(t,a))));break;case 22:if(o=a.memoizedState!==null||wn,!o){var f=n!==null&&n.memoizedState!==null||Ge;n=wn,u=Ge,wn=o,(Ge=f)&&!u?(o=2,(a.subtreeFlags&8772)!==0&&(o|=1),zi(t,a,o)):$i(t,a),wn=n,Ge=u}break;case 30:$i(t,a),o&512&&ji(a,a.return);break;case 7:o&512&&ji(a,a.return);default:$i(t,a)}}function wh(t,n){for(t=t.child;t!==null;)n_(t,n),t=t.sibling}function n_(t,n){switch(t.tag){case 5:case 26:try{var a=t.stateNode;if(n){var o=a.style;typeof o.setProperty=="function"?o.setProperty("display","none","important"):o.display="none"}else{var u=t.stateNode,f=t.memoizedProps.style,_=f!=null&&f.hasOwnProperty("display")?f.display:null;u.style.display=_==null||typeof _=="boolean"?"":(""+_).trim()}}catch(B){qe(t,t.return,B)}Dh(t,n);break;case 6:try{t.stateNode.nodeValue=n?"":t.memoizedProps,ue=!0}catch(B){qe(t,t.return,B)}break;case 18:try{var R=t.stateNode;n?j_(R,!0):j_(t.stateNode,!1)}catch(B){qe(t,t.return,B)}break;case 22:case 23:t.memoizedState===null&&wh(t,n);break;default:wh(t,n)}}function Dh(t,n){if(t.subtreeFlags&67108864)for(t=t.child;t!==null;){t:{var a=t,o=n;switch(a.tag){case 4:n_(a,o);break t;case 22:a.memoizedState===null&&Dh(a,o);break t;default:Dh(a,o)}}t=t.sibling}}function i_(t){var n=t.alternate;n!==null&&(t.alternate=null,i_(n)),t.child=null,t.deletions=null,t.sibling=null,t.tag===5&&(n=t.stateNode,n!==null&&Dt(n)),t.stateNode=null,t.return=null,t.dependencies=null,t.memoizedProps=null,t.memoizedState=null,t.pendingProps=null,t.stateNode=null,t.updateQueue=null}var an=null,$n=!1;function Pi(t,n,a){for(a=a.child;a!==null;)a_(t,n,a),a=a.sibling}function a_(t,n,a){if(ae&&typeof ae.onCommitFiberUnmount=="function")try{ae.onCommitFiberUnmount(Jt,a)}catch{}switch(a.tag){case 26:Ge||zn(a,n),Pi(t,n,a),a.memoizedState?a.memoizedState.count--:a.stateNode&&!Ge&&(a=a.stateNode,a.parentNode.removeChild(a));break;case 27:Ge||zn(a,n),Jo(a);var o=an,u=$n;or(a.type)&&(an=a.stateNode,$n=!1),Pi(t,n,a),lv(a.stateNode,a.type,a.memoizedProps),an=o,$n=u;break;case 5:Ge||zn(a,n),Jo(a);case 6:if(a.tag===6&&Jo(a),o=an,u=$n,an=null,Pi(t,n,a),an=o,$n=u,an!==null)if($n)try{(an.nodeType===9?an.body:an.nodeName==="HTML"?an.ownerDocument.body:an).removeChild(a.stateNode),ue=!0}catch(f){qe(a,n,f)}else try{an.removeChild(a.stateNode),ue=!0}catch(f){qe(a,n,f)}break;case 18:an!==null&&($n?(t=an,Y_(t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,a.stateNode),Ks(t)):Y_(an,a.stateNode));break;case 4:o=an,u=$n,an=a.stateNode.containerInfo,$n=!0,Pi(t,n,a),an=o,$n=u;break;case 0:case 11:case 14:case 15:tr(2,a,n),Ge||tr(4,a,n),Pi(t,n,a);break;case 1:Ge||(zn(a,n),o=a.stateNode,typeof o.componentWillUnmount=="function"&&X0(a,n,o)),Pi(t,n,a);break;case 21:Pi(t,n,a);break;case 22:Ge=(o=Ge)||a.memoizedState!==null,Pi(t,n,a),Ge=o;break;case 30:zn(a,n),Pi(t,n,a);break;case 7:Ge||zn(a,n),Pi(t,n,a);break;default:Pi(t,n,a)}}function r_(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null))){t=t.dehydrated;try{Ks(t)}catch(a){qe(n,n.return,a)}}}function s_(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null&&(t=t.dehydrated,t!==null))))try{Ks(t)}catch(a){qe(n,n.return,a)}}function zM(t){switch(t.tag){case 31:case 13:case 19:var n=t.stateNode;return n===null&&(n=t.stateNode=new t_),n;case 22:return t=t.stateNode,n=t._retryCache,n===null&&(n=t._retryCache=new t_),n;default:throw Error(r(435,t.tag))}}function Lu(t,n){var a=zM(t);n.forEach(function(o){if(!a.has(o)){a.add(o);var u=KM.bind(null,t,o);o.then(u,u)}})}function Wn(t,n,a){var o=n.deletions;if(o!==null)for(var u=0;u<o.length;u++){var f=o[u],_=t,R=n,B=R;t:for(;B!==null;){switch(B.tag){case 27:if(or(B.type)){an=B.stateNode,$n=!1;break t}break;case 5:an=B.stateNode,$n=!1;break t;case 3:case 4:an=B.stateNode.containerInfo,$n=!0;break t}B=B.return}if(an===null)throw Error(r(160));a_(_,R,f),an=null,$n=!1,_=f.alternate,_!==null&&(_.return=null),f.return=null}if(n.subtreeFlags&13886)for(n=n.child;n!==null;)o_(n,t,a),n=n.sibling}var Ii=null;function o_(t,n,a){var o=t.alternate,u=t.flags;switch(t.tag){case 0:case 11:case 14:case 15:if(u&4&&(o=t.updateQueue,o=o!==null?o.events:null,o!==null))for(var f=0;f<o.length;f++){var _=o[f];_.ref.impl=_.nextImpl}Wn(n,t,a),Yn(t),u&4&&(tr(3,t,t.return),Qo(3,t),tr(5,t,t.return));break;case 1:Wn(n,t,a),Yn(t),u&512&&(Ge||o===null||zn(o,o.return)),u&64&&wn&&(t=t.updateQueue,t!==null&&(n=t.callbacks,n!==null&&(a=t.shared.hiddenCallbacks,t.shared.hiddenCallbacks=a===null?n:a.concat(n))));break;case 26:if(f=Ii,Wn(n,t,a),Yn(t),u&512&&(Ge||o===null||zn(o,o.return)),u&4)if(u=o!==null?o.memoizedState:null,a=t.memoizedState,o===null)if(a===null)if(t.stateNode===null)if(wn)t.stateNode=X_(t.type,t.memoizedProps,n.containerInfo,t);else{t:{n=t.type,a=t.memoizedProps,u=f.ownerDocument||f;e:switch(n){case"title":o=u.getElementsByTagName("title")[0],(!o||o[wt]||o[Tn]||o.namespaceURI==="http://www.w3.org/2000/svg"||o.hasAttribute("itemprop"))&&(o=u.createElement(n),u.head.insertBefore(o,u.querySelector("head > title"))),Bn(o,n,a),o[Tn]=t,zt(o),n=o;break t;case"link":if(f=pv("link","href",u).get(n+(a.href||""))){for(_=0;_<f.length;_++)if(o=f[_],o.getAttribute("href")===(a.href==null||a.href===""?null:a.href)&&o.getAttribute("rel")===(a.rel==null?null:a.rel)&&o.getAttribute("title")===(a.title==null?null:a.title)&&o.getAttribute("crossorigin")===(a.crossOrigin==null?null:a.crossOrigin)){f.splice(_,1);break e}}o=u.createElement(n),Bn(o,n,a),u.head.appendChild(o);break;case"meta":if(f=pv("meta","content",u).get(n+(a.content||""))){for(_=0;_<f.length;_++)if(o=f[_],o.getAttribute("content")===(a.content==null?null:""+a.content)&&o.getAttribute("name")===(a.name==null?null:a.name)&&o.getAttribute("property")===(a.property==null?null:a.property)&&o.getAttribute("http-equiv")===(a.httpEquiv==null?null:a.httpEquiv)&&o.getAttribute("charset")===(a.charSet==null?null:a.charSet)){f.splice(_,1);break e}}o=u.createElement(n),Bn(o,n,a),u.head.appendChild(o);break;default:throw Error(r(468,n))}o[Tn]=t,zt(o),n=o}t.stateNode=n}else wn||md(f,t.type,t.stateNode);else t.stateNode=dv(f,a,t.memoizedProps);else u!==a?(u===null?(n=o.stateNode,n===null||Ge||n.parentNode.removeChild(n)):u.count--,a===null?wn||md(f,t.type,t.stateNode):dv(f,a,t.memoizedProps)):a===null&&t.stateNode!==null&&Sh(t,t.memoizedProps,o.memoizedProps);break;case 27:Wn(n,t,a),Yn(t),u&512&&(Ge||o===null||zn(o,o.return)),o!==null&&u&4&&Sh(t,t.memoizedProps,o.memoizedProps);break;case 5:if(f=Qi,Qi=!1,Wn(n,t,a),Qi=f,Yn(t),u&512&&(Ge||o===null||zn(o,o.return)),t.flags&32){n=t.stateNode;try{hs(n,""),ue=!0}catch(ot){qe(t,t.return,ot)}}u&4&&t.stateNode!=null&&(n=t.memoizedProps,Sh(t,n,o!==null?o.memoizedProps:n)),u&1024&&(Ch=!0);break;case 6:if(Wn(n,t,a),Yn(t),u&4){if(t.stateNode===null)throw Error(r(162));n=t.memoizedProps,a=t.stateNode;try{a.nodeValue=n,ue=!0}catch(ot){qe(t,t.return,ot)}}break;case 3:if(ue=!1,Yu=null,f=Ii,Ii=ll(n.containerInfo),Wn(n,t,a),Ii=f,Yn(t),u&4&&o!==null&&o.memoizedState.isDehydrated)try{Ks(n.containerInfo)}catch(ot){qe(t,t.return,ot)}Ch&&(Ch=!1,l_(t)),ue=!1;break;case 4:u=Qi,Qi=wn,o=Rr(),f=Ii,Ii=ll(t.stateNode.containerInfo),Wn(n,t,a),Yn(t),Ii=f,ue&&$o&&(wu=!0),ue=o,Qi=u;break;case 12:Wn(n,t,a),Yn(t);break;case 31:Wn(n,t,a),Yn(t),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Lu(t,n)));break;case 13:Wn(n,t,a),Yn(t),t.child.flags&8192&&t.memoizedState!==null!=(o!==null&&o.memoizedState!==null)&&(Pu=dt()),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Lu(t,n)));break;case 22:f=t.memoizedState!==null,_=o!==null&&o.memoizedState!==null;var R=wn,B=Ge,Z=Qi;wn=R||f,Qi=Z||f,Ge=B||_,Wn(n,t,a),Ge=B,Qi=Z,wn=R,Yn(t),u&8192&&(n=t.stateNode,n._visibility=f?n._visibility&-2:n._visibility|1,!f||o===null||_||wn||Ge||(n=_||Ge,a=wn,o=Ge,wn=f||wn,Ge=n,er(t,2),wn=a,Ge=o),!f&&Qi||wh(t,f)),u&4&&(n=t.updateQueue,n!==null&&(a=n.retryQueue,a!==null&&(n.retryQueue=null,Lu(t,a))));break;case 19:Wn(n,t,a),Yn(t),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Lu(t,n)));break;case 30:u&512&&(Ge||o===null||zn(o,o.return)),u=Rr(),f=$o,_=(a&335544064)===a,R=t.memoizedProps,$o=_&&ma(R.default,R.update)!=="none",Wn(n,t,a),Yn(t),_&&o!==null&&ue&&(t.flags|=4),$o=f,ue=u;break;case 21:break;case 7:u&512&&(Ge||o===null||zn(o,o.return)),o&&o.stateNode!==null&&(o.stateNode._fragmentFiber=t);default:Wn(n,t,a),Yn(t)}}function Yn(t){var n=t.flags;if(n&2){try{for(var a,o=t.return;o!==null;){if(W0(o)){a=o;break}o=o.return}o=null;for(var u=t.return;u!==null;){if(vh(u)){var f=u.stateNode;o===null?o=[f]:o.push(f)}if(_h(u))break;u=u.return}var _=o;if(a==null)throw Error(r(160));switch(a.tag){case 27:var R=a.stateNode,B=yh(t);Au(t,B,R,_);break;case 5:var Z=a.stateNode;a.flags&32&&(hs(Z,""),a.flags&=-33);var ot=yh(t);Au(t,ot,Z,_);break;case 3:case 4:var vt=a.stateNode.containerInfo,j=yh(t);Mh(t,j,vt,_);break;default:throw Error(r(161))}}catch(st){qe(t,t.return,st)}t.flags&=-3}n&4096&&(t.flags&=-4097)}function l_(t){if(t.subtreeFlags&1024)for(t=t.child;t!==null;){var n=t;l_(n),n.tag===5&&n.flags&1024&&(n=n.stateNode,js=!0,n.reset(),js=!1),t=t.sibling}}function Ds(t,n){if(n.subtreeFlags&9270)for(n=n.child;n!==null;)u_(n,t),n=n.sibling;else $0(n)}function u_(t,n){var a=t.alternate;if(a===null)Eh(t,!1);else switch(t.tag){case 3:if(Nh=Ji=!1,K0(),Ds(n,t),!Ji&&!wu){if(t=Ki,t!==null)for(var o=0;o<t.length;o+=3){a=t[o];var u=t[o+1];Z_(a,t[o+2]),a=a.ownerDocument.documentElement,a!==null&&a.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+u+")"})}t=n.containerInfo,t=t.nodeType===9?t.documentElement:t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName===""&&(t.style.viewTransitionName="none",t.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),t.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),Nh=!0}Ki=null;break;case 5:Ds(n,t);break;case 4:o=Ji,Ji=!1,Ds(n,t),Ji&&(wu=!0),Ji=o;break;case 22:t.memoizedState===null&&(a.memoizedState!==null?Eh(t,!1):Ds(n,t));break;case 30:o=Ji,u=K0(),Ji=!1,Ds(n,t),Ji&&(t.flags|=4);var f=t.memoizedProps,_=t.stateNode;n=pa(f,_),_=pa(a.memoizedProps,_);var R=ma(f.default,f.update);R==="none"?n=!1:(f=a.memoizedState,a.memoizedState=null,a=t.child,Jn=0,n=Rh(t,a,n,_,R,f,!0),Jn!==(f===null?0:f.length)&&(t.flags|=32)),(t.flags&4)!==0&&n?(Bs(t,t.memoizedProps.onUpdate),Ki=u):u!==null&&(u.push.apply(u,Ki),Ki=u),Ji=(t.flags&32)!==0?!0:o;break;default:Ds(n,t)}}function $i(t,n){if(n.subtreeFlags&8772)for(n=n.child;n!==null;)e_(t,n.alternate,n),n=n.sibling}function er(t,n){for(t=t.child;t!==null;){var a=t,o=n;switch(a.tag){case 0:case 11:case 14:case 15:tr(4,a,a.return),er(a,o);break;case 1:zn(a,a.return);var u=a.stateNode;typeof u.componentWillUnmount=="function"&&X0(a,a.return,u),er(a,o);break;case 27:(o&2)!==0&&lv(a.stateNode,a.type,a.memoizedProps);case 5:zn(a,a.return),a.tag!==5&&a.tag!==27||Jo(a),er(a,o);break;case 6:Jo(a);break;case 26:zn(a,a.return),u=a.stateNode,a.memoizedState!==null||u===null||Ge||u.parentNode.removeChild(u),er(a,o);break;case 22:a.memoizedState===null&&er(a,o);break;case 30:zn(a,a.return),er(a,o);break;case 7:zn(a,a.return);default:er(a,o)}t=t.sibling}}function zi(t,n,a){for(a=(n.subtreeFlags&8772)!==0?a:a&-2,n=n.child;n!==null;){var o=n.alternate,u=t,f=n,_=f.flags,R=(a&1)!==0;switch(f.tag){case 0:case 11:case 15:zi(u,f,a),Qo(4,f);break;case 1:if(zi(u,f,a),o=f,u=o.stateNode,typeof u.componentDidMount=="function")try{u.componentDidMount()}catch(ot){qe(o,o.return,ot)}if(o=f,u=o.updateQueue,u!==null){var B=o.stateNode;try{var Z=u.shared.hiddenCallbacks;if(Z!==null)for(u.shared.hiddenCallbacks=null,u=0;u<Z.length;u++)Dg(Z[u],B)}catch(ot){qe(o,o.return,ot)}}R&&_&64&&k0(f),ji(f,f.return);break;case 27:(a&2)!==0&&Y0(f);case 5:f.tag!==5&&f.tag!==27||q0(f),zi(u,f,a),R&&o===null&&_&4&&xh(f),ji(f,f.return);break;case 6:q0(f);break;case 26:B=f.stateNode,f.memoizedState!==null||B===null||wn||md(ll(B.ownerDocument),f.type,B),zi(u,f,a),R&&o===null&&_&4&&xh(f),ji(f,f.return);break;case 12:zi(u,f,a);break;case 31:zi(u,f,a),R&&_&4&&r_(u,f);break;case 13:zi(u,f,a),R&&_&4&&s_(u,f);break;case 22:f.memoizedState===null&&zi(u,f,a),ji(f,f.return);break;case 30:zi(u,f,a),ji(f,f.return);break;case 7:ji(f,f.return);default:zi(u,f,a)}n=n.sibling}}function Lh(t,n){var a=null;t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),t=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(t=n.memoizedState.cachePool.pool),t!==a&&(t!=null&&t.refCount++,a!=null&&Bo(a))}function Uh(t,n){t=null,n.alternate!==null&&(t=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==t&&(n.refCount++,t!=null&&Bo(t))}function bi(t,n,a,o){var u=(a&335544064)===a;if(n.subtreeFlags&(u?10262:10256))for(n=n.child;n!==null;)c_(t,n,a,o),n=n.sibling;else u&&J0(n)}function c_(t,n,a,o){var u=(a&335544064)===a;u&&n.alternate===null&&n.return!==null&&n.return.alternate!==null&&Nu(n);var f=n.flags;switch(n.tag){case 0:case 11:case 15:bi(t,n,a,o),f&2048&&Qo(9,n);break;case 1:bi(t,n,a,o);break;case 3:bi(t,n,a,o),u&&Nh&&(t=t.containerInfo,t=t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,t.style.viewTransitionName==="root"&&(t.style.viewTransitionName=""),t=t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName==="none"&&(t.style.viewTransitionName="")),f&2048&&(f=null,n.alternate!==null&&(f=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==f&&(n.refCount++,f!=null&&Bo(f)));break;case 12:if(f&2048){bi(t,n,a,o),f=n.stateNode;try{var _=n.memoizedProps,R=_.id,B=_.onPostCommit;typeof B=="function"&&B(R,n.alternate===null?"mount":"update",f.passiveEffectDuration,-0)}catch(Z){qe(n,n.return,Z)}}else bi(t,n,a,o);break;case 31:bi(t,n,a,o);break;case 13:bi(t,n,a,o);break;case 23:break;case 22:_=n.stateNode,R=n.alternate,n.memoizedState!==null?(u&&R!==null&&R.memoizedState===null&&Nu(R),_._visibility&2?bi(t,n,a,o):tl(t,n)):(u&&R!==null&&R.memoizedState!==null&&Nu(n),_._visibility&2?bi(t,n,a,o):(_._visibility|=2,Ls(t,n,a,o,(n.subtreeFlags&10256)!==0||!1))),f&2048&&Lh(R,n);break;case 24:bi(t,n,a,o),f&2048&&Uh(n.alternate,n);break;case 30:u&&(f=n.alternate,f!==null&&(Zi(f.child,!0),Zi(n.child,!0))),bi(t,n,a,o);break;default:bi(t,n,a,o)}}function Ls(t,n,a,o,u){for(u=u&&((n.subtreeFlags&10256)!==0||!1),n=n.child;n!==null;){var f=t,_=n,R=a,B=o,Z=_.flags;switch(_.tag){case 0:case 11:case 15:Ls(f,_,R,B,u),Qo(8,_);break;case 23:break;case 22:var ot=_.stateNode;_.memoizedState!==null?ot._visibility&2?Ls(f,_,R,B,u):tl(f,_):(ot._visibility|=2,Ls(f,_,R,B,u)),u&&Z&2048&&Lh(_.alternate,_);break;case 24:Ls(f,_,R,B,u),u&&Z&2048&&Uh(_.alternate,_);break;default:Ls(f,_,R,B,u)}n=n.sibling}}function tl(t,n){if(n.subtreeFlags&10256)for(n=n.child;n!==null;){var a=t,o=n,u=o.flags;switch(o.tag){case 22:tl(a,o),u&2048&&Lh(o.alternate,o);break;case 24:tl(a,o),u&2048&&Uh(o.alternate,o);break;default:tl(a,o)}n=n.sibling}}var kr=8192;function Xr(t,n,a){if(t.subtreeFlags&kr)for(t=t.child;t!==null;)f_(t,n,a),t=t.sibling}function f_(t,n,a){switch(t.tag){case 26:Xr(t,n,a),t.flags&kr&&(t.memoizedState!==null?kE(a,Ii,t.memoizedState,t.memoizedProps):(t=t.stateNode,(n&335544128)===n&&vv(a,t)));break;case 5:Xr(t,n,a),t.flags&kr&&(t=t.stateNode,(n&335544128)===n&&vv(a,t));break;case 3:case 4:var o=Ii;Ii=ll(t.stateNode.containerInfo),Xr(t,n,a),Ii=o;break;case 22:t.memoizedState===null&&(o=t.alternate,o!==null&&o.memoizedState!==null?(o=kr,kr=16777216,Xr(t,n,a),kr=o):Xr(t,n,a));break;case 30:if((t.flags&kr)!==0&&(o=t.memoizedProps.name,o!=null&&o!=="auto")){var u=t.stateNode;u.paired=null,ui===null&&(ui=new Map),ui.set(o,u)}Xr(t,n,a);break;default:Xr(t,n,a)}}function h_(t){var n=t.alternate;if(n!==null&&(t=n.child,t!==null)){n.child=null;do n=t.sibling,t.sibling=null,t=n;while(t!==null)}}function el(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var o=n[a];Dn=o,p_(o,t)}h_(t)}if(t.subtreeFlags&10256)for(t=t.child;t!==null;)d_(t),t=t.sibling}function d_(t){switch(t.tag){case 0:case 11:case 15:el(t),t.flags&2048&&tr(9,t,t.return);break;case 3:el(t);break;case 12:el(t);break;case 22:var n=t.stateNode;t.memoizedState!==null&&n._visibility&2&&(t.return===null||t.return.tag!==13)?(n._visibility&=-3,Uu(t)):el(t);break;default:el(t)}}function Uu(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var o=n[a];Dn=o,p_(o,t)}h_(t)}for(t=t.child;t!==null;){switch(n=t,n.tag){case 0:case 11:case 15:tr(8,n,n.return),Uu(n);break;case 22:a=n.stateNode,a._visibility&2&&(a._visibility&=-3,Uu(n));break;default:Uu(n)}t=t.sibling}}function p_(t,n){for(;Dn!==null;){var a=Dn;switch(a.tag){case 0:case 11:case 15:tr(8,a,n);break;case 23:case 22:if(a.memoizedState!==null&&a.memoizedState.cachePool!==null){var o=a.memoizedState.cachePool.pool;o!=null&&o.refCount++}break;case 24:Bo(a.memoizedState.cache)}if(o=a.child,o!==null)o.return=a,Dn=o;else t:for(a=t;Dn!==null;){o=Dn;var u=o.sibling,f=o.return;if(i_(o),o===a){Dn=null;break t}if(u!==null){u.return=f,Dn=u;break t}Dn=f}}}var BM={getCacheForType:function(t){var n=On(xn),a=n.data.get(t);return a===void 0&&(a=t(),n.data.set(t,a)),a},cacheSignal:function(){return On(xn).controller.signal}},FM=typeof WeakMap=="function"?WeakMap:Map,Be=0,Qe=null,Te=null,Ae=0,Xe=0,ci=null,nr=!1,Us=!1,Oh=!1,Ta=0,gn=0,ir=0,qr=0,Ou=0,fi=0,Os=0,nl=null,ti=null,Ph=!1,Pu=0,m_=0,Iu=1/0,zu=null,ar=null,cn=0,Bi=null,Wr=null,ta=0,Ih=0,zh=null,g_=null,Ps=null,Is=null,zs=null,il=0,Bu=null;function hi(){return(Be&2)!==0&&Ae!==0?Ae&-Ae:Mt.T!==null?Yh():Ao()}function __(){if(fi===0)if((Ae&536870912)===0||Me){var t=ri;ri<<=1,(ri&3932160)===0&&(ri=262144),fi=t}else fi=536870912;return t=Pn.current,t!==null&&(t.flags|=32),fi}function Bs(t,n){if(n!=null){var a=t.stateNode,o=a.ref;o===null&&(o=a.ref=Q_(pa(t.memoizedProps,a))),Is===null&&(Is=[]),Is.push(n.bind(null,o))}}function ei(t,n,a){(t===Qe&&(Xe===2||Xe===9)||t.cancelPendingCommit!==null)&&(Fs(t,0),rr(t,Ae,fi,!1)),Fa(t,a),((Be&2)===0||t!==Qe)&&(t===Qe&&((Be&2)===0&&(qr|=a),gn===4&&rr(t,Ae,fi,!1)),ea(t))}function v_(t,n,a){if((Be&6)!==0)throw Error(r(327));var o=!a&&(n&127)===0&&(n&t.expiredLanes)===0||Ba(t,n),u=o?VM(t,n):Fh(t,n,!0),f=o;do{if(u===0){Us&&!o&&rr(t,n,0,!1);break}else{if(a=t.current.alternate,f&&!HM(a)){u=Fh(t,n,!1),f=!1;continue}if(u===2){if(f=n,t.errorRecoveryDisabledLanes&f)var _=0;else _=t.pendingLanes&-536870913,_=_!==0?_:_&536870912?536870912:0;if(_!==0){n=_;t:{var R=t;u=nl;var B=R.current.memoizedState.isDehydrated;if(B&&(Fs(R,_).flags|=256),_=Fh(R,_,!1),_!==2&&_!==6){if(Oh&&!B){R.errorRecoveryDisabledLanes|=f,qr|=f,u=4;break t}f=ti,ti=u,f!==null&&(ti===null?ti=f:ti.push.apply(ti,f))}u=_}if(f=!1,u!==2)continue}}if(u===1){Fs(t,0),rr(t,n,0,!0);break}t:{switch(o=t,f=u,f){case 0:case 1:throw Error(r(345));case 4:if((n&4194048)!==n&&(n&62914560)!==n)break;case 6:rr(o,n,fi,!nr);break t;case 2:ti=null;break;case 3:case 5:break;default:throw Error(r(329))}if((n&62914560)===n&&(u=Pu+300-dt(),10<u)){if(rr(o,n,fi,!nr),ss(o,0,!0)!==0)break t;ta=n,o.timeoutHandle=ad(x_.bind(null,o,a,ti,zu,Ph,n,fi,qr,Os,nr,f,"Throttled",-0,0),u);break t}x_(o,a,ti,zu,Ph,n,fi,qr,Os,nr,f,null,-0,0)}}break}while(!0);ea(t)}function x_(t,n,a,o,u,f,_,R,B,Z,ot,vt,j,st){t.timeoutHandle=-1;var Ht=n.subtreeFlags,Qt=(f&335544064)===f;if(vt=null,(Qt||Ht&8192||(Ht&16785408)===16785408)&&(vt={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:qi},ui=null,f_(n,f,vt),Qt&&(Ht=vt,Qt=t.containerInfo,Qt=(Qt.nodeType===9?Qt:Qt.ownerDocument).__reactViewTransition,Qt!=null&&(Ht.count++,Ht.waitingForViewTransition=!0,Ht=fl.bind(Ht),Qt.finished.then(Ht,Ht))),Ht=(f&62914560)===f?Pu-dt():(f&4194048)===f?m_-dt():0,Ht=XE(vt,Ht),Ht!==null)){ta=f,t.cancelPendingCommit=Ht(R_.bind(null,t,n,f,a,o,u,_,R,B,Z,ot,vt,null,j,st)),rr(t,f,_,!Z);return}R_(t,n,f,a,o,u,_,R,B,Z,ot,vt)}function HM(t){for(var n=t;;){var a=n.tag;if((a===0||a===11||a===15)&&n.flags&16384&&(a=n.updateQueue,a!==null&&(a=a.stores,a!==null)))for(var o=0;o<a.length;o++){var u=a[o],f=u.getSnapshot;u=u.value;try{if(!oi(f(),u))return!1}catch{return!1}}if(a=n.child,n.subtreeFlags&16384&&a!==null)a.return=n,n=a;else{if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function rr(t,n,a,o){n=Mo(t,n),n&=~Ou,n&=~qr,t.suspendedLanes|=n,t.pingedLanes&=~n,o&&(t.warmLanes|=n),o=t.expirationTimes;for(var u=n;0<u;){var f=31-Yt(u),_=1<<f;o[f]=-1,u&=~_}a!==0&&Eo(t,a,n)}function Fu(){return(Be&6)===0?(al(0),!1):!0}function Bh(){if(Te!==null){if(Xe===0)var t=Te.return;else t=Te,va=Ur=null,Wf(t),bs=null,Go=0,t=Te;for(;t!==null;)V0(t.alternate,t),t=t.return;Te=null}}function Fs(t,n){var a=t.timeoutHandle;return a!==-1&&(t.timeoutHandle=-1,cE(a)),a=t.cancelPendingCommit,a!==null&&(t.cancelPendingCommit=null,a()),ta=0,Bh(),Qe=t,Te=a=ga(t.current,null),Ae=n,Xe=0,ci=null,nr=!1,Us=Ba(t,n),Oh=!1,Os=fi=Ou=qr=ir=gn=0,ti=nl=null,Ph=!1,Ta=Mo(t,n),Yl(),a}function S_(t,n){_e=null,Mt.H=vu,n===Ts||n===au?(n=Rg(),Xe=3):n===Uf?(n=Rg(),Xe=4):Xe=n===oh?8:n!==null&&typeof n=="object"&&typeof n.then=="function"?6:1,ci=n,Te===null&&(gn=1,xu(t,yi(n,t.current)))}function y_(){var t=Pn.current;return t===null?!0:(Ae&4194048)===Ae?Gn===null:(Ae&62914560)===Ae||(Ae&536870912)!==0?t===Gn:!1}function M_(){var t=Mt.H;return Mt.H=vu,t===null?vu:t}function E_(){var t=Mt.A;return Mt.A=BM,t}function Hu(){gn=4,nr||(Ae&4194048)!==Ae&&Pn.current!==null||(Us=!0),(ir&134217727)===0&&(qr&134217727)===0||Qe===null||rr(Qe,Ae,fi,!1)}function Fh(t,n,a){var o=Be;Be|=2;var u=M_(),f=E_();(Qe!==t||Ae!==n)&&(zu=null,Fs(t,n)),n=!1;var _=gn;t:do try{if(Xe!==0&&Te!==null){var R=Te,B=ci;switch(Xe){case 8:Bh(),_=6;break t;case 3:case 2:case 9:case 6:Pn.current===null&&(n=!0);var Z=Xe;if(Xe=0,ci=null,Hs(t,R,B,Z),a&&Us){_=0;break t}break;default:Z=Xe,Xe=0,ci=null,Hs(t,R,B,Z)}}GM(),_=gn;break}catch(ot){S_(t,ot)}while(!0);return n&&t.shellSuspendCounter++,va=Ur=null,Be=o,Mt.H=u,Mt.A=f,Te===null&&(Qe=null,Ae=0,Yl()),_}function GM(){for(;Te!==null;)T_(Te)}function VM(t,n){var a=Be;Be|=2;var o=M_(),u=E_();Qe!==t||Ae!==n?(zu=null,Iu=dt()+500,Fs(t,n)):Us=Ba(t,n);t:do try{if(Xe!==0&&Te!==null){n=Te;var f=ci;e:switch(Xe){case 1:Xe=0,ci=null,Hs(t,n,f,1);break;case 2:case 9:if(bg(f)){Xe=0,ci=null,b_(n);break}n=function(){Xe!==2&&Xe!==9||Qe!==t||(Xe=7),ea(t)},f.then(n,n);break t;case 3:Xe=7;break t;case 4:Xe=5;break t;case 7:bg(f)?(Xe=0,ci=null,b_(n)):(Xe=0,ci=null,Hs(t,n,f,7));break;case 5:var _=null;switch(Te.tag){case 26:_=Te.memoizedState;case 5:case 27:var R=Te;if(_?gv(_):R.stateNode.complete){Xe=0,ci=null;var B=R.sibling;if(B!==null)Te=B;else{var Z=R.return;Z!==null?(Te=Z,Gu(Z)):Te=null}break e}}Xe=0,ci=null,Hs(t,n,f,5);break;case 6:Xe=0,ci=null,Hs(t,n,f,6);break;case 8:Bh(),gn=6;break t;default:throw Error(r(462))}}kM();break}catch(ot){S_(t,ot)}while(!0);return va=Ur=null,Mt.H=o,Mt.A=u,Be=a,Te!==null?0:(Qe=null,Ae=0,Yl(),gn)}function kM(){for(;Te!==null&&!Lt();)T_(Te)}function T_(t){var n=H0(t.alternate,t,Ta);t.memoizedProps=t.pendingProps,n===null?Gu(t):Te=n}function b_(t){var n=t,a=n.alternate;switch(n.tag){case 15:case 0:n=U0(a,n,n.pendingProps,n.type,void 0,Ae);break;case 11:n=U0(a,n,n.pendingProps,n.type.render,n.ref,Ae);break;case 5:Wf(n);var o=n;o===Nn&&(Me?($l(o),o.tag===5&&o.stateNode!=null&&(tn=o.stateNode)):($l(o),Me=!0));default:V0(a,n),n=Te=pg(n,Ta),n=H0(a,n,Ta)}t.memoizedProps=t.pendingProps,n===null?Gu(t):Te=n}function Hs(t,n,a,o){va=Ur=null,Wf(n),bs=null,Go=0;var u=n.return;try{if(wM(t,u,n,a,Ae)){gn=1,xu(t,yi(a,t.current)),Te=null;return}}catch(f){if(u!==null)throw Te=u,f;gn=1,xu(t,yi(a,t.current)),Te=null;return}n.flags&32768?(Me||o===1?t=!0:Us||(Ae&536870912)!==0?t=!1:(nr=t=!0,(o===2||o===9||o===3||o===6)&&(o=Pn.current,o!==null&&o.tag===13&&(o.flags|=16384))),A_(n,t)):Gu(n)}function Gu(t){var n=t;do{if((n.flags&32768)!==0){A_(n,nr);return}t=n.return;var a=OM(n.alternate,n,Ta);if(a!==null){Te=a;return}if(n=n.sibling,n!==null){Te=n;return}Te=n=t}while(n!==null);gn===0&&(gn=5)}function A_(t,n){do{var a=PM(t.alternate,t);if(a!==null){a.flags&=32767,Te=a;return}if(a=t.return,a!==null&&(a.flags|=32768,a.subtreeFlags=0,a.deletions=null),!n&&(t=t.sibling,t!==null)){Te=t;return}Te=t=a}while(t!==null);gn=6,Te=null}function R_(t,n,a,o,u,f,_,R,B,Z,ot,vt){t.cancelPendingCommit=null;do Vu();while(cn!==0);if((Be&6)!==0)throw Error(r(327));if(n!==null){if(n===t.current)throw Error(r(177));t===Qe&&(Te=Qe=null,Ae=0),Wr=n,Bi=t,ta=a,zh=u,g_=o,XM(t,n,a,_,R,B,vt)}}function XM(t,n,a,o,u,f,_){var R=n.lanes|n.childLanes;if(Ih=R,R|=Sf,us(t,a,R,o,u,f),Is=null,(a&335544064)===a?(zs=vM(t),o=10262):(zs=null,o=10256),(n.subtreeFlags&o)!==0||(n.flags&o)!==0?(t.callbackNode=null,t.callbackPriority=0,ZM(mt,function(){return kh(),null})):(t.callbackNode=null,t.callbackPriority=0),Ru=!1,o=(n.flags&13878)!==0,(n.subtreeFlags&13878)!==0||o){o=Mt.T,Mt.T=null,u=Nt.p,Nt.p=2,f=Be,Be|=4;try{IM(t,n,a)}finally{Be=f,Nt.p=u,Mt.T=o}}cn=1,Ru?Ps=gE(_,t.containerInfo,zs,Hh,Gh,WM,Vh,kh,qM):(Hh(),Gh(),Vh())}function qM(t){if(cn!==0){var n=Bi.onRecoverableError;n(t,{componentStack:null})}}function WM(){cn===3&&(cn=0,u_(Wr,Bi),cn=4)}function Hh(){if(cn===1){cn=0;var t=Bi,n=Wr,a=ta,o=(n.flags&13878)!==0;if((n.subtreeFlags&13878)!==0||o){o=Mt.T,Mt.T=null;var u=Nt.p;Nt.p=2;var f=Be;Be|=4;try{$o=wu=!1,o_(n,t,a),a=ed;var _=ag(t.containerInfo),R=a.focusedElem,B=a.selectionRange;if(_!==R&&R&&R.ownerDocument&&ig(R.ownerDocument.documentElement,R)){if(B!==null&&mf(R)){var Z=B.start,ot=B.end;if(ot===void 0&&(ot=Z),"selectionStart"in R)R.selectionStart=Z,R.selectionEnd=Math.min(ot,R.value.length);else{var vt=R.ownerDocument||document,j=vt&&vt.defaultView||window;if(j.getSelection){var st=j.getSelection(),Ht=R.textContent.length,Qt=Math.min(B.start,Ht),ve=B.end===void 0?Qt:Math.min(B.end,Ht);!st.extend&&Qt>ve&&(_=ve,ve=Qt,Qt=_);var K=ng(R,Qt),k=ng(R,ve);if(K&&k&&(st.rangeCount!==1||st.anchorNode!==K.node||st.anchorOffset!==K.offset||st.focusNode!==k.node||st.focusOffset!==k.offset)){var tt=vt.createRange();tt.setStart(K.node,K.offset),st.removeAllRanges(),Qt>ve?(st.addRange(tt),st.extend(k.node,k.offset)):(tt.setEnd(k.node,k.offset),st.addRange(tt))}}}}for(vt=[],st=R;st=st.parentNode;)st.nodeType===1&&vt.push({element:st,left:st.scrollLeft,top:st.scrollTop});for(typeof R.focus=="function"&&R.focus(),R=0;R<vt.length;R++){var _t=vt[R];_t.element.scrollLeft=_t.left,_t.element.scrollTop=_t.top}}js=!!td,ed=td=null}finally{Be=f,Nt.p=u,Mt.T=o}}t.current=n,cn=2}}function Gh(){if(cn===2){cn=0;var t=Bi,n=Wr,a=(n.flags&8772)!==0;if((n.subtreeFlags&8772)!==0||a){a=Mt.T,Mt.T=null;var o=Nt.p;Nt.p=2;var u=Be;Be|=4;try{e_(t,n.alternate,n)}finally{Be=u,Nt.p=o,Mt.T=a}}cn=3}}function Vh(){if(cn===4||cn===3){cn=0;var t=Ps;Ps=null,It();var n=Bi,a=Wr,o=ta,u=g_,f=(o&335544064)===o?10262:10256;if((a.subtreeFlags&f)!==0||(a.flags&f)!==0?cn=5:(cn=0,Wr=Bi=null,C_(n,n.pendingLanes)),f=n.pendingLanes,f===0&&(ar=null),cs(o),a=a.stateNode,ae&&typeof ae.onCommitFiberRoot=="function")try{ae.onCommitFiberRoot(Jt,a,void 0,(a.current.flags&128)===128)}catch{}if(u!==null){a=Mt.T,f=Nt.p,Nt.p=2,Mt.T=null;try{for(var _=n.onRecoverableError,R=0;R<u.length;R++){var B=u[R];_(B.value,{componentStack:B.stack})}}finally{Mt.T=a,Nt.p=f}}if(u=Is,_=zs,zs=null,u!==null&&(Is=null,_===null&&(_=[]),t!==null))for(B=0;B<u.length;B++)a=(0,u[B])(_),a!==void 0&&t.finished.finally(a);(ta&3)!==0&&Vu(),ea(n),f=n.pendingLanes,(o&261930)!==0&&(f&42)!==0?n===Bu?il++:(il=0,Bu=n):(il=0,Bu=null),al(0)}}function C_(t,n){(t.pooledCacheLanes&=n)===0&&(n=t.pooledCache,n!=null&&(t.pooledCache=null,Bo(n)))}function Vu(){return Ps!==null&&(Ps.skipTransition(),Ps=null),Hh(),Gh(),Vh(),kh()}function kh(){if(cn!==5)return!1;var t=Bi,n=Ih;Ih=0;var a=cs(ta),o=Mt.T,u=Nt.p;try{Nt.p=32>a?32:a,Mt.T=null,a=zh,zh=null;var f=Bi,_=ta;if(cn=0,Wr=Bi=null,ta=0,(Be&6)!==0)throw Error(r(331));var R=Be;if(Be|=4,d_(f.current),c_(f,f.current,_,a),Be=R,al(0,!1),ae&&typeof ae.onPostCommitFiberRoot=="function")try{ae.onPostCommitFiberRoot(Jt,f)}catch{}return!0}finally{Nt.p=u,Mt.T=o,C_(t,n)}}function N_(t,n,a){n=yi(a,n),n=sh(t.stateNode,n,2),t=Za(t,n,2),t!==null&&(Fa(t,2),ea(t))}function qe(t,n,a){if(t.tag===3)N_(t,t,a);else for(;n!==null;){if(n.tag===3){N_(n,t,a);break}else if(n.tag===1){var o=n.stateNode;if(typeof n.type.getDerivedStateFromError=="function"||typeof o.componentDidCatch=="function"&&(ar===null||!ar.has(o))){t=yi(a,t),a=b0(2),o=Za(n,a,2),o!==null&&(A0(a,o,n,t),Fa(o,2),ea(o));break}}n=n.return}}function Xh(t,n,a){var o=t.pingCache;if(o===null){o=t.pingCache=new FM;var u=new Set;o.set(n,u)}else u=o.get(n),u===void 0&&(u=new Set,o.set(n,u));u.has(a)||(Oh=!0,u.add(a),t=YM.bind(null,t,n,a),n.then(t,t))}function YM(t,n,a){var o=t.pingCache;o!==null&&o.delete(n),t.pingedLanes|=t.suspendedLanes&a,t.warmLanes&=~a,Qe===t&&(Ae&a)===a&&((gn===4||gn===3&&(Ae&62914560)===Ae&&300>dt()-Pu)&&(Be&2)===0?Fs(t,0):Ou|=a,Os===Ae&&(Os=0)),ea(t)}function w_(t,n){n===0&&(n=os()),t=wr(t,n),t!==null&&(Fa(t,n),ea(t))}function jM(t){var n=t.memoizedState,a=0;n!==null&&(a=n.retryLane),w_(t,a)}function KM(t,n){var a=0;switch(t.tag){case 31:case 13:var o=t.stateNode,u=t.memoizedState;u!==null&&(a=u.retryLane);break;case 19:o=t.stateNode;break;case 22:o=t.stateNode._retryCache;break;default:throw Error(r(314))}o!==null&&o.delete(n),w_(t,a)}function ZM(t,n){return Rt(t,n)}var Gs=null,Vs=null,qh=!1,ku=!1,Wh=!1,sr=0;function ea(t){t!==Vs&&t.next===null&&(Vs===null?Gs=Vs=t:Vs=Vs.next=t),ku=!0,qh||(qh=!0,JM())}function al(t,n){if(!Wh&&ku){Wh=!0;do for(var a=!1,o=Gs;o!==null;){if(t!==0){var u=o.pendingLanes;if(u===0)var f=0;else{var _=o.suspendedLanes,R=o.pingedLanes;f=(1<<31-Yt(42|t)+1)-1,f&=u&~(_&~R),f=f&201326741?f&201326741|1:f?f|2:0}f!==0&&(a=!0,O_(o,f))}else f=Ae,f=ss(o,o===Qe?f:0,o.cancelPendingCommit!==null||o.timeoutHandle!==-1),(f&3)===0||Ba(o,f)||(a=!0,O_(o,f));o=o.next}while(a);Wh=!1}}function QM(){D_()}function D_(){ku=qh=!1;var t=0;sr!==0&&uE()&&(t=sr);for(var n=dt(),a=null,o=Gs;o!==null;){var u=o.next,f=L_(o,n);f===0?(o.next=null,a===null?Gs=u:a.next=u,u===null&&(Vs=a)):(a=o,(t!==0||(f&3)!==0)&&(ku=!0)),o=u}cn!==0&&cn!==5||al(t),sr!==0&&(sr=0)}function L_(t,n){for(var a=t.suspendedLanes,o=t.pingedLanes,u=t.expirationTimes,f=t.pendingLanes&-62914561;0<f;){var _=31-Yt(f),R=1<<_,B=u[_];B===-1?((R&a)===0||(R&o)!==0)&&(u[_]=fa(R,n)):B<=n&&(t.expiredLanes|=R),f&=~R}if(n=Qe,a=Ae,a=ss(t,t===n?a:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),o=t.callbackNode,a===0||t===n&&(Xe===2||Xe===9)||t.cancelPendingCommit!==null)return o!==null&&o!==null&&St(o),t.callbackNode=null,t.callbackPriority=0;if((a&3)===0||Ba(t,a)){if(n=a&-a,n===t.callbackPriority)return n;switch(o!==null&&St(o),cs(a)){case 2:case 8:a=H;break;case 32:a=mt;break;case 268435456:a=Ot;break;default:a=mt}return o=U_.bind(null,t),a=Rt(a,o),t.callbackPriority=n,t.callbackNode=a,n}return o!==null&&o!==null&&St(o),t.callbackPriority=2,t.callbackNode=null,2}function U_(t,n){if(cn!==0&&cn!==5)return t.callbackNode=null,t.callbackPriority=0,null;var a=t.callbackNode;if(Vu()&&t.callbackNode!==a)return null;var o=Ae;return o=ss(t,t===Qe?o:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),o===0?null:(v_(t,o,n),L_(t,dt()),t.callbackNode!=null&&t.callbackNode===a?U_.bind(null,t):null)}function O_(t,n){if(Vu())return null;v_(t,n,!0)}function JM(){fE(function(){(Be&6)!==0?Rt(Ut,QM):D_()})}function Yh(){if(sr===0){var t=Ir;t===0&&(t=on,on<<=1,(on&261888)===0&&(on=256)),sr=t}return sr}function P_(t){return t==null||typeof t=="symbol"||typeof t=="boolean"?null:typeof t=="function"?t:Fl(t)}function $M(t,n,a,o,u){if(n==="submit"&&a&&a.stateNode===u){var f=P_((u[Un]||null).action),_=o.submitter;_&&(n=(n=_[Un]||null)?P_(n.formAction):_.getAttribute("formAction"),n!==null&&(f=n,_=null));var R=new kl("action","action",null,o,u);t.push({event:R,listeners:[{instance:null,listener:function(){if(o.defaultPrevented){if(sr!==0){var B=new FormData(u,_);eh(a,{pending:!0,data:B,method:u.method,action:f},null,B)}}else typeof f=="function"&&(R.preventDefault(),B=new FormData(u,_),eh(a,{pending:!0,data:B,method:u.method,action:f},f,B))},currentTarget:u}]})}}for(var jh=0;jh<xf.length;jh++){var Kh=xf[jh],tE=Kh.toLowerCase(),eE=Kh[0].toUpperCase()+Kh.slice(1);Oi(tE,"on"+eE)}Oi(og,"onAnimationEnd"),Oi(lg,"onAnimationIteration"),Oi(ug,"onAnimationStart"),Oi("dblclick","onDoubleClick"),Oi("focusin","onFocus"),Oi("focusout","onBlur"),Oi(cM,"onTransitionRun"),Oi(fM,"onTransitionStart"),Oi(hM,"onTransitionCancel"),Oi(cg,"onTransitionEnd"),un("onMouseEnter",["mouseout","mouseover"]),un("onMouseLeave",["mouseout","mouseover"]),un("onPointerEnter",["pointerout","pointerover"]),un("onPointerLeave",["pointerout","pointerover"]),Ne("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),Ne("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),Ne("onBeforeInput",["compositionend","keypress","textInput","paste"]),Ne("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),Ne("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),Ne("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var rl="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),nE=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(rl));function I_(t,n){n=(n&4)!==0;for(var a=0;a<t.length;a++){var o=t[a],u=o.event;o=o.listeners;t:{var f=void 0;if(n)for(var _=o.length-1;0<=_;_--){var R=o[_],B=R.instance,Z=R.currentTarget;if(R=R.listener,B!==f&&u.isPropagationStopped())break t;f=R,u.currentTarget=Z;try{f(u)}catch(ot){Wl(ot)}u.currentTarget=null,f=B}else for(_=0;_<o.length;_++){if(R=o[_],B=R.instance,Z=R.currentTarget,R=R.listener,B!==f&&u.isPropagationStopped())break t;f=R,u.currentTarget=Z;try{f(u)}catch(ot){Wl(ot)}u.currentTarget=null,f=B}}}}function be(t,n){var a=n[V];a===void 0&&(a=n[V]=new Set);var o=t+"__bubble";a.has(o)||(z_(n,t,2,!1),a.add(o))}function Zh(t,n,a){var o=0;n&&(o|=4),z_(a,t,o,n)}var Xu="_reactListening"+Math.random().toString(36).slice(2);function Qh(t){if(!t[Xu]){t[Xu]=!0,ln.forEach(function(a){a!=="selectionchange"&&(nE.has(a)||Zh(a,!1,t),Zh(a,!0,t))});var n=t.nodeType===9?t:t.ownerDocument;n===null||n[Xu]||(n[Xu]=!0,Zh("selectionchange",!1,n))}}function z_(t,n,a,o){switch(Av(n)){case 2:var u=jE;break;case 8:u=KE;break;default:u=_d}a=u.bind(null,n,a,t),u=void 0,!rf||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(u=!0),o?u!==void 0?t.addEventListener(n,a,{capture:!0,passive:u}):t.addEventListener(n,a,!0):u!==void 0?t.addEventListener(n,a,{passive:u}):t.addEventListener(n,a,!1)}function Jh(t,n,a,o,u){var f=o;if((n&1)===0&&(n&2)===0&&o!==null)t:for(;;){if(o===null)return;var _=o.tag;if(_===3||_===4){var R=o.stateNode.containerInfo;if(R===u)break;if(_===4)for(_=o.return;_!==null;){var B=_.tag;if((B===3||B===4)&&_.stateNode.containerInfo===u)return;_=_.return}for(;R!==null;){if(_=Ft(R),_===null)return;if(B=_.tag,B===5||B===6||B===26||B===27){o=f=_;continue t}R=R.parentNode}}o=o.return}zm(function(){var Z=f,ot=nf(a),vt=[];t:{var j=fg.get(t);if(j!==void 0){var st=kl,Ht=t;switch(t){case"keypress":if(Gl(a)===0)break t;case"keydown":case"keyup":st=Hy;break;case"focusin":Ht="focus",st=uf;break;case"focusout":Ht="blur",st=uf;break;case"beforeblur":case"afterblur":st=uf;break;case"click":if(a.button===2)break t;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":st=Hm;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":st=Cy;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":st=qy;break;case og:case lg:case ug:st=Dy;break;case cg:st=Yy;break;case"scroll":case"scrollend":st=Ay;break;case"wheel":st=Ky;break;case"copy":case"cut":case"paste":st=Uy;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":st=Vm;break;case"submit":st=ky;break;case"toggle":case"beforetoggle":st=Qy}var Qt=(n&4)!==0,ve=!Qt&&(t==="scroll"||t==="scrollend"),K=Qt?j!==null?j+"Capture":null:j;Qt=[];for(var k=Z,tt;k!==null;){var _t=k;if(tt=_t.stateNode,_t=_t.tag,_t!==5&&_t!==26&&_t!==27||tt===null||K===null||(_t=Ro(k,K),_t!=null&&Qt.push(sl(k,_t,tt))),ve)break;k=k.return}0<Qt.length&&(j=new st(j,Ht,null,a,ot),vt.push({event:j,listeners:Qt}))}}if((n&7)===0){t:{if(st=t==="mouseover"||t==="pointerover",j=t==="mouseout"||t==="pointerout",st&&a!==ef&&(Ht=a.relatedTarget||a.fromElement)&&(Ft(Ht)||Ht[C]))break t;(j||st)&&(Ht=ot.window===ot?ot:(st=ot.ownerDocument)?st.defaultView||st.parentWindow:window,j?(st=a.relatedTarget||a.toElement,j=Z,st=st?Ft(st):null,st!==null&&(ve=c(st),Qt=st.tag,st!==ve||Qt!==5&&Qt!==27&&Qt!==6)&&(st=null)):(j=null,st=Z),j!==st&&(Qt=Hm,_t="onMouseLeave",K="onMouseEnter",k="mouse",(t==="pointerout"||t==="pointerover")&&(Qt=Vm,_t="onPointerLeave",K="onPointerEnter",k="pointer"),ve=j==null?Ht:se(j),tt=st==null?Ht:se(st),Ht=new Qt(_t,k+"leave",j,a,ot),Ht.target=ve,Ht.relatedTarget=tt,_t=null,Ft(ot)===Z&&(Qt=new Qt(K,k+"enter",st,a,ot),Qt.target=tt,Qt.relatedTarget=ve,_t=Qt),ve=_t,Qt=j&&st?I(j,st,iE):null,j!==null&&B_(vt,Ht,j,Qt,!1),st!==null&&ve!==null&&B_(vt,ve,st,Qt,!0)))}t:{if(j=Z?se(Z):window,st=j.nodeName&&j.nodeName.toLowerCase(),st==="select"||st==="input"&&j.type==="file")var jt=Zm;else if(jm(j))if(Qm)jt=oM;else{jt=rM;var Re=aM}else st=j.nodeName,!st||st.toLowerCase()!=="input"||j.type!=="checkbox"&&j.type!=="radio"?Z&&tf(Z.elementType)&&(jt=Zm):jt=sM;if(jt&&(jt=jt(t,Z))){Km(vt,jt,a,ot);break t}Re&&Re(t,j,Z)}switch(Re=Z?se(Z):window,t){case"focusin":(jm(Re)||Re.contentEditable==="true")&&(gs=Re,gf=Z,Po=null);break;case"focusout":Po=gf=gs=null;break;case"mousedown":_f=!0;break;case"contextmenu":case"mouseup":case"dragend":_f=!1,rg(vt,a,ot);break;case"selectionchange":if(uM)break;case"keydown":case"keyup":rg(vt,a,ot)}var te;if(ff)t:{switch(t){case"compositionstart":var oe="onCompositionStart";break t;case"compositionend":oe="onCompositionEnd";break t;case"compositionupdate":oe="onCompositionUpdate";break t}oe=void 0}else ms?Wm(t,a)&&(oe="onCompositionEnd"):t==="keydown"&&a.keyCode===229&&(oe="onCompositionStart");oe&&(km&&a.locale!=="ko"&&(ms||oe!=="onCompositionStart"?oe==="onCompositionEnd"&&ms&&(te=Bm()):(Ga=ot,sf="value"in Ga?Ga.value:Ga.textContent,ms=!0)),Re=qu(Z,oe),0<Re.length&&(oe=new Gm(oe,t,null,a,ot),vt.push({event:oe,listeners:Re}),te?oe.data=te:(te=Ym(a),te!==null&&(oe.data=te)))),(te=$y?tM(t,a):eM(t,a))&&(oe=qu(Z,"onBeforeInput"),0<oe.length&&(Re=new Gm("onBeforeInput","beforeinput",null,a,ot),vt.push({event:Re,listeners:oe}),Re.data=te)),$M(vt,t,Z,a,ot)}I_(vt,n)})}function sl(t,n,a){return{instance:t,listener:n,currentTarget:a}}function qu(t,n){for(var a=n+"Capture",o=[];t!==null;){var u=t,f=u.stateNode;if(u=u.tag,u!==5&&u!==26&&u!==27||f===null||(u=Ro(t,a),u!=null&&o.unshift(sl(t,u,f)),u=Ro(t,n),u!=null&&o.push(sl(t,u,f))),t.tag===3)return o;t=t.return}return[]}function iE(t){if(t===null)return null;do t=t.return;while(t&&t.tag!==5&&t.tag!==27);return t||null}function B_(t,n,a,o,u){for(var f=n._reactName,_=[];a!==null&&a!==o;){var R=a,B=R.alternate,Z=R.stateNode;if(R=R.tag,B!==null&&B===o)break;R!==5&&R!==26&&R!==27||Z===null||(B=Z,u?(Z=Ro(a,f),Z!=null&&_.unshift(sl(a,Z,B))):u||(Z=Ro(a,f),Z!=null&&_.push(sl(a,Z,B)))),a=a.return}_.length!==0&&t.push({event:n,listeners:_})}var aE=/\r\n?/g,rE=/\u0000|\uFFFD/g;function F_(t){return(typeof t=="string"?t:""+t).replace(aE,`
`).replace(rE,"")}function H_(t,n){return n=F_(n),F_(t)===n}function We(t,n,a,o,u,f){switch(a){case"children":if(typeof o=="string")n==="body"||n==="textarea"&&o===""||hs(t,o);else if(typeof o=="number"||typeof o=="bigint")n!=="body"&&hs(t,""+o);else return;break;case"className":_i(t,"class",o);break;case"tabIndex":_i(t,"tabindex",o);break;case"dir":case"role":case"viewBox":case"width":case"height":_i(t,a,o);break;case"style":Pm(t,o,f);return;case"data":if(n!=="object"){_i(t,"data",o);break}case"src":case"href":if(o===""&&(n!=="a"||a!=="href")){t.removeAttribute(a);break}if(o==null||typeof o=="function"||typeof o=="symbol"||typeof o=="boolean"){t.removeAttribute(a);break}o=Fl(o),t.setAttribute(a,o);break;case"action":case"formAction":if(typeof o=="function"){t.setAttribute(a,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof f=="function"&&(a==="formAction"?(n!=="input"&&We(t,n,"name",u.name,u,null),We(t,n,"formEncType",u.formEncType,u,null),We(t,n,"formMethod",u.formMethod,u,null),We(t,n,"formTarget",u.formTarget,u,null)):(We(t,n,"encType",u.encType,u,null),We(t,n,"method",u.method,u,null),We(t,n,"target",u.target,u,null)));if(o==null||typeof o=="symbol"||typeof o=="boolean"){t.removeAttribute(a);break}o=Fl(o),t.setAttribute(a,o);break;case"onClick":o!=null&&(t.onclick=qi);return;case"onScroll":o!=null&&be("scroll",t);return;case"onScrollEnd":o!=null&&be("scrollend",t);return;case"dangerouslySetInnerHTML":if(o!=null){if(typeof o!="object"||!("__html"in o))throw Error(r(61));if(a=o.__html,a!=null){if(u.children!=null)throw Error(r(60));f?.__html!==a&&(t.innerHTML=a)}}break;case"multiple":t.multiple=o&&typeof o!="function"&&typeof o!="symbol";break;case"muted":t.muted=o&&typeof o!="function"&&typeof o!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(o==null||typeof o=="function"||typeof o=="boolean"||typeof o=="symbol"){t.removeAttribute("xlink:href");break}a=Fl(o),t.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",a);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":o!=null&&typeof o!="function"&&typeof o!="symbol"?t.setAttribute(a,o):t.removeAttribute(a);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":o&&typeof o!="function"&&typeof o!="symbol"?t.setAttribute(a,""):t.removeAttribute(a);break;case"capture":case"download":o===!0?t.setAttribute(a,""):o!==!1&&o!=null&&typeof o!="function"&&typeof o!="symbol"?t.setAttribute(a,o):t.removeAttribute(a);break;case"cols":case"rows":case"size":case"span":o!=null&&typeof o!="function"&&typeof o!="symbol"&&!isNaN(o)&&1<=o?t.setAttribute(a,o):t.removeAttribute(a);break;case"rowSpan":case"start":o==null||typeof o=="function"||typeof o=="symbol"||isNaN(o)?t.removeAttribute(a):t.setAttribute(a,o);break;case"popover":be("beforetoggle",t),be("toggle",t),si(t,"popover",o);break;case"xlinkActuate":me(t,"http://www.w3.org/1999/xlink","xlink:actuate",o);break;case"xlinkArcrole":me(t,"http://www.w3.org/1999/xlink","xlink:arcrole",o);break;case"xlinkRole":me(t,"http://www.w3.org/1999/xlink","xlink:role",o);break;case"xlinkShow":me(t,"http://www.w3.org/1999/xlink","xlink:show",o);break;case"xlinkTitle":me(t,"http://www.w3.org/1999/xlink","xlink:title",o);break;case"xlinkType":me(t,"http://www.w3.org/1999/xlink","xlink:type",o);break;case"xmlBase":me(t,"http://www.w3.org/XML/1998/namespace","xml:base",o);break;case"xmlLang":me(t,"http://www.w3.org/XML/1998/namespace","xml:lang",o);break;case"xmlSpace":me(t,"http://www.w3.org/XML/1998/namespace","xml:space",o);break;case"is":si(t,"is",o);break;case"innerText":case"textContent":return;default:if(!(2<a.length)||a[0]!=="o"&&a[0]!=="O"||a[1]!=="n"&&a[1]!=="N")a=Ty.get(a)||a,si(t,a,o);else return}ue=!0}function $h(t,n,a,o,u,f){switch(a){case"style":Pm(t,o,f);return;case"dangerouslySetInnerHTML":if(o!=null){if(typeof o!="object"||!("__html"in o))throw Error(r(61));if(a=o.__html,a!=null){if(u.children!=null)throw Error(r(60));f?.__html!==a&&(t.innerHTML=a)}}break;case"children":if(typeof o=="string")hs(t,o);else if(typeof o=="number"||typeof o=="bigint")hs(t,""+o);else return;break;case"onScroll":o!=null&&be("scroll",t);return;case"onScrollEnd":o!=null&&be("scrollend",t);return;case"onClick":o!=null&&(t.onclick=qi);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:if(!ke.hasOwnProperty(a))t:{if(a[0]==="o"&&a[1]==="n"&&(u=a.endsWith("Capture"),f=a.slice(2,u?a.length-7:void 0),n=t[Un]||null,n=n!=null?n[a]:null,typeof n=="function"&&t.removeEventListener(f,n,u),typeof o=="function")){typeof n!="function"&&n!==null&&(a in t?t[a]=null:t.hasAttribute(a)&&t.removeAttribute(a)),t.addEventListener(f,o,u);break t}ue=!0,a in t?t[a]=o:o===!0?t.setAttribute(a,""):si(t,a,o)}return}ue=!0}function Bn(t,n,a){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":be("error",t),be("load",t);var o=!1,u=!1,f;for(f in a)if(a.hasOwnProperty(f)){var _=a[f];if(_!=null)switch(f){case"src":o=!0;break;case"srcSet":u=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(r(137,n));default:We(t,n,f,_,a,null)}}u&&We(t,n,"srcSet",a.srcSet,a,null),o&&We(t,n,"src",a.src,a,null);return;case"input":be("invalid",t);var R=f=_=u=null,B=null,Z=null;for(o in a)if(a.hasOwnProperty(o)){var ot=a[o];if(ot!=null)switch(o){case"name":u=ot;break;case"type":_=ot;break;case"checked":B=ot;break;case"defaultChecked":Z=ot;break;case"value":f=ot;break;case"defaultValue":R=ot;break;case"children":case"dangerouslySetInnerHTML":if(ot!=null)throw Error(r(137,n));break;default:We(t,n,o,ot,a,null)}}Dm(t,f,R,B,Z,_,u,!1);return;case"select":be("invalid",t),o=_=f=null;for(u in a)if(a.hasOwnProperty(u)&&(R=a[u],R!=null))switch(u){case"value":f=R;break;case"defaultValue":_=R;break;case"multiple":o=R;default:We(t,n,u,R,a,null)}n=f,a=_,t.multiple=!!o,n!=null?fs(t,!!o,n,!1):a!=null&&fs(t,!!o,a,!0);return;case"textarea":be("invalid",t),f=u=o=null;for(_ in a)if(a.hasOwnProperty(_)&&(R=a[_],R!=null))switch(_){case"value":o=R;break;case"defaultValue":u=R;break;case"children":f=R;break;case"dangerouslySetInnerHTML":if(R!=null)throw Error(r(91));break;default:We(t,n,_,R,a,null)}Um(t,o,u,f);return;case"option":for(B in a)a.hasOwnProperty(B)&&(o=a[B],o!=null)&&(B==="selected"?t.selected=o&&typeof o!="function"&&typeof o!="symbol":We(t,n,B,o,a,null));return;case"dialog":be("beforetoggle",t),be("toggle",t),be("cancel",t),be("close",t);break;case"iframe":case"object":be("load",t);break;case"video":case"audio":for(o=0;o<rl.length;o++)be(rl[o],t);break;case"image":be("error",t),be("load",t);break;case"details":be("toggle",t);break;case"embed":case"source":case"link":be("error",t),be("load",t);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(Z in a)if(a.hasOwnProperty(Z)&&(o=a[Z],o!=null))switch(Z){case"children":case"dangerouslySetInnerHTML":throw Error(r(137,n));default:We(t,n,Z,o,a,null)}return;default:if(tf(n)){for(ot in a)a.hasOwnProperty(ot)&&(o=a[ot],o!==void 0&&$h(t,n,ot,o,a,void 0));return}}for(R in a)a.hasOwnProperty(R)&&(o=a[R],o!=null&&We(t,n,R,o,a,null))}var sE={};function oE(t,n,a,o){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var u=null,f=null,_=null,R=null,B=null,Z=null,ot=null;for(st in a){var vt=a[st];if(a.hasOwnProperty(st)&&vt!=null)switch(st){case"checked":break;case"value":break;case"defaultValue":B=vt;default:o.hasOwnProperty(st)||We(t,n,st,null,o,vt)}}for(var j in o){var st=o[j];if(vt=a[j],o.hasOwnProperty(j)&&(st!=null||vt!=null))switch(j){case"type":st!==vt&&(ue=!0),f=st;break;case"name":st!==vt&&(ue=!0),u=st;break;case"checked":st!==vt&&(ue=!0),Z=st;break;case"defaultChecked":st!==vt&&(ue=!0),ot=st;break;case"value":st!==vt&&(ue=!0),_=st;break;case"defaultValue":st!==vt&&(ue=!0),R=st;break;case"children":case"dangerouslySetInnerHTML":if(st!=null)throw Error(r(137,n));break;default:st!==vt&&We(t,n,j,st,o,vt)}}Jc(t,_,R,B,Z,ot,f,u);return;case"select":st=_=R=j=null;for(f in a)if(B=a[f],a.hasOwnProperty(f)&&B!=null)switch(f){case"value":break;case"multiple":st=B;default:o.hasOwnProperty(f)||We(t,n,f,null,o,B)}for(u in o)if(f=o[u],B=a[u],o.hasOwnProperty(u)&&(f!=null||B!=null))switch(u){case"value":f!==B&&(ue=!0),j=f;break;case"defaultValue":f!==B&&(ue=!0),R=f;break;case"multiple":f!==B&&(ue=!0),_=f;default:f!==B&&We(t,n,u,f,o,B)}n=R,a=_,o=st,j!=null?fs(t,!!a,j,!1):!!o!=!!a&&(n!=null?fs(t,!!a,n,!0):fs(t,!!a,a?[]:"",!1));return;case"textarea":st=j=null;for(R in a)if(u=a[R],a.hasOwnProperty(R)&&u!=null&&!o.hasOwnProperty(R))switch(R){case"value":break;case"children":break;default:We(t,n,R,null,o,u)}for(_ in o)if(u=o[_],f=a[_],o.hasOwnProperty(_)&&(u!=null||f!=null))switch(_){case"value":u!==f&&(ue=!0),j=u;break;case"defaultValue":u!==f&&(ue=!0),st=u;break;case"children":break;case"dangerouslySetInnerHTML":if(u!=null)throw Error(r(91));break;default:u!==f&&We(t,n,_,u,o,f)}Lm(t,j,st);return;case"option":for(var Ht in a)j=a[Ht],a.hasOwnProperty(Ht)&&j!=null&&!o.hasOwnProperty(Ht)&&(Ht==="selected"?t.selected=!1:We(t,n,Ht,null,o,j));for(B in o)j=o[B],st=a[B],o.hasOwnProperty(B)&&j!==st&&(j!=null||st!=null)&&(B==="selected"?(j!==st&&(ue=!0),t.selected=j&&typeof j!="function"&&typeof j!="symbol"):We(t,n,B,j,o,st));return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var Qt in a)j=a[Qt],a.hasOwnProperty(Qt)&&j!=null&&!o.hasOwnProperty(Qt)&&We(t,n,Qt,null,o,j);for(Z in o)if(j=o[Z],st=a[Z],o.hasOwnProperty(Z)&&j!==st&&(j!=null||st!=null))switch(Z){case"children":case"dangerouslySetInnerHTML":if(j!=null)throw Error(r(137,n));break;default:We(t,n,Z,j,o,st)}return;default:if(tf(n)){for(var ve in a)j=a[ve],a.hasOwnProperty(ve)&&j!==void 0&&!o.hasOwnProperty(ve)&&$h(t,n,ve,void 0,o,j);for(ot in o)j=o[ot],st=a[ot],!o.hasOwnProperty(ot)||j===st||j===void 0&&st===void 0||$h(t,n,ot,j,o,st);return}}for(var K in a)j=a[K],a.hasOwnProperty(K)&&j!=null&&!o.hasOwnProperty(K)&&We(t,n,K,null,o,j);for(vt in o)j=o[vt],st=a[vt],!o.hasOwnProperty(vt)||j===st||j==null&&st==null||We(t,n,vt,j,o,st)}function G_(t){switch(t){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function lE(){if(typeof performance.getEntriesByType=="function"){for(var t=0,n=0,a=performance.getEntriesByType("resource"),o=0;o<a.length;o++){var u=a[o],f=u.transferSize,_=u.initiatorType,R=u.duration;if(f&&R&&G_(_)){for(_=0,R=u.responseEnd,o+=1;o<a.length;o++){var B=a[o],Z=B.startTime;if(Z>R)break;var ot=B.transferSize,vt=B.initiatorType;ot&&G_(vt)&&(B=B.responseEnd,_+=ot*(B<R?1:(R-Z)/(B-Z)))}if(--o,n+=8*(f+_)/(u.duration/1e3),t++,10<t)break}}if(0<t)return n/t/1e6}return navigator.connection&&(t=navigator.connection.downlink,typeof t=="number")?t:5}var td=null,ed=null;function ol(t){return t.nodeType===9?t:t.ownerDocument}function V_(t){switch(t){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function k_(t,n){if(t===0)switch(n){case"svg":return 1;case"math":return 2;default:return 0}return t===1&&n==="foreignObject"?0:t}function X_(t,n,a,o){return a=ol(a).createElement(t),a[Tn]=o,a[Un]=n,Bn(a,t,n),zt(a),a}function nd(t,n){return t==="textarea"||t==="noscript"||typeof n.children=="string"||typeof n.children=="number"||typeof n.children=="bigint"||typeof n.dangerouslySetInnerHTML=="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}var id=null;function uE(){var t=window.event;return t&&t.type==="popstate"?t===id?!1:(id=t,!0):(id=null,!1)}var ad=typeof setTimeout=="function"?setTimeout:void 0,cE=typeof clearTimeout=="function"?clearTimeout:void 0,q_=typeof Promise=="function"?Promise:void 0,W_=typeof requestAnimationFrame=="function"?requestAnimationFrame:ad,fE=typeof queueMicrotask=="function"?queueMicrotask:typeof q_<"u"?function(t){return q_.resolve(null).then(t).catch(hE)}:ad;function hE(t){setTimeout(function(){throw t})}function or(t){return t==="head"}function Y_(t,n){var a=n,o=0;do{var u=a.nextSibling;if(t.removeChild(a),u&&u.nodeType===8)if(a=u.data,a==="/$"||a==="/&"){if(o===0){t.removeChild(u),Ks(n);return}o--}else if(a==="$"||a==="$?"||a==="$~"||a==="$!"||a==="&")o++;else if(a==="html")hd(t.ownerDocument.documentElement);else if(a==="head"){a=t.ownerDocument.head,hd(a);for(var f=a.firstChild;f;){var _=f.nextSibling,R=f.nodeName;f[wt]||R==="SCRIPT"||R==="STYLE"||R==="LINK"&&f.rel.toLowerCase()==="stylesheet"||a.removeChild(f),f=_}}else a==="body"&&hd(t.ownerDocument.body);a=u}while(a);Ks(n)}function j_(t,n){var a=t;t=0;do{var o=a.nextSibling;if(a.nodeType===1?n?(a._stashedDisplay=a.style.display,a.style.display="none"):(a.style.display=a._stashedDisplay||"",a.getAttribute("style")===""&&a.removeAttribute("style")):a.nodeType===3&&(n?(a._stashedText=a.nodeValue,a.nodeValue=""):a.nodeValue=a._stashedText||""),o&&o.nodeType===8)if(a=o.data,a==="/$"){if(t===0)break;t--}else a!=="$"&&a!=="$?"&&a!=="$~"&&a!=="$!"||t++;a=o}while(a)}function K_(t,n,a){if(n=CSS.escape(n)!==n?"r-"+btoa(n).replace(/=/g,""):n,t.style.viewTransitionName=n,a!=null&&(t.style.viewTransitionClass=a),a=getComputedStyle(t),a.display==="inline"){if(n=t.getClientRects(),n.length===1)var o=1;else for(var u=o=0;u<n.length;u++){var f=n[u];0<f.width&&0<f.height&&o++}o===1&&(t=t.style,t.display=n.length===1?"inline-block":"block",t.marginTop="-"+a.paddingTop,t.marginBottom="-"+a.paddingBottom)}}function Z_(t,n){t=t.style,n=n.style;var a=n!=null?n.hasOwnProperty("viewTransitionName")?n.viewTransitionName:n.hasOwnProperty("view-transition-name")?n["view-transition-name"]:null:null;t.viewTransitionName=a==null||typeof a=="boolean"?"":(""+a).trim(),a=n!=null?n.hasOwnProperty("viewTransitionClass")?n.viewTransitionClass:n.hasOwnProperty("view-transition-class")?n["view-transition-class"]:null:null,t.viewTransitionClass=a==null||typeof a=="boolean"?"":(""+a).trim(),t.display==="inline-block"&&(n==null?t.display=t.margin="":(a=n.display,t.display=a==null||typeof a=="boolean"?"":a,a=n.margin,a!=null?t.margin=a:(a=n.hasOwnProperty("marginTop")?n.marginTop:n["margin-top"],t.marginTop=a==null||typeof a=="boolean"?"":a,n=n.hasOwnProperty("marginBottom")?n.marginBottom:n["margin-bottom"],t.marginBottom=n==null||typeof n=="boolean"?"":n)))}function dE(t,n,a){return a=a.ownerDocument.defaultView,{rect:t,abs:n.position==="absolute"||n.position==="fixed",clip:n.clipPath!=="none"||n.overflow!=="visible"||n.filter!=="none"||n.mask!=="none"||n.mask!=="none"||n.borderRadius!=="0px",view:0<=t.bottom&&0<=t.right&&t.top<=a.innerHeight&&t.left<=a.innerWidth}}function rd(t){var n=t.getBoundingClientRect(),a=getComputedStyle(t);return dE(n,a,t)}function pE(t){return t.documentElement.clientHeight}function mE(t){this.addEventListener("load",t),this.addEventListener("error",t)}function gE(t,n,a,o,u,f,_,R,B){var Z=n.nodeType===9?n:n.ownerDocument;try{var ot=Z.startViewTransition({update:function(){var j=Z.defaultView,st=j.navigation&&j.navigation.transition,Ht=Z.fonts.status;o();var Qt=[];if(Ht==="loaded"&&(pE(Z),Z.fonts.status==="loading"&&Qt.push(Z.fonts.ready)),Ht=Qt.length,t!==null)for(var ve=t.suspenseyImages,K=0,k=0;k<ve.length;k++){var tt=ve[k];if(!tt.complete){var _t=tt.getBoundingClientRect();if(0<_t.bottom&&0<_t.right&&_t.top<j.innerHeight&&_t.left<j.innerWidth){if(K+=_v(tt),K>ju){Qt.length=Ht;break}tt=new Promise(mE.bind(tt)),Qt.push(tt)}}}if(0<Qt.length)return j=Promise.race([Promise.all(Qt),new Promise(function(jt){return setTimeout(jt,500)})]).then(u,u),(st?Promise.allSettled([st.finished,j]):j).then(f,f);if(u(),st)return st.finished.then(f,f);f()},types:a});Z.__reactViewTransition=ot;var vt=[];return ot.ready.then(function(){for(var j=Z.documentElement.getAnimations({subtree:!0}),st=0;st<j.length;st++){var Ht=j[st],Qt=Ht.effect,ve=Qt.pseudoElement;if(ve!=null&&ve.startsWith("::view-transition")){vt.push(Ht),Ht=Qt.getKeyframes();for(var K=ve=void 0,k=!0,tt=0;tt<Ht.length;tt++){var _t=Ht[tt],jt=_t.width;if(ve===void 0)ve=jt;else if(ve!==jt){k=!1;break}if(jt=_t.height,K===void 0)K=jt;else if(K!==jt){k=!1;break}delete _t.width,delete _t.height,_t.transform==="none"&&delete _t.transform}k&&ve!==void 0&&K!==void 0&&(Qt.setKeyframes(Ht),k=getComputedStyle(Qt.target,Qt.pseudoElement),k.width!==ve||k.height!==K)&&(k=Ht[0],k.width=ve,k.height=K,k=Ht[Ht.length-1],k.width=ve,k.height=K,Qt.setKeyframes(Ht))}}_()},function(j){Z.__reactViewTransition===ot&&(Z.__reactViewTransition=null);try{typeof j=="object"&&j!==null&&j.name==="InvalidStateError"&&(j.message==="View transition was skipped because document visibility state is hidden."||j.message==="Skipping view transition because document visibility state has become hidden."||j.message==="Skipping view transition because viewport size changed."||j.message==="Transition was aborted because of invalid state")&&(j=null),j!==null&&B(j)}finally{o(),u(),_()}}),ot.finished.finally(function(){for(var j=0;j<vt.length;j++)vt[j].cancel();Z.__reactViewTransition===ot&&(Z.__reactViewTransition=null),R()}),ot}catch{return o(),u(),_(),null}}function Yr(t,n){this._scope=document.documentElement,this._selector="::view-transition-"+t+"("+n+")"}Yr.prototype.animate=function(t,n){return n=typeof n=="number"?{duration:n}:E({},n),n.pseudoElement=this._selector,this._scope.animate(t,n)},Yr.prototype.getAnimations=function(){for(var t=this._scope,n=this._selector,a=t.getAnimations({subtree:!0}),o=[],u=0;u<a.length;u++){var f=a[u].effect;f!==null&&f.target===t&&f.pseudoElement===n&&o.push(a[u])}return o},Yr.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function Q_(t){return{name:t,group:new Yr("group",t),imagePair:new Yr("image-pair",t),old:new Yr("old",t),new:new Yr("new",t)}}function di(t){this._fragmentFiber=t,this._observers=this._eventListeners=null}di.prototype.addEventListener=function(t,n,a){var o=null,u=null;if(!(a!=null&&typeof a!="boolean"&&(o=a.signal||null,o!==null&&o.aborted))){this._eventListeners===null&&(this._eventListeners=[]);var f=this._eventListeners;if($_(f,t,n,a)===-1){var _=this,R=n;a!=null&&typeof a!="boolean"&&a.once===!0&&(R=function(B){_.removeEventListener(t,n,a),typeof n=="function"?n.call(this,B):n.handleEvent(B)}),o!==null&&(u=_.removeEventListener.bind(_,t,n,a),o.addEventListener("abort",u,{once:!0}),u=o.removeEventListener.bind(o,"abort",u)),o=ks(a),f.push({type:t,listener:n,optionsOrUseCapture:a,attachedListener:R,cleanup:u}),g(this._fragmentFiber.child,!1,_E,t,R,o)}this._eventListeners=f}};function _E(t,n,a,o){return x(t).addEventListener(n,a,o),!1}di.prototype.removeEventListener=function(t,n,a){var o=this._eventListeners;if(o!==null&&(n=$_(o,t,n,a),n!==-1)){var u=o[n];a=u.attachedListener;var f=u.cleanup;u=ks(u.optionsOrUseCapture),g(this._fragmentFiber.child,!1,vE,t,a,u),o.splice(n,1),f!==null&&f()}};function vE(t,n,a,o){return x(t).removeEventListener(n,a,o),!1}function ks(t){return t!=null&&typeof t!="boolean"&&(t.once===!0||t.signal instanceof AbortSignal)?{capture:t.capture,passive:t.passive}:t}function J_(t){return t==null?"c=0":typeof t=="boolean"?"c="+(t?"1":"0"):"c="+(t.capture?"1":"0")}function $_(t,n,a,o){if(t.length===0)return-1;o=J_(o);for(var u=0;u<t.length;u++){var f=t[u];if(f.type===n&&f.listener===a&&J_(f.optionsOrUseCapture)===o)return u}return-1}di.prototype.dispatchEvent=function(t){var n=v(this._fragmentFiber);if(n===null)return!0;n=x(n);var a=this._eventListeners;if(a!==null&&0<a.length||!t.bubbles){var o=n.nodeType===9?n.createComment(""):document.createTextNode("");if(a)for(var u=0;u<a.length;u++){var f=a[u];o.addEventListener(f.type,f.attachedListener,ks(f.optionsOrUseCapture))}if(n.appendChild(o),t=o.dispatchEvent(t),a)for(u=0;u<a.length;u++)f=a[u],o.removeEventListener(f.type,f.attachedListener,ks(f.optionsOrUseCapture));return n.removeChild(o),t}return n.dispatchEvent(t)},di.prototype.focus=function(t){g(this._fragmentFiber.child,!0,tv,t,void 0,void 0)};function tv(t,n){return t.tag===6?!1:(t=x(t),wE(t,n))}di.prototype.focusLast=function(t){var n=[];g(this._fragmentFiber.child,!0,sd,n,void 0,void 0);for(var a=n.length-1;0<=a&&!tv(n[a],t);a--);};function sd(t,n){return n.push(t),!1}di.prototype.blur=function(){var t=v(this._fragmentFiber);t!==null&&(t=x(t),t=ol(t).activeElement,t!==null&&g(this._fragmentFiber.child,!1,xE,t,void 0,void 0))};function xE(t,n){return t.tag===6?!1:(t=x(t),t===n||t.contains(n)?(n.blur(),!0):!1)}di.prototype.observeUsing=function(t){this._observers===null&&(this._observers=new Set),this._observers.add(t),g(this._fragmentFiber.child,!1,SE,t,void 0,void 0)};function SE(t,n){return t.tag===6||(t=x(t),n.observe(t)),!1}di.prototype.unobserveUsing=function(t){var n=this._observers;if(n!==null&&n.has(t)){n.delete(t),g(this._fragmentFiber.child,!1,yE,t,void 0,void 0);for(var a=n=0;a<Fi.length;a++){var o=Fi[a];o.fragmentInstance===this&&o.observer===t?t.unobserve(o.instance):Fi[n++]=o}Fi.length=n}};function yE(t,n){return t.tag===6||(t=x(t),n.unobserve(t)),!1}var Fi=[],od=!1;function ME(t,n,a){Fi.push({fragmentInstance:t,observer:n,instance:a}),od||(od=!0,DE(function(){od=!1;var o=Fi;Fi=[];for(var u=0;u<o.length;u++){var f=o[u];f.observer.unobserve(f.instance)}}))}di.prototype.getClientRects=function(){var t=[];return g(this._fragmentFiber.child,!1,EE,t,void 0,void 0),t};function EE(t,n){if(t.tag===6){t=t.stateNode;var a=t.ownerDocument.createRange();a.selectNodeContents(t),n.push.apply(n,a.getClientRects())}else t=x(t),n.push.apply(n,t.getClientRects());return!1}di.prototype.getRootNode=function(t){var n=v(this._fragmentFiber);return n===null?this:x(n).getRootNode(t)},di.prototype.compareDocumentPosition=function(t){var n=v(this._fragmentFiber);if(n===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var a=[];g(this._fragmentFiber.child,!1,sd,a,void 0,void 0);var o=x(n);if(a.length===0){if(a=o,M(this._fragmentFiber)){t:{for(n=this._fragmentFiber.return;n!==null;){if(n.tag===4){n=n.stateNode.containerInfo;break t}if(n.tag===3||n.tag===5||n.tag===27)break;n=n.return}n=null}n!=null&&(a=n)}n=this._fragmentFiber;var u=o=a.compareDocumentPosition(t);return a===t?u=Node.DOCUMENT_POSITION_CONTAINS:o&Node.DOCUMENT_POSITION_CONTAINED_BY&&(a=b(n)[1],a===null?u=Node.DOCUMENT_POSITION_PRECEDING:(t=x(a).compareDocumentPosition(t),u=t===0||t&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),u|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}n=x(a[0]),u=x(a[a.length-1]);var f=M(this._fragmentFiber)?n.parentElement:o;if(f==null)return Node.DOCUMENT_POSITION_DISCONNECTED;o=f.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_CONTAINED_BY,f=f.compareDocumentPosition(u)&Node.DOCUMENT_POSITION_CONTAINED_BY;var _=n.compareDocumentPosition(t),R=u.compareDocumentPosition(t),B=_&Node.DOCUMENT_POSITION_CONTAINED_BY||R&Node.DOCUMENT_POSITION_CONTAINED_BY;return R=o&&f&&_&Node.DOCUMENT_POSITION_FOLLOWING&&R&Node.DOCUMENT_POSITION_PRECEDING,n=o&&n===t||f&&u===t||B||R?Node.DOCUMENT_POSITION_CONTAINED_BY:!o&&n===t||!f&&u===t?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:_,n&Node.DOCUMENT_POSITION_DISCONNECTED||n&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||TE(n,this._fragmentFiber,a[0],a[a.length-1],t)?n:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function TE(t,n,a,o,u){var f=Ft(u);if(t&Node.DOCUMENT_POSITION_CONTAINED_BY){if(a=!!f)t:{for(;f!==null;){if(f.tag===7&&(f===n||f.alternate===n)){a=!0;break t}f=f.return}a=!1}return a}if(t&Node.DOCUMENT_POSITION_CONTAINS){if(f===null)return f=u.ownerDocument,u===f||u===f.documentElement||u===f.body;t:{for(f=n,n=v(n);f!==null;){if(!(f.tag!==5&&f.tag!==3&&f.tag!==27||f!==n&&f.alternate!==n)){f=!0;break t}f=f.return}f=!1}return f}return t&Node.DOCUMENT_POSITION_PRECEDING?((n=!!f)&&!(n=f===a)&&(n=I(a,f,z),n===null?n=!1:(g(n,!0,P,f,a),f=y,y=null,n=f!==null)),n):t&Node.DOCUMENT_POSITION_FOLLOWING?((n=!!f)&&!(n=f===o)&&(n=I(o,f,z),n===null?n=!1:(g(n,!0,U,f,o),f=y,w=y=null,n=f!==null)),n):!1}function ev(t,n){var a=t.ownerDocument.createRange();a.selectNodeContents(t),t=a.getBoundingClientRect(),window.scrollTo(window.scrollX+t.left,n?window.scrollY+t.top:window.scrollY+t.bottom-window.innerHeight)}di.prototype.scrollIntoView=function(t){if(typeof t=="object")throw Error(r(566));var n=[];g(this._fragmentFiber.child,!1,sd,n,void 0,void 0);var a=t!==!1;if(n.length===0){var o=b(this._fragmentFiber);if(o=a?o[1]||o[0]||v(this._fragmentFiber):o[0]||o[1],o===null)return;if(o.tag===6){t=x(o),ev(t,a);return}if(o=x(o),o.nodeType!==9){if(o.nodeType===11){a="host"in o?o.host:null,a!==null&&a.scrollIntoView(t);return}o.scrollIntoView(t)}}for(o=a?n.length-1:0;o!==(a?-1:n.length);){var u=n[o];u.tag===6?(u=x(u),ev(u,a)):x(u).scrollIntoView(t),o+=a?-1:1}};function bE(t,n){return t=x(t),nv(t,n),!1}function nv(t,n){t.reactFragments==null&&(t.reactFragments=new Set),t.reactFragments.add(n)}function iv(t,n){var a=n._eventListeners;if(a!==null)for(var o=0;o<a.length;o++){var u=a[o];t.addEventListener(u.type,u.attachedListener,ks(u.optionsOrUseCapture))}t.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){for(var _=0,R=0;R<Fi.length;R++){var B=Fi[R];(B.fragmentInstance!==n||B.observer!==f||B.instance!==t)&&(Fi[_++]=B)}Fi.length=_,f.observe(t)}),nv(t,n))}function AE(t,n){var a=n._eventListeners;if(a!==null)for(var o=0;o<a.length;o++){var u=a[o];t.removeEventListener(u.type,u.attachedListener,ks(u.optionsOrUseCapture))}t.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){typeof f.rootMargin=="string"?ME(n,f,t):f.unobserve(t)}),t.reactFragments!=null&&t.reactFragments.delete(n))}function ld(t){var n=t.firstChild;for(n&&n.nodeType===10&&(n=n.nextSibling);n;){var a=n;switch(n=n.nextSibling,a.nodeName){case"HTML":case"HEAD":case"BODY":ld(a),Dt(a);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(a.rel.toLowerCase()==="stylesheet")continue}t.removeChild(a)}}function RE(t,n,a,o){for(;t.nodeType===1;){var u=a;if(t.nodeName.toLowerCase()!==n.toLowerCase()){if(!o&&(t.nodeName!=="INPUT"||t.type!=="hidden"))break}else if(o){if(!t[wt])switch(n){case"meta":if(!t.hasAttribute("itemprop"))break;return t;case"link":if(f=t.getAttribute("rel"),f==="stylesheet"&&t.hasAttribute("data-precedence"))break;if(f!==u.rel||t.getAttribute("href")!==(u.href==null||u.href===""?null:u.href)||t.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin)||t.getAttribute("title")!==(u.title==null?null:u.title))break;return t;case"style":if(t.hasAttribute("data-precedence"))break;return t;case"script":if(f=t.getAttribute("src"),(f!==(u.src==null?null:u.src)||t.getAttribute("type")!==(u.type==null?null:u.type)||t.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin))&&f&&t.hasAttribute("async")&&!t.hasAttribute("itemprop"))break;return t;default:return t}}else if(n==="input"&&t.type==="hidden"){var f=u.name==null?null:""+u.name;if(u.type==="hidden"&&t.getAttribute("name")===f)return t}else return t;if(t=Ai(t.nextSibling),t===null)break}return null}function CE(t,n,a){if(n==="")return null;for(;t.nodeType!==3;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!a||(t=Ai(t.nextSibling),t===null))return null;return t}function av(t,n){for(;t.nodeType!==8;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!n||(t=Ai(t.nextSibling),t===null))return null;return t}function ud(t){return t.data==="$?"||t.data==="$~"}function cd(t){return t.data==="$!"||t.data==="$?"&&t.ownerDocument.readyState!=="loading"}function NE(t,n){var a=t.ownerDocument;if(t.data==="$~")t._reactRetry=n;else if(t.data!=="$?"||a.readyState!=="loading")n();else{var o=function(){n(),a.removeEventListener("DOMContentLoaded",o)};a.addEventListener("DOMContentLoaded",o),t._reactRetry=o}}function Ai(t){for(;t!=null;t=t.nextSibling){var n=t.nodeType;if(n===1||n===3)break;if(n===8){if(n=t.data,n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"||n==="F!"||n==="F")break;if(n==="/$"||n==="/&")return null}}return t}var fd=null;function rv(t){t=t.nextSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="/$"||a==="/&"){if(n===0)return Ai(t.nextSibling);n--}else a!=="$"&&a!=="$!"&&a!=="$?"&&a!=="$~"&&a!=="&"||n++}t=t.nextSibling}return null}function sv(t){t=t.previousSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="$"||a==="$!"||a==="$?"||a==="$~"||a==="&"){if(n===0)return t;n--}else a!=="/$"&&a!=="/&"||n++}t=t.previousSibling}return null}function wE(t,n){function a(){o=!0}if(t.ownerDocument.activeElement===t)return!0;var o=!1;try{t.ownerDocument.addEventListener("focus",a,!0),(t.focus||HTMLElement.prototype.focus).call(t,n)}finally{t.ownerDocument.removeEventListener("focus",a,!0)}return o}function DE(t){W_(function(){W_(function(n){return t(n)})})}function ov(t,n,a){switch(n=ol(a),t){case"html":if(t=n.documentElement,!t)throw Error(r(452));return t;case"head":if(t=n.head,!t)throw Error(r(453));return t;case"body":if(t=n.body,!t)throw Error(r(454));return t;default:throw Error(r(451))}}function lv(t,n,a){for(var o in a){var u=a[o];a.hasOwnProperty(o)&&u!=null&&We(t,n,o,null,sE,u)}a.dangerouslySetInnerHTML!=null&&(t.textContent=""),t.onclick===qi&&(t.onclick=null),Dt(t)}function hd(t){for(var n=t.attributes;n.length;)t.removeAttributeNode(n[0]);Dt(t)}var Ri=new Map,uv=new Set;function ll(t){if(typeof t.getRootNode=="function"){var n=t.getRootNode();if(n.nodeType===9||n.nodeType===11)return n}return t.nodeType===9?t:t.ownerDocument}var ba=Nt.d;Nt.d={f:LE,r:UE,D:OE,C:PE,L:IE,m:zE,X:FE,S:BE,M:HE};function LE(){var t=ba.f(),n=Fu();return t||n}function UE(t){var n=Kt(t);n!==null&&n.tag===5&&n.type==="form"?f0(n):ba.r(t)}var Xs=typeof document>"u"?null:document;function cv(t,n,a){var o=Xs;if(o&&typeof n=="string"&&n){var u=xi(n);u='link[rel="'+t+'"][href="'+u+'"]',typeof a=="string"&&(u+='[crossorigin="'+a+'"]'),uv.has(u)||(uv.add(u),t={rel:t,crossOrigin:a,href:n},o.querySelector(u)===null&&(n=o.createElement("link"),Bn(n,"link",t),zt(n),o.head.appendChild(n)))}}function OE(t){ba.D(t),cv("dns-prefetch",t,null)}function PE(t,n){ba.C(t,n),cv("preconnect",t,n)}function IE(t,n,a){ba.L(t,n,a);var o=Xs;if(o&&t&&n){var u='link[rel="preload"][as="'+xi(n)+'"]';n==="image"&&a&&a.imageSrcSet?(u+='[imagesrcset="'+xi(a.imageSrcSet)+'"]',typeof a.imageSizes=="string"&&(u+='[imagesizes="'+xi(a.imageSizes)+'"]')):u+='[href="'+xi(t)+'"]';var f=u;switch(n){case"style":f=qs(t);break;case"script":f=Ws(t)}if(!(Ri.has(f)||(t=E({rel:"preload",href:n==="image"&&a&&a.imageSrcSet?void 0:t,as:n},a),Ri.set(f,t),o.querySelector(u)!==null||n==="style"&&o.querySelector(ul(f))||n==="script"&&o.querySelector(cl(f))))){var _=o.createElement("link");Bn(_,"link",t),n==="style"&&(_[Wt]=!0,_.onload=_.onerror=function(){ye(_)}),zt(_),o.head.appendChild(_)}}}function zE(t,n){ba.m(t,n);var a=Xs;if(a&&t){var o=n&&typeof n.as=="string"?n.as:"script",u='link[rel="modulepreload"][as="'+xi(o)+'"][href="'+xi(t)+'"]',f=u;switch(o){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":f=Ws(t)}if(!Ri.has(f)&&(t=E({rel:"modulepreload",href:t},n),Ri.set(f,t),a.querySelector(u)===null)){switch(o){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(a.querySelector(cl(f)))return}o=a.createElement("link"),Bn(o,"link",t),zt(o),a.head.appendChild(o)}}}function BE(t,n,a){ba.S(t,n,a);var o=Xs;if(o&&t){var u=pe(o).hoistableStyles,f=qs(t);n=n||"default";var _=u.get(f);if(!_){var R={loading:0,preload:null};if(_=o.querySelector(ul(f)))R.loading=5;else{t=E({rel:"stylesheet",href:t,"data-precedence":n},a),(a=Ri.get(f))&&dd(t,a);var B=_=o.createElement("link");zt(B),Bn(B,"link",t),B._p=new Promise(function(Z,ot){B.onload=Z,B.onerror=ot}),B.addEventListener("load",function(){R.loading|=1}),B.addEventListener("error",function(){R.loading|=2}),R.loading|=4,Wu(_,n,o)}_={type:"stylesheet",instance:_,count:1,state:R},u.set(f,_)}}}function FE(t,n){ba.X(t,n);var a=Xs;if(a&&t){var o=pe(a).hoistableScripts,u=Ws(t),f=o.get(u);f||(f=a.querySelector(cl(u)),f||(t=E({src:t,async:!0},n),(n=Ri.get(u))&&pd(t,n),f=a.createElement("script"),zt(f),Bn(f,"link",t),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},o.set(u,f))}}function HE(t,n){ba.M(t,n);var a=Xs;if(a&&t){var o=pe(a).hoistableScripts,u=Ws(t),f=o.get(u);f||(f=a.querySelector(cl(u)),f||(t=E({src:t,async:!0,type:"module"},n),(n=Ri.get(u))&&pd(t,n),f=a.createElement("script"),zt(f),Bn(f,"link",t),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},o.set(u,f))}}function fv(t,n,a,o){var u=(u=kt.current)?ll(u):null;if(!u)throw Error(r(446));switch(t){case"meta":case"title":return null;case"style":return typeof a.precedence=="string"&&typeof a.href=="string"?(a=qs(a.href),n=pe(u).hoistableStyles,o=n.get(a),o||(o={type:"style",instance:null,count:0,state:null},n.set(a,o)),o):{type:"void",instance:null,count:0,state:null};case"link":if(a.rel==="stylesheet"&&typeof a.href=="string"&&typeof a.precedence=="string"){t=qs(a.href);var f=pe(u).hoistableStyles,_=f.get(t);if(_||(u=u.ownerDocument||u,_={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},f.set(t,_),(f=u.querySelector(ul(t)))?f._p||(_.instance=f,_.state.loading=5):(f=Ri.get(t),f||(f={rel:"preload",as:"style",href:a.href,crossOrigin:a.crossOrigin,integrity:a.integrity,media:a.media,hrefLang:a.hrefLang,referrerPolicy:a.referrerPolicy},Ri.set(t,f)),GE(u,t,f,_.state))),n&&o===null)throw Error(r(528,""));return _}if(n&&o!==null)throw Error(r(529,""));return null;case"script":return n=a.async,a=a.src,typeof a=="string"&&n&&typeof n!="function"&&typeof n!="symbol"?(a=Ws(a),n=pe(u).hoistableScripts,o=n.get(a),o||(o={type:"script",instance:null,count:0,state:null},n.set(a,o)),o):{type:"void",instance:null,count:0,state:null};default:throw Error(r(444,t))}}function qs(t){return'href="'+xi(t)+'"'}function ul(t){return'link[rel="stylesheet"]['+t+"]"}function hv(t){return E({},t,{"data-precedence":t.precedence,precedence:null})}function GE(t,n,a,o){if(n=t.querySelector('link[rel="preload"][as="style"]['+n+"]")){if(n[Wt]!==!0){o.loading=1;return}}else n=t.createElement("link"),n[Wt]=!0,n.onload=n.onerror=ye.bind(null,n),Bn(n,"link",a),zt(n),t.head.appendChild(n);o.preload=n,n.addEventListener("load",function(){return o.loading|=1}),n.addEventListener("error",function(){return o.loading|=2})}function Ws(t){return'[src="'+xi(t)+'"]'}function cl(t){return"script[async]"+t}function dv(t,n,a){if(n.count++,n.instance===null)switch(n.type){case"style":var o=t.querySelector('style[data-href~="'+xi(a.href)+'"]');if(o)return n.instance=o,zt(o),o;var u=E({},a,{"data-href":a.href,"data-precedence":a.precedence,href:null,precedence:null});return o=(t.ownerDocument||t).createElement("style"),zt(o),Bn(o,"style",u),Wu(o,a.precedence,t),n.instance=o;case"stylesheet":u=qs(a.href);var f=t.querySelector(ul(u));if(f)return n.state.loading|=4,n.instance=f,zt(f),f;o=hv(a),(u=Ri.get(u))&&dd(o,u),f=(t.ownerDocument||t).createElement("link"),zt(f);var _=f;return _._p=new Promise(function(R,B){_.onload=R,_.onerror=B}),Bn(f,"link",o),n.state.loading|=4,Wu(f,a.precedence,t),n.instance=f;case"script":return f=Ws(a.src),(u=t.querySelector(cl(f)))?(n.instance=u,zt(u),u):(o=a,(u=Ri.get(f))&&(o=E({},a),pd(o,u)),t=t.ownerDocument||t,u=t.createElement("script"),zt(u),Bn(u,"link",o),t.head.appendChild(u),n.instance=u);case"void":return null;default:throw Error(r(443,n.type))}else n.type==="stylesheet"&&(n.state.loading&4)===0&&(o=n.instance,n.state.loading|=4,Wu(o,a.precedence,t));return n.instance}function Wu(t,n,a){for(var o=a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),u=o.length?o[o.length-1]:null,f=u,_=0;_<o.length;_++){var R=o[_];if(R.dataset.precedence===n)f=R;else if(f!==u)break}f?f.parentNode.insertBefore(t,f.nextSibling):(n=a.nodeType===9?a.head:a,n.insertBefore(t,n.firstChild))}function dd(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.title==null&&(t.title=n.title)}function pd(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.integrity==null&&(t.integrity=n.integrity)}var Yu=null;function pv(t,n,a){if(Yu===null){var o=new Map,u=Yu=new Map;u.set(a,o)}else u=Yu,o=u.get(a),o||(o=new Map,u.set(a,o));if(o.has(t))return o;for(o.set(t,null),a=a.getElementsByTagName(t),u=0;u<a.length;u++){var f=a[u];if(!(f[wt]||f[Tn]||t==="link"&&f.getAttribute("rel")==="stylesheet")&&f.namespaceURI!=="http://www.w3.org/2000/svg"){var _=f.getAttribute(n)||"";_=t+_;var R=o.get(_);R?R.push(f):o.set(_,[f])}}return o}function md(t,n,a){t=t.ownerDocument||t,t.head.insertBefore(a,n==="title"?t.querySelector("head > title"):null)}function VE(t,n,a){if(a===1||n.itemProp!=null)return!1;switch(t){case"meta":case"title":return!0;case"style":if(typeof n.precedence!="string"||typeof n.href!="string"||n.href==="")break;return!0;case"link":if(typeof n.rel!="string"||typeof n.href!="string"||n.href===""||n.onLoad||n.onError)break;return n.rel==="stylesheet"?(t=n.disabled,typeof n.precedence=="string"&&t==null):!0;case"script":if(n.async&&typeof n.async!="function"&&typeof n.async!="symbol"&&!n.onLoad&&!n.onError&&n.src&&typeof n.src=="string")return!0}return!1}function mv(t,n){return t==="img"&&n.src!=null&&n.src!==""&&n.onLoad==null&&n.loading!=="lazy"}function gv(t){return!(t.type==="stylesheet"&&(t.state.loading&3)===0)}function _v(t){return(t.width||100)*(t.height||100)*(typeof devicePixelRatio=="number"?devicePixelRatio:1)*.25}function vv(t,n){typeof n.decode=="function"&&(t.imgCount++,n.complete||(t.imgBytes+=_v(n),t.suspenseyImages.push(n)),t=qE.bind(t),n.decode().then(t,t))}function kE(t,n,a,o){if(a.type==="stylesheet"&&(typeof o.media!="string"||matchMedia(o.media).matches!==!1)&&(a.state.loading&4)===0){if(a.instance===null){var u=qs(o.href),f=n.querySelector(ul(u));if(f){n=f._p,n!==null&&typeof n=="object"&&typeof n.then=="function"&&(t.count++,t=fl.bind(t),n.then(t,t)),a.state.loading|=4,a.instance=f,zt(f);return}f=n.ownerDocument||n,o=hv(o),(u=Ri.get(u))&&dd(o,u),f=f.createElement("link"),zt(f);var _=f;_._p=new Promise(function(R,B){_.onload=R,_.onerror=B}),Bn(f,"link",o),a.instance=f}t.stylesheets===null&&(t.stylesheets=new Map),t.stylesheets.set(a,n),(n=a.state.preload)&&(a.state.loading&3)===0&&(t.count++,a=fl.bind(t),n.addEventListener("load",a),n.addEventListener("error",a))}}var ju=0;function XE(t,n){return t.stylesheets&&t.count===0&&Zu(t,t.stylesheets),0<t.count||0<t.imgCount?function(a){var o=setTimeout(function(){if(t.stylesheets&&Zu(t,t.stylesheets),t.unsuspend){var f=t.unsuspend;t.unsuspend=null,f()}},6e4+n);0<t.imgBytes&&ju===0&&(ju=62500*lE());var u=setTimeout(function(){if(t.waitingForImages=!1,t.count===0&&(t.stylesheets&&Zu(t,t.stylesheets),t.unsuspend)){var f=t.unsuspend;t.unsuspend=null,f()}},(t.imgBytes>ju?50:800)+n);return t.unsuspend=a,function(){t.unsuspend=null,clearTimeout(o),clearTimeout(u)}}:null}function xv(t){if(t.count===0&&(t.imgCount===0||!t.waitingForImages)){if(t.stylesheets)Zu(t,t.stylesheets);else if(t.unsuspend){var n=t.unsuspend;t.unsuspend=null,n()}}}function fl(){this.count--,xv(this)}function qE(){this.imgCount--,xv(this)}var Ku=null;function Zu(t,n){t.stylesheets=null,t.unsuspend!==null&&(t.count++,Ku=new Map,n.forEach(WE,t),Ku=null,fl.call(t))}function WE(t,n){if(!(n.state.loading&4)){var a=Ku.get(t);if(a)var o=a.get(null);else{a=new Map,Ku.set(t,a);for(var u=t.querySelectorAll("link[data-precedence],style[data-precedence]"),f=0;f<u.length;f++){var _=u[f];(_.nodeName==="LINK"||_.getAttribute("media")!=="not all")&&(a.set(_.dataset.precedence,_),o=_)}o&&a.set(null,o)}u=n.instance,_=u.getAttribute("data-precedence"),f=a.get(_)||o,f===o&&a.set(null,u),a.set(_,u),this.count++,o=fl.bind(this),u.addEventListener("load",o),u.addEventListener("error",o),f?f.parentNode.insertBefore(u,f.nextSibling):(t=t.nodeType===9?t.head:t,t.insertBefore(u,t.firstChild)),n.state.loading|=4}}var Ys={$$typeof:et,Provider:null,Consumer:null,_currentValue:xe,_currentValue2:xe,_threadCount:0};function YE(t,n,a,o,u,f,_,R,B){this.tag=1,this.containerInfo=t,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=ls(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=ls(0),this.hiddenUpdates=ls(null),this.identifierPrefix=o,this.onUncaughtError=u,this.onCaughtError=f,this.onRecoverableError=_,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=B,this.transitionTypes=null,this.incompleteTransitions=new Map}function Sv(t,n,a,o,u,f,_,R,B,Z,ot,vt){return t=new YE(t,n,a,_,B,Z,ot,vt,R),n=1,f===!0&&(n|=24),f=Qn(3,null,null,n),t.current=f,f.stateNode=t,n=wf(),n.refCount++,t.pooledCache=n,n.refCount++,f.memoizedState={element:o,isDehydrated:a,cache:n},Of(f),t}function yv(t){return t?(t=xs,t):xs}function Mv(t,n,a,o,u,f){u=yv(u),o.context===null?o.context=u:o.pendingContext=u,o=Ka(n),o.payload={element:a},f=f===void 0?null:f,f!==null&&(o.callback=f),a=Za(t,o,n),a!==null&&(ei(a,t,n),Vo(a,t,n))}function Ev(t,n){if(t=t.memoizedState,t!==null&&t.dehydrated!==null){var a=t.retryLane;t.retryLane=a!==0&&a<n?a:n}}function gd(t,n){Ev(t,n),(t=t.alternate)&&Ev(t,n)}function Tv(t){if(t.tag===13||t.tag===31){var n=wr(t,67108864);n!==null&&ei(n,t,67108864),gd(t,67108864)}}function bv(t){if(t.tag===13||t.tag===31){var n=hi();n=bo(n);var a=wr(t,n);a!==null&&ei(a,t,n),gd(t,n)}}var js=!0;function jE(t,n,a,o){var u=Mt.T;Mt.T=null;var f=Nt.p;try{Nt.p=2,_d(t,n,a,o)}finally{Nt.p=f,Mt.T=u}}function KE(t,n,a,o){var u=Mt.T;Mt.T=null;var f=Nt.p;try{Nt.p=8,_d(t,n,a,o)}finally{Nt.p=f,Mt.T=u}}function _d(t,n,a,o){if(js){var u=vd(o);if(u===null)Jh(t,n,o,Qu,a),Rv(t,o);else if(QE(u,t,n,a,o))o.stopPropagation();else if(Rv(t,o),n&4&&-1<ZE.indexOf(t)){for(;u!==null;){var f=Kt(u);if(f!==null)switch(f.tag){case 3:if(f=f.stateNode,f.current.memoizedState.isDehydrated){var _=Li(f.pendingLanes);if(_!==0){var R=f;for(R.pendingLanes|=2,R.entangledLanes|=2;_;){var B=1<<31-Yt(_);R.entanglements[1]|=B,_&=~B}ea(f),(Be&6)===0&&(Iu=dt()+500,al(0))}}break;case 31:case 13:R=wr(f,2),R!==null&&ei(R,f,2),Fu(),gd(f,2)}if(f=vd(o),f===null&&Jh(t,n,o,Qu,a),f===u)break;u=f}u!==null&&o.stopPropagation()}else Jh(t,n,o,null,a)}}function vd(t){return t=nf(t),xd(t)}var Qu=null;function xd(t){if(Qu=null,t=Ft(t),t!==null){var n=c(t);if(n===null)t=null;else{var a=n.tag;if(a===13){if(t=h(n),t!==null)return t;t=null}else if(a===31){if(t=d(n),t!==null)return t;t=null}else if(a===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;t=null}else n!==t&&(t=null)}}return Qu=t,null}function Av(t){switch(t){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(gt()){case Ut:return 2;case H:return 8;case mt:case pt:return 32;case Ot:return 268435456;default:return 32}default:return 32}}var Sd=!1,lr=null,ur=null,cr=null,hl=new Map,dl=new Map,fr=[],ZE="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function Rv(t,n){switch(t){case"focusin":case"focusout":lr=null;break;case"dragenter":case"dragleave":ur=null;break;case"mouseover":case"mouseout":cr=null;break;case"pointerover":case"pointerout":hl.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":dl.delete(n.pointerId)}}function pl(t,n,a,o,u,f){return t===null||t.nativeEvent!==f?(t={blockedOn:n,domEventName:a,eventSystemFlags:o,nativeEvent:f,targetContainers:[u]},n!==null&&(n=Kt(n),n!==null&&Tv(n)),t):(t.eventSystemFlags|=o,n=t.targetContainers,u!==null&&n.indexOf(u)===-1&&n.push(u),t)}function QE(t,n,a,o,u){switch(n){case"focusin":return lr=pl(lr,t,n,a,o,u),!0;case"dragenter":return ur=pl(ur,t,n,a,o,u),!0;case"mouseover":return cr=pl(cr,t,n,a,o,u),!0;case"pointerover":var f=u.pointerId;return hl.set(f,pl(hl.get(f)||null,t,n,a,o,u)),!0;case"gotpointercapture":return f=u.pointerId,dl.set(f,pl(dl.get(f)||null,t,n,a,o,u)),!0}return!1}function Cv(t){var n=Ft(t.target);if(n!==null){var a=c(n);if(a!==null){if(n=a.tag,n===13){if(n=h(a),n!==null){t.blockedOn=n,zl(t.priority,function(){bv(a)});return}}else if(n===31){if(n=d(a),n!==null){t.blockedOn=n,zl(t.priority,function(){bv(a)});return}}else if(n===3&&a.stateNode.current.memoizedState.isDehydrated){t.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}t.blockedOn=null}function Ju(t){if(t.blockedOn!==null)return!1;for(var n=t.targetContainers;0<n.length;){var a=vd(t.nativeEvent);if(a===null){a=t.nativeEvent;var o=new a.constructor(a.type,a);ef=o,a.target.dispatchEvent(o),ef=null}else return n=Kt(a),n!==null&&Tv(n),t.blockedOn=a,!1;n.shift()}return!0}function Nv(t,n,a){Ju(t)&&a.delete(n)}function JE(){Sd=!1,lr!==null&&Ju(lr)&&(lr=null),ur!==null&&Ju(ur)&&(ur=null),cr!==null&&Ju(cr)&&(cr=null),hl.forEach(Nv),dl.forEach(Nv)}function $u(t,n){t.blockedOn===n&&(t.blockedOn=null,Sd||(Sd=!0,s.unstable_scheduleCallback(s.unstable_NormalPriority,JE)))}var tc=null;function wv(t){tc!==t&&(tc=t,s.unstable_scheduleCallback(s.unstable_NormalPriority,function(){tc===t&&(tc=null);for(var n=0;n<t.length;n+=3){var a=t[n],o=t[n+1],u=t[n+2];if(typeof o!="function"){if(xd(o||a)===null)continue;break}var f=Kt(a);f!==null&&(t.splice(n,3),n-=3,eh(f,{pending:!0,data:u,method:a.method,action:o},o,u))}}))}function Ks(t){function n(B){return $u(B,t)}lr!==null&&$u(lr,t),ur!==null&&$u(ur,t),cr!==null&&$u(cr,t),hl.forEach(n),dl.forEach(n);for(var a=0;a<fr.length;a++){var o=fr[a];o.blockedOn===t&&(o.blockedOn=null)}for(;0<fr.length&&(a=fr[0],a.blockedOn===null);)Cv(a),a.blockedOn===null&&fr.shift();if(a=(t.ownerDocument||t).$$reactFormReplay,a!=null)for(o=0;o<a.length;o+=3){var u=a[o],f=a[o+1],_=u[Un]||null;if(typeof f=="function")_||wv(a);else if(_){var R=null;if(f&&f.hasAttribute("formAction")){if(u=f,_=f[Un]||null)R=_.formAction;else if(xd(u)!==null)continue}else R=_.action;typeof R=="function"?a[o+1]=R:(a.splice(o,3),o-=3),wv(a)}}}function Dv(){function t(f){f.canIntercept&&f.info==="react-transition"&&f.intercept({handler:function(){return new Promise(function(_){return u=_})},focusReset:"manual",scroll:"manual"})}function n(){u!==null&&(u(),u=null),o||setTimeout(a,20)}function a(){if(!o&&!navigation.transition){var f=navigation.currentEntry;f&&f.url!=null&&navigation.navigate(f.url,{state:f.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var o=!1,u=null;return navigation.addEventListener("navigate",t),navigation.addEventListener("navigatesuccess",n),navigation.addEventListener("navigateerror",n),setTimeout(a,100),function(){o=!0,navigation.removeEventListener("navigate",t),navigation.removeEventListener("navigatesuccess",n),navigation.removeEventListener("navigateerror",n),u!==null&&(u(),u=null)}}}function yd(t){this._internalRoot=t}ec.prototype.render=yd.prototype.render=function(t){var n=this._internalRoot;if(n===null)throw Error(r(409));var a=n.current,o=hi();Mv(a,o,t,n,null,null)},ec.prototype.unmount=yd.prototype.unmount=function(){var t=this._internalRoot;if(t!==null){this._internalRoot=null;var n=t.containerInfo;Mv(t.current,2,null,t,null,null),Fu(),n[C]=null}};function ec(t){this._internalRoot=t}ec.prototype.unstable_scheduleHydration=function(t){if(t){var n=Ao();t={blockedOn:null,target:t,priority:n};for(var a=0;a<fr.length&&n!==0&&n<fr[a].priority;a++);fr.splice(a,0,t),a===0&&Cv(t)}};var Lv=e.version;if(Lv!=="19.3.1")throw Error(r(527,Lv,"19.3.1"));Nt.findDOMNode=function(t){var n=t._reactInternals;if(n===void 0)throw typeof t.render=="function"?Error(r(188)):(t=Object.keys(t).join(","),Error(r(268,t)));return t=p(n),t=t!==null?S(t):null,t=t===null?null:t.stateNode,t};var $E={bundleType:0,version:"19.3.1",rendererPackageName:"react-dom",currentDispatcherRef:Mt,reconcilerVersion:"19.3.1"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var nc=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!nc.isDisabled&&nc.supportsFiber)try{Jt=nc.inject($E),ae=nc}catch{}}return gl.createRoot=function(t,n){if(!l(t))throw Error(r(299));var a=!1,o="",u=y0,f=M0,_=E0;return n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(o=n.identifierPrefix),n.onUncaughtError!==void 0&&(u=n.onUncaughtError),n.onCaughtError!==void 0&&(f=n.onCaughtError),n.onRecoverableError!==void 0&&(_=n.onRecoverableError)),n=Sv(t,1,!1,null,null,a,o,null,u,f,_,Dv),t[C]=n.current,Qh(t),new yd(n)},gl.hydrateRoot=function(t,n,a){if(!l(t))throw Error(r(299));var o=!1,u="",f=y0,_=M0,R=E0,B=null;return a!=null&&(a.unstable_strictMode===!0&&(o=!0),a.identifierPrefix!==void 0&&(u=a.identifierPrefix),a.onUncaughtError!==void 0&&(f=a.onUncaughtError),a.onCaughtError!==void 0&&(_=a.onCaughtError),a.onRecoverableError!==void 0&&(R=a.onRecoverableError),a.formState!==void 0&&(B=a.formState)),n=Sv(t,1,!0,n,a??null,o,u,B,f,_,R,Dv),n.context=yv(null),a=n.current,o=hi(),o=bo(o),u=Ka(o),u.callback=null,Za(a,u,o),a=o,n.current.lanes=a,Fa(n,a),ea(n),t[C]=n.current,Qh(t),new ec(n)},gl.version="19.3.1",gl}var Vv;function uT(){if(Vv)return Td.exports;Vv=1;function s(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(s)}catch(e){console.error(e)}}return s(),Td.exports=lT(),Td.exports}var cT=uT();const fT=1300,Rl=1550,$x=3e3,tS=620,eS=5.2,Oc=20,nS=3500,hT=150,dT=900,Aa={noiDung:[0,800],khoiHien:{lech:12,dai:500},ma:[0,600],iconBay:[200,1e3],thuNet:[750,1100],khungTron:[750,1050],bienDang:[800,1300]},jr={veNet:[0,550],khungMo:[250,550],iconVe:[450,1050],khoiTan:{tu:350,lech:10,dai:450},noiDungHien:[350,1e3],chu:[550,1550]},wi={noiDungRa:"cubic-bezier(.4,0,.2,1)",khoiHien:"ease-out",iconRa:"cubic-bezier(.3,0,.2,1)",net:"cubic-bezier(.45,0,.25,1)",bienDang:"cubic-bezier(.65,0,.35,1)",iconVe:"cubic-bezier(.5,0,.2,1)",khoiTan:"ease-out",noiDungHien:"cubic-bezier(.2,.7,.2,1)",thanh:"cubic-bezier(.2,.8,.2,1)"};function iS(s,e){return $x-(e-s)}function pT(s){return s>=Rl?{loai:"du",k:1}:s>=tS?{loai:"rut",k:s/Rl}:{loai:"bo",k:0}}const aS="(max-width: 700px)",mT="(prefers-reduced-motion: reduce)",kv=(s,e)=>typeof s.matchMedia=="function"&&s.matchMedia(e).matches;function gT(s=window){return typeof s.Element?.prototype.animate!="function"?"khong-animate":kv(s,aS)?"hep":kv(s,mT)?"giam-chuyen-dong":s.document.visibilityState==="hidden"?"an":s.__ppSettings?.__vfxAn===!0?"vfxAn":null}function _T(s=window){return gT(s)===null}const rS="pp.chuyenApp.skeleton.",Xv=6,sS=(s,e)=>({x:s,y:e,w:0,h:0,r:8,trong:!0,o:0});function oS(s){const e=s[2];return e&&e.o?[e.x+e.w/2,e.y+e.h/2]:[50,50]}function um(s){const[e,i]=oS(s),r=s.slice(0,Oc).map(l=>({...l}));for(;r.length<Oc;)r.push(sS(e,i));return r}function vT(s,e,i){if(s.hasAttribute("data-vfx-tron"))return 999;const r=getComputedStyle(s),l=r.borderTopLeftRadius||(r.borderRadius||"").trim().split(/[\s/]+/)[0]||"0",c=parseFloat(l)||0,h=l.trim().endsWith("%")?c>=50?1/0:c/100*Math.min(e,i):c;return h>=Math.min(e,i)/2?999:h}function Cd(s,e,i,r){const l=s.getBoundingClientRect();return!(l.width>0&&l.height>0)||l.left>=e||l.top>=i||l.left+l.width<=0||l.top+l.height<=0?null:{x:l.left/e*100,y:l.top/i*100,w:l.width/e*100,h:l.height/i*100,r:vT(s,l.width,l.height),trong:r,o:1}}function lS(s,e,i){const r=[];for(let m=0;m<Xv;m++){const p=s.querySelector(`[data-vfx-khoi="${m}"]`);r.push(p?Cd(p,e,i,!1):null)}const l=Oc-Xv,c=[];for(const m of Array.from(s.querySelectorAll('[data-vfx-khoi="trong"],[data-vfx-khoi-con]'))){if(c.length>=l)break;if(m.closest("[data-vfx-khoi-bo]"))continue;if(m.getAttribute("data-vfx-khoi")==="trong"){const g=Cd(m,e,i,!0);g&&c.push(g)}const p=parseInt(m.getAttribute("data-vfx-khoi-con")??"",10);if(!(p>0))continue;let S=0;for(const g of Array.from(m.children)){if(S>=p||c.length>=l)break;if(g.getAttribute("aria-hidden")==="true")continue;const v=Cd(g,e,i,!0);v&&(c.push(v),S++)}}const[h,d]=oS(r);return um([...r.map(m=>m??{...sS(h,d),trong:!1}),...c])}const xT={planner:[[0,0,100,8,0,0],[3,15,15,66,14,0],[21,11,58,74,16,0],[82,15,15,66,14,0],[8,88,84,9,14,0],[6,1.8,28,4.4,10,1],[23.5,14.5,20,4.2,6,1],[23.5,21,17,13.5,10,1],[41.4,21,17,13.5,10,1],[59.3,21,17.2,13.5,10,1],[23.5,37.5,53,26,10,1],[23.5,67,53,4,6,1],[23.5,73,53,4,6,1],[23.5,79,36,4,6,1]],flowdeck:[[0,0,100,8,0,0],[1,10,15,72,12,0],[17,10,63,72,12,0],[81,10,18,72,12,0],[1,84,98,14,12,0],[6,1.8,22,4.4,10,1],[2.5,15,12,4.6,7,1],[2.5,21,12,4.6,7,1],[2.5,27,12,4.6,7,1],[19,41,9.5,9,8,1],[31,41,10,9,8,1],[43.5,41,10,9,8,1],[57,26,11.5,9,8,1],[57,56,11.5,9,8,1],[70.5,41,8.5,9,8,1],[82.5,15,15,4.6,7,1],[82.5,22,15,10,8,1]],autozalo:[[0,0,100,8,0,0],[2,10,30,20,16,0],[34,10,32,48,16,0],[68,10,30,25,16,0],[2,60,96,38,16,0],[6,1.8,18,4.4,10,1],[2,32,30,26,16,0],[68,37,30,21,16,0],[43,15.5,14,22.4,999,1],[4,66.5,92,4,6,1],[4,72.5,92,4,6,1],[4,78.5,92,4,6,1],[4,84.5,70,4,6,1],[4,15,12,8,10,1],[17.5,15,12,8,10,1],[70,15.5,26,15,10,1]]};function ST(s){return um(xT[s].map(([e,i,r,l,c,h])=>({x:e,y:i,w:r,h:l,r:c,trong:h===1,o:1})))}const yT={nen:"#14161a",khoi:"#262b33",khoiTrong:"#333a44"},MT={nen:"#eceef2",khoi:"#dfe3e8",khoiTrong:"#cbd1d9"};function ET(s){const e=document.documentElement.getAttribute("data-theme");if(e==="dark"||e==="light")return e;if(s==="flowdeck"){try{const r=localStorage.getItem("fd_theme");if(r==="dark"||r==="light")return r}catch{}return"dark"}const i=window.__ppSettings?.["ui.theme"];return i==="dark"||i==="light"?i:typeof matchMedia=="function"&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}const TT=s=>ET(s)==="dark"?yT:MT;function uS(s,e){const i=getComputedStyle(s),r=TT(e),l=c=>i.getPropertyValue(c).trim();return{nen:l("--vfx-nen")||r.nen,khoi:l("--vfx-khoi")||r.khoi,khoiTrong:l("--vfx-khoi-trong")||r.khoiTrong}}function bT(s,e){try{localStorage.setItem(rS+s,JSON.stringify(e))}catch{}}function AT(s){try{const e=localStorage.getItem(rS+s);if(!e)return null;const i=JSON.parse(e),r=i.mau;return!Array.isArray(i.khoi)||!r||typeof r.nen!="string"||typeof r.khoi!="string"||typeof r.khoiTrong!="string"?null:{khoi:um(i.khoi),mau:r}}catch{return null}}const Nd='<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"',cS={planner:`${Nd} stroke="#E48AA9" stroke-width="1.6"><path d="M3.6 9.3L.6 4.8 5.4 2.2 8.9 6.1"/><path d="M6.6 3.3H18.4"/><path d="M6.6 3.3L8.9 6.1H16.2L18.4 3.3"/><path d="M20.6 8L23.4 4.8 18.6 2.2 16.2 6.1"/><rect x="3.6" y="9.3" width="15.2" height="12.3" rx="1.1"/><path d="M18.8 9.3L21.2 7.7V18.6L18.8 21.6"/><rect x="5.4" y="11.6" width="3" height="2.6" rx=".6"/><rect x="5.4" y="16" width="3" height="2.6" rx=".6"/><path d="M10.2 12.9H16.4"/><path d="M10.2 17.3H16.4"/></svg>`,flowdeck:`${Nd} stroke="#6366F1" stroke-width="2"><rect x="2.5" y="3.5" width="7" height="6" rx="1.8"/><rect x="14.5" y="3.5" width="7" height="6" rx="1.8"/><rect x="14.5" y="14.5" width="7" height="6" rx="1.8"/><path d="M9.5 6.5h5"/><path d="M6 9.5v4a4 4 0 0 0 4 4h4.5"/></svg>`,autozalo:`${Nd} stroke="#0068FF" stroke-width="2"><path d="M3.5 7a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H12l-4.5 3.5V17h-1a3 3 0 0 1-3-3z"/><path d="M13 7.2l-2.6 3.6h3.4l-2.6 3.6"/></svg>`},fS=3,RT=.35,cm=s=>Array.from(s.querySelectorAll("path,rect,line,circle,polyline"));function hS(s,e,i,r){const l=cm(s),c=l.length,h=c>1?RT*i/(c-1):0,d=i-h*(c-1);return l.map((m,p)=>{const S=m.getTotalLength();m.style.strokeDasharray=`${S} ${S+6}`;const g=[{strokeDashoffset:0},{strokeDashoffset:S+fS}];return m.animate(r?g:[...g].reverse(),{delay:e+(r?c-1-p:p)*h,duration:d,easing:wi.net,fill:"both"})})}const CT=(s,e,i)=>hS(s,e,i,!0),NT=(s,e,i)=>hS(s,e,i,!1);function wT(s){for(const e of cm(s)){const i=e.getTotalLength();e.style.strokeDasharray=`${i} ${i+6}`,e.style.strokeDashoffset=String(i+fS)}}function DT(s){for(const e of cm(s))e.style.strokeDasharray="",e.style.strokeDashoffset=""}const dp="pp-chuyen-app",dS={left:12,top:10,width:27,height:27},pS=dS.width*eS,LT="pp-chuyen-app-an",_l=(s,e,i)=>{const r=s.createElement("div");return r.setAttribute("data-vfx-lop",e),Object.assign(r.style,i),r};function mS(s=document){let e=s.getElementById(dp);if(!e){e=_l(s,"goc",{position:"fixed",inset:"0",zIndex:"2147483647",pointerEvents:"none",overflow:"hidden"}),e.id=dp,e.setAttribute("aria-hidden","true");for(let h=0;h<Oc;h++)e.append(_l(s,"khoi",{position:"absolute",opacity:"0"}));const c=_l(s,"bay",{position:"absolute",transformOrigin:"50% 50%"});c.append(_l(s,"khung-tron",{position:"absolute",inset:"-16%",borderRadius:"50%",opacity:"0"}),_l(s,"icon",{position:"absolute",inset:"0"})),e.append(c),(s.body??s.documentElement).append(e)}const i=e,r=c=>i.querySelector(`[data-vfx-lop="${c}"]`),l={goc:i,khoi:Array.from(i.querySelectorAll('[data-vfx-lop="khoi"]')),bay:r("bay"),khungTron:r("khung-tron"),icon:r("icon"),ve(c,h){i.style.backgroundColor=h.nen,l.khungTron.style.backgroundColor=h.khoiTrong,l.khoi.forEach((d,m)=>{const p=c[m];if(!p){d.style.opacity="0";return}Object.assign(d.style,{left:`${p.x}%`,top:`${p.y}%`,width:`${p.w}%`,height:`${p.h}%`,borderRadius:`${p.r}px`,opacity:String(p.o),backgroundColor:p.trong?h.khoiTrong:h.khoi})})},datIcon(c,h){l.icon.innerHTML=cS[c];const d=l.icon.querySelector("svg");d&&(Object.assign(d.style,{width:"100%",height:"100%",display:"block",overflow:"visible"}),h==="an"?wT(d):DT(d))},datHop(c){Object.assign(l.bay.style,{left:`${c.trai}px`,top:`${c.tren}px`,width:`${c.co}px`,height:`${c.co}px`})},go(){i.remove()}};return l}function gS(s,e,i,r){const l=s??dS,c=r??l.width*eS,h=l.left+l.width/2-e/2,d=l.top+l.height/2-i/2;return{trai:(e-c)/2,tren:(i-c)/2,co:c,bienGoc:`translate(${h}px, ${d}px) scale(${l.width/c})`}}function _S(s=document){s.documentElement.removeAttribute("data-vfx"),s.getElementById(LT)?.remove()}const wd="ABCDEFGHJKLMNPQRSTUVWXYZ0123456789",UT={planner:"en",flowdeck:"vi",autozalo:"vi"},fm={vi:{nghin:".",le:",",locale:"vi-VN"},en:{nghin:",",le:".",locale:"en-US"}},OT={vi:/^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?$/,en:/^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?$/};function vS(s,e="vi"){const i=s.search(/\d/);if(i<0)return null;let r=s.length-1;for(;r>i&&!/\d/.test(s[r]);)r--;const l=s.slice(i,r+1),c=OT[e].exec(l);if(!c)return null;const h=c[2]?.length??0,d=c[1].split(fm[e].nghin).join("");return{truoc:s.slice(0,i),so:parseFloat(d+(h?"."+c[2]:"")),thapPhan:h,sau:s.slice(r+1)}}function PT(s,e,i=!0,r="vi"){return s.toLocaleString(fm[r].locale,{minimumFractionDigits:e,maximumFractionDigits:e,useGrouping:i})}function IT(s,e,i="vi"){const r=vS(s,i);if(!r||e>=1)return s;const{nghin:l,le:c}=fm[i],h=s.slice(r.truoc.length).split(c)[0]??"";return r.truoc+PT(r.so*e,r.thapPhan,h.includes(l)||h.length<=3,i)+r.sau}function zT(s,e){return e>=1?s:s.replace(/\d/g,i=>String(Math.floor(e*+i)))}const xS=(s,e)=>s.replace(/[A-Za-z0-9]/g,()=>wd[Math.min(wd.length-1,Math.floor(e()*wd.length))]);function BT(s,e,i){if(e>=1)return s;const r=Math.floor(e*s.length);return s.slice(0,r)+xS(s.slice(r),i)}function FT(s,e,i){const r=Math.min(s.length,Math.ceil(e*s.length));return s.slice(0,s.length-r)+xS(s.slice(s.length-r),i)}function SS(s,e,i){const r=s.getBoundingClientRect();return r.width>0&&r.height>0&&r.left<e&&r.top<i&&r.left+r.width>0&&r.top+r.height>0}function yS(s,e,i,r,l={}){const c=l.bayGio??(()=>performance.now()),h=l.khung??(y=>requestAnimationFrame(y)),d=l.r??Math.random,m=l.kieu??"vi",p=window.innerWidth,S=window.innerHeight,g=[];for(const y of Array.from(s.querySelectorAll('[data-vfx="so"],[data-vfx="ngay"],[data-vfx="ma"]'))){const w=y.getAttribute("data-vfx");if(e==="ra"&&w!=="ma"||y.closest("[data-vfx-tinh],input,textarea,[contenteditable]"))continue;const P=y.firstChild;if(y.childNodes.length!==1||!P||P.nodeType!==Node.TEXT_NODE||!SS(y,p,S))continue;const U=P.nodeValue??"";w==="so"&&!vS(U,m)||g.push({nut:P,goc:U,loai:w,ghi:U})}const v=(y,w)=>y.loai==="so"?IT(y.goc,w,m):y.loai==="ngay"?zT(y.goc,w):e==="vao"?BT(y.goc,w,d):FT(y.goc,w,d),M=(y,w)=>{y.nut.nodeValue=w,y.ghi=w};if(e==="vao")for(const y of g)M(y,v(y,0));const b=[...g];let N=!1;const x=()=>{if(N)return;const y=c(),w=Math.min(1,Math.max(0,(y-i)/r)),P=1-(1-w)**3;for(let U=g.length-1;U>=0;U--){const z=g[U];if(z.nut.nodeValue!==z.ghi){g.splice(U,1);continue}y<i||M(z,w>=1&&e==="vao"?z.goc:v(z,w>=1?1:P))}if(w>=1){g.length=0;return}g.length&&h(x)};return g.length&&h(x),{huy(){N=!0;for(const y of b)y.nut.nodeValue===y.ghi&&M(y,y.goc);g.length=0}}}const HT="pp.chuyenApp.noi";function GT(s){try{sessionStorage.setItem(HT,JSON.stringify(s))}catch{}}let Dd=!1;const Ld=s=>({delay:s[0],duration:s[1]-s[0]}),qv=(s,e)=>({left:`${s.x}%`,top:`${s.y}%`,width:`${s.w}%`,height:`${s.h}%`,borderRadius:`${s.r}px`,opacity:s.o,backgroundColor:s.trong?e.khoiTrong:e.khoi});function VT(s,e,i,r){if(!_T())return r(i),Promise.resolve();if(Dd)return Promise.resolve();Dd=!0;const l=document,c=l.documentElement,h=l.getElementById("root"),d=l.querySelector("[data-vfx-icon-goc]");let m=null,p=null,S=null,g=0;const v=b=>{b.persisted&&M()};function M(){clearTimeout(g),removeEventListener("pageshow",v);try{S?.huy()}catch{}try{p?.cancel()}catch{}m?.go(),h?.removeAttribute("inert"),h?.removeAttribute("aria-busy"),d?.style.removeProperty("visibility"),Dd=!1}return new Promise(b=>{try{const N=Date.now(),x=innerWidth,y=innerHeight,w=lS(l,x,y),P=uS(c,s),U=AT(e),z=U?.khoi??ST(e),I=U?.mau??P,E=gS(d?.getBoundingClientRect()??null,x,y,pS);g=window.setTimeout(M,nS),h?.setAttribute("inert",""),h?.setAttribute("aria-busy","true");const D=m=mS(l);D.ve(w,P),D.goc.style.backgroundColor="transparent";for(const lt of D.khoi)lt.style.opacity="0";D.datIcon(s,"hien"),D.datHop(E),D.khungTron.style.opacity="0",D.bay.style.transform=E.bienGoc,d?.style.setProperty("visibility","hidden");const[J,F]=Aa.noiDung;p=h?.animate([{opacity:1,transform:"none"},{opacity:0,transform:"scale(.97)"}],{duration:F-J,easing:wi.noiDungRa,fill:"forwards"})??null,D.goc.animate([{backgroundColor:"transparent"},{backgroundColor:P.nen}],{duration:F-J,easing:wi.noiDungRa,fill:"forwards"}),D.khoi.forEach((lt,G)=>lt.animate([{opacity:0,transform:"scale(1.03)"},{opacity:w[G]?.o??0,transform:"none"}],{delay:Aa.khoiHien.lech*G,duration:Aa.khoiHien.dai,easing:wi.khoiHien,fill:"both"})),S=yS(l,"ra",performance.now(),Aa.ma[1]-Aa.ma[0]),D.bay.animate([{transform:E.bienGoc},{transform:"none"}],{...Ld(Aa.iconBay),easing:wi.iconRa,fill:"both"});const X=D.icon.querySelector("svg");if(X){const[lt,G]=Aa.thuNet;CT(X,lt,G-lt)}D.khungTron.animate([{opacity:0},{opacity:1}],{...Ld(Aa.khungTron),easing:wi.net,fill:"both"});const $={...Ld(Aa.bienDang),easing:wi.bienDang,fill:"forwards"};D.khoi.forEach((lt,G)=>{const et=w[G],Y=z[G];et&&Y&&lt.animate([qv(et,P),qv(Y,I)],$)}),D.goc.animate([{backgroundColor:P.nen},{backgroundColor:I.nen}],$),D.khungTron.animate([{backgroundColor:P.khoiTrong},{backgroundColor:I.khoiTrong}],$),window.setTimeout(()=>{try{GT({tu:s,den:e,t0:N,khoi:z,mau:I}),addEventListener("pageshow",v),r(i)}catch(lt){console.error("pp-vfx:",lt),M()}b()},fT)}catch(N){console.debug("pp-vfx lỗi cảnh out:",N),M(),r(i),b()}})}function kT(s,e,i,r,l){const c=Array.from(s.querySelectorAll('[data-vfx-thanh="x"],[data-vfx-thanh="y"]')).filter(d=>!d.closest("[data-vfx-tinh]")&&SS(d,r,l)),h=c.length>1?Math.min(100,.2*i)/(c.length-1):0;return c.map((d,m)=>{const p=d.getAttribute("data-vfx-thanh")==="y";return d.style.transformOrigin=p?"50% 100%":"0 50%",d.animate([{transform:p?"scaleY(0)":"scaleX(0)"},{transform:"none"}],{delay:e+m*h,duration:.8*i,easing:wi.thanh,fill:"backwards"})})}const Wv=(s=document)=>!!s.getElementById("root")?.firstElementChild;function XT(s,e=window){const i=e.document;if(Wv(i))return s(),()=>{};let r=!1;const l=h=>{i.hidden?h():e.requestAnimationFrame(h)},c=new MutationObserver(()=>{Wv(i)&&(c.disconnect(),l(()=>l(()=>{r||s()})))});return c.observe(i.documentElement,{childList:!0,subtree:!0}),()=>{r=!0,c.disconnect()}}let $r=null,po=null,za=null,pp=!1,mo=!1,Sr=null,Pc=0,hm=0,dm=0,MS=0,ES=0,Yv=0,Cl=[],bl=[],mp=null,Ic=null;const jc=()=>document.getElementById("root"),qT=()=>typeof matchMedia=="function"&&matchMedia(aS).matches,TS=s=>parseFloat(s.style.opacity)||0;function pm(){if(!(!$r||za||qT()))try{bT($r,{khoi:lS(document,innerWidth,innerHeight),mau:uS(document.documentElement,$r)})}catch{}}function zc(){for(const e of[Pc,hm,dm,MS,ES])clearTimeout(e);Sr?.disconnect(),Sr=null,Ic?.(),Ic=null;for(const e of[...Cl,...bl])try{e.cancel()}catch{}Cl=[],bl=[];try{mp?.huy()}catch{}mp=null,za?.go(),za=null,_S();const s=jc();s?.removeAttribute("inert"),s?.removeAttribute("aria-busy")}function Ud(){Ic?.(),Ic=XT(()=>{zc(),pp&&bS()})}function gp(){if(mo||!za||!po)return;mo=!0,clearTimeout(Pc),clearTimeout(hm),clearTimeout(dm),Sr?.disconnect(),Sr=null;const s=pT(iS(po.t0,Date.now()));if(s.loai==="bo"){zc();return}try{WT(s.k)}catch(e){console.debug("pp-vfx lỗi cảnh in:",e),zc()}}function WT(s){const e=za,i=jc(),r=innerWidth,l=innerHeight,c=b=>b*s,h=b=>({delay:c(b[0]),duration:c(b[1]-b[0])});for(const b of Cl)b.cancel();Cl=[];const d=e.icon.querySelector("svg");d&&bl.push(...NT(d,0,c(jr.veNet[1]-jr.veNet[0]))),e.khungTron.animate([{opacity:1},{opacity:0}],{...h(jr.khungMo),easing:wi.net,fill:"both"});const m=document.querySelector("[data-vfx-icon-goc]"),p={...h(jr.iconVe),easing:wi.iconVe,fill:"both"};if(m){const b=gS(m.getBoundingClientRect(),r,l,pS);e.datHop(b),e.bay.animate([{transform:"none"},{transform:b.bienGoc}],p)}else e.bay.animate([{opacity:1},{opacity:0}],p);const{tu:S,lech:g,dai:v}=jr.khoiTan;e.khoi.forEach((b,N)=>b.animate([{opacity:TS(b)},{opacity:0}],{delay:c(S+g*N),duration:c(v),easing:wi.khoiTan,fill:"both"}));const M={...h(jr.noiDungHien),easing:wi.noiDungHien,fill:"both"};if(e.goc.animate([{backgroundColor:e.goc.style.backgroundColor||"transparent"},{backgroundColor:"transparent"}],M),i){bl.push(i.animate([{opacity:0,transform:"scale(.985)"},{opacity:1,transform:"none"}],M));const[b,N]=jr.chu;mp=yS(i,"vao",performance.now()+c(b),c(N-b),{kieu:$r?UT[$r]:"vi"}),bl.push(...kT(i,c(b),c(N-b),r,l))}ES=window.setTimeout(YT,c(Rl))}function YT(){const s=po?.t0??Date.now();zc(),pm();try{performance.mark("pp-vfx-xong")}catch{}console.debug("pp-vfx xong sau",Date.now()-s,"ms")}function jT(s){if($r)return;$r=s,addEventListener("resize",()=>{clearTimeout(Yv),Yv=window.setTimeout(pm,300)});const e=window.__ppVfx;if(!e||e.app!==s||!document.getElementById(dp)){e&&_S();return}po=e;try{const i=za=mS(document),r=jc();r?.setAttribute("inert",""),r?.setAttribute("aria-busy","true");const l={duration:dT,iterations:1/0,easing:"ease-in-out"};Cl=[...i.khoi.map(h=>{const d=TS(h);return h.animate([{opacity:d},{opacity:d*.62},{opacity:d}],l)}),i.khungTron.animate([{opacity:1},{opacity:.62},{opacity:1}],l)];const c=Date.now();dm=window.setTimeout(()=>{mo||(mo=!0,Ud())},e.t0+$x-tS-c),MS=window.setTimeout(Ud,e.t0+nS-c)}catch(i){console.debug("pp-vfx lỗi khi chờ:",i),Ud()}}function KT(){if(!pp){if(pp=!0,za&&po&&!mo){const s=iS(po.t0,Date.now());if(s<=Rl){if(gp(),za)return}else hm=window.setTimeout(gp,s-Rl)}bS()}}function bS(){const s=()=>{Sr?.disconnect(),Sr=null,za&&!mo?gp():pm()},e=()=>{clearTimeout(Pc),Pc=window.setTimeout(s,hT)},i=jc();i&&typeof MutationObserver=="function"&&(Sr=new MutationObserver(e),Sr.observe(i,{childList:!0,subtree:!0,characterData:!0})),e()}class uo extends Error{constructor(e,i={},r){super(e),this.chiTiet=i,this.status=r,this.name="LoiApi"}chiTiet;status;get khoa(){return this.chiTiet.khoa}get cho_ms(){return this.chiTiet.cho_ms}}async function rn(s,e={}){let i;try{i=await fetch(`/api/${s}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(e??{})})}catch{throw new uo("Không kết nối được tới ProductPlanner. App còn chạy không?")}const r=await i.text();let l;try{l=r?JSON.parse(r):{}}catch{throw new uo(`Phản hồi không đọc được (HTTP ${i.status})`,{},i.status)}if(l&&typeof l=="object"&&"error"in l&&l.error){const c=l,h={};throw typeof c.khoa=="string"&&(h.khoa=c.khoa),typeof c.cho_ms=="number"&&(h.cho_ms=c.cho_ms),c.chua_port===!0&&(h.chua_port=!0),c.can_xac_nhan===!0&&(h.can_xac_nhan=!0),typeof c.ma_loi=="number"&&(h.ma_loi=c.ma_loi),new uo(String(c.error),h,i.status)}if(!i.ok)throw new uo(`HTTP ${i.status}`,{},i.status);return l}const fn={trangThai:()=>rn("autozalo_trang_thai"),ketNoi:()=>rn("autozalo_ket_noi"),dangNhap:()=>rn("autozalo_dang_nhap"),batDauNghe:()=>rn("autozalo_bat_dau_nghe"),ngat:()=>rn("autozalo_ngat"),danhMuc:()=>rn("autozalo_danh_muc"),goi:s=>rn("autozalo_goi",s),huy:s=>rn("autozalo_huy",{id_goi:s}),poll:s=>rn("autozalo_poll",{since:s}),suKienList:(s={})=>rn("autozalo_su_kien_list",s),suKienXoa:()=>rn("autozalo_su_kien_xoa"),thongKe:()=>rn("autozalo_thong_ke"),nhatKy:()=>rn("autozalo_nhat_ky"),caiDatGet:()=>rn("autozalo_cai_dat_get"),caiDatSet:(s,e,i)=>rn("autozalo_cai_dat_set",{khoa:s,gia_tri:e,xac_nhan:i}),capNhatKiem:()=>rn("autozalo_cap_nhat_kiem"),capNhatLichSu:()=>rn("autozalo_cap_nhat_lich_su"),phieuPort:()=>rn("autozalo_phieu_port"),dongBoList:()=>rn("autozalo_dong_bo_list"),dongBoTin:(s,e,i)=>rn("autozalo_dong_bo_tin",{partition:s,truoc:e,so:i}),dongBoXoa:()=>rn("autozalo_dong_bo_xoa"),uiSettings:()=>rn("ui_settings"),uiSettingsSet:s=>rn("ui_settings_set",{values:s})},jv={minimumFractionDigits:1,maximumFractionDigits:1},ni=s=>s.toLocaleString("vi-VN"),ZT=s=>s>=1048576?`${(s/1048576).toLocaleString("vi-VN",jv)} MB`:`${(s/1024).toLocaleString("vi-VN",jv)} KB`,co=s=>`${s.slice(8,10)}/${s.slice(5,7)}`,QT=s=>{const e=new Date(s),i=r=>String(r).padStart(2,"0");return`${i(e.getHours())}:${i(e.getMinutes())} ${i(e.getDate())}/${i(e.getMonth()+1)}`},Bc=s=>{if(s==null)return"?";const e=new Date(s),i=r=>String(r).padStart(2,"0");return`${i(e.getHours())}:${i(e.getMinutes())} ${i(e.getDate())}/${i(e.getMonth()+1)}/${e.getFullYear()}`},Od=50,JT=200,$T=3;function Kv(s){const e=s["ui.azTenNhom"],i={};if(!e||typeof e!="object"||Array.isArray(e))return i;for(const[r,l]of Object.entries(e)){if(!/^\d{1,40}$/.test(r)||!l||typeof l!="object")continue;const{ten:c,luc:h}=l;typeof c=="string"&&c.trim()&&typeof h=="number"&&Number.isInteger(h)&&h>=0&&(i[r]={ten:c,luc:h})}return i}const AS=(s,e)=>e[s]?.ten??s,tb=s=>new Promise(e=>{setTimeout(e,s)});async function eb(s){for(let e=1;;e++)try{return(await fn.goi({ham:"getGroupInfo",tham_so:{groupId:s}})).ket_qua}catch(i){if(e<$T&&i instanceof uo&&typeof i.cho_ms=="number"){await tb(i.cho_ms+50);continue}throw i}}async function nb(s,e,i){const r={...e};let l=0,c=0,h=null;const d=Math.ceil(s.length/Od);for(let m=0;m<s.length;m+=Od){const p=s.slice(m,m+Od);try{const S=await eb(p),g=S&&typeof S=="object"?S.gridInfoMap:void 0,v=g&&typeof g=="object"?g:{};for(const M of p){const b=v[M]?.name;typeof b=="string"&&b.trim()&&(r[M]={ten:[...b.trim()].slice(0,JT).join(""),luc:i},l++)}}catch(S){c++,c===1&&(h=S)}}if(d>0&&c===d)throw h;return{map:r,dien:l,tong:s.length}}function ib({nhom:s,map:e,dangNhap:i,onLuu:r}){const[l,c]=bt.useState(!1),[h,d]=bt.useState(""),[m,p]=bt.useState(""),S=async v=>{const M=s.map(b=>b.thread_id).filter(b=>v||!e[b]);if(d(""),p(""),!M.length){d("Mọi nhóm đã có tên");return}c(!0);try{const b=await nb(M,e,Date.now());await r(b.map),d(`Đã điền ${b.dien}/${b.tong} tên`)}catch(b){p(b.message)}finally{c(!1)}},g=!i||l;return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"dong",children:[T.jsx("span",{className:"sp",children:"Tên chỉ để hiển thị (Top 3 nhóm, Sự kiện trực tiếp); autozalo.db chỉ lưu groupID."}),T.jsx("button",{type:"button",className:"btn",disabled:g,onClick:()=>{S(!1)},children:"Lấy tên nhóm từ Zalo"}),T.jsx("button",{type:"button",className:"btn",disabled:g,onClick:()=>{S(!0)},children:"Lấy lại tất cả"})]}),!i&&T.jsx("div",{className:"muted",children:"Cần kết nối và đăng nhập Zalo"}),l&&T.jsx("div",{className:"muted",children:"Đang lấy tên nhóm…"}),h&&T.jsx("div",{className:"muted",role:"status",children:h}),m&&T.jsx("div",{className:"loi",role:"alert",children:m}),s.length?T.jsxs("table",{className:"bang-ten-nhom","aria-label":"Tên nhóm",children:[T.jsx("thead",{children:T.jsxs("tr",{children:[T.jsx("th",{children:"Group ID"}),T.jsx("th",{children:"Tên nhóm"}),T.jsx("th",{children:"Tin nhận"}),T.jsx("th",{children:"Lấy lúc"})]})}),T.jsx("tbody",{children:s.map(v=>{const M=e[v.thread_id];return T.jsxs("tr",{children:[T.jsx("td",{className:"mono",children:v.thread_id}),T.jsx("td",{children:M?M.ten:T.jsx("span",{className:"muted",children:"chưa có"})}),T.jsx("td",{children:ni(v.so_tin)}),T.jsx("td",{children:M?Bc(M.luc):""})]},v.thread_id)})})]}):T.jsx("div",{className:"muted",children:"Chưa có nhóm nào có tin nhận."})]})}const Pd=s=>s.trim().normalize("NFC");function ab({dm:s,cong:e,onDong:i,onDoiKhoa:r,nhom:l,tenNhom:c,dangNhap:h,onTenNhom:d}){const[m,p]=bt.useState(null),[S,g]=bt.useState(""),[v,M]=bt.useState(null),[b,N]=bt.useState(""),[x,y]=bt.useState(!1),[w,P]=bt.useState("");bt.useEffect(()=>{fn.caiDatGet().then(p,F=>g(F.message))},[]);const U=F=>s?.ham.filter(X=>X.khoa===F).length??0,z=async(F,X,$)=>{try{return p(await fn.caiDatSet(F,X,$)),g(""),!0}catch(lt){return g(lt.message),!1}},I=async()=>{if(!x){y(!0),P("");return}y(!1);try{const F=await fn.dongBoXoa();P(`Đã xoá ${F.da_xoa.lan} lần đồng bộ, ${F.da_xoa.hoi_thoai} hội thoại, ${F.da_xoa.tin} tin`),g("")}catch(F){g(F.message)}},E=async F=>{await z(`mo_khoa.${F}`,!0,Pd(b))&&(M(null),N(""),r())},D=async F=>{await z(`mo_khoa.${F}`,!1)&&r()},J=(F,X,$,lt)=>T.jsxs("label",{className:"dong",children:[T.jsx("span",{className:"sp",children:X}),T.jsx("input",{defaultValue:$,type:lt?"number":"text",className:lt?"o-so":"mono",onBlur:G=>{const et=G.target.value.trim();et!==String($)&&z(F,lt?Number(et):et)}},String($))]},F);return T.jsx("div",{className:"lop mo",onClick:F=>{F.target===F.currentTarget&&i()},children:T.jsxs("div",{className:"hop",role:"dialog","aria-modal":"true","aria-label":"Cài đặt AutoZalo",children:[T.jsx("h2",{children:"Cài đặt AutoZalo"}),T.jsx("div",{className:"muted",children:"Khoá theo nhóm (mức B). Mở một nhóm phải gõ đúng tên nhóm; nhóm Phá huỷ còn hỏi lại tên hàm ở mỗi lần gọi."}),S&&T.jsx("div",{className:"loi",role:"alert",children:S}),m?T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"dong",children:[T.jsx("button",{type:"button",role:"switch","aria-checked":"true","aria-label":"Đọc",className:"sw on",disabled:!0}),T.jsx("span",{className:"k",style:{background:"var(--doc)"},children:"Đọc"}),T.jsxs("span",{className:"sp",children:[U("doc")," hàm"]}),T.jsx("span",{className:"muted",children:"luôn mở"})]}),m.nhom_khoa.map(F=>{const X=m.mo_khoa[F.ma]===!0;return T.jsxs("div",{children:[T.jsxs("div",{className:"dong",children:[T.jsx("button",{type:"button",role:"switch","aria-checked":X,"aria-label":F.nhan,className:`sw${X?" on":""}`,onClick:()=>{X?D(F.ma):(M(v===F.ma?null:F.ma),N(""))}}),T.jsx("span",{className:"k",style:{background:`var(--${F.ma})`},children:F.nhan}),T.jsxs("span",{className:"sp",children:[U(F.ma)," hàm"]}),T.jsx("span",{className:"muted",children:X?"đang mở":"đang khoá"})]}),v===F.ma&&T.jsxs("div",{className:"go-ten",children:[T.jsxs("label",{htmlFor:`go-${F.ma}`,children:['Gõ đúng "',F.nhan,'" để mở nhóm này']}),T.jsx("input",{id:`go-${F.ma}`,autoComplete:"off",value:b,onChange:$=>N($.target.value)}),T.jsx("button",{type:"button",className:"btn chinh",disabled:Pd(b)!==Pd(F.nhan),onClick:()=>{E(F.ma)},children:"Mở khoá"}),T.jsx("button",{type:"button",className:"btn",onClick:()=>M(null),children:"Thôi"})]})]},F.ma)}),T.jsx("h2",{className:"muc",children:"Giới hạn tần suất"}),J("gioi_han.moi_giay","Chung: số lời gọi mỗi giây",m.gioi_han.moi_giay,!0),J("gioi_han.don_toi_da","Chung: dồn tối đa",m.gioi_han.don_toi_da,!0),J("gioi_han.tra_sdt_moi_gio","Tra số điện thoại (findUser, findUserByUsername, getMultiUsersByPhones): lần mỗi giờ",m.gioi_han.tra_sdt_moi_gio,!0),T.jsx("h2",{className:"muc",children:"Chrome Automating"}),J("chrome.shortcut","Shortcut (trống = mặc định Auto\\automation_erp\\Automating - Chrome.lnk)",m.chrome.shortcut??"",!1),T.jsxs("div",{className:"dong",children:[T.jsx("span",{className:"sp",children:"Cổng CDP"}),T.jsx("input",{className:"o-so",value:e??9222,disabled:!0,readOnly:!0})]}),T.jsx("h2",{className:"muc",children:"Sự kiện"}),T.jsxs("div",{className:"dong",children:[T.jsx("button",{type:"button",role:"switch","aria-checked":m.luu_su_kien,"aria-label":"Lưu sự kiện",className:`sw${m.luu_su_kien?" on":""}`,onClick:()=>{z("luu_su_kien",!m.luu_su_kien)}}),T.jsx("span",{className:"sp",children:"Lưu sự kiện vào autozalo.db (giữ 30 ngày / 50.000 dòng)"})]}),T.jsx("h2",{className:"muc",children:"Đồng bộ từ điện thoại"}),T.jsxs("div",{className:"dong",children:[T.jsx("span",{className:"sp",children:"Dữ liệu syncMessages giữ trong autozalo.db tới khi xoá (không dựng lại được nếu điện thoại không còn tin)"}),T.jsx("button",{type:"button",className:`btn${x?" nguy":""}`,onClick:()=>{I()},children:x?"Bấm lần nữa để xoá":"Xoá dữ liệu đồng bộ"})]}),w&&T.jsx("div",{className:"muted",children:w})]}):T.jsx("div",{className:"muted trong",children:"Đang tải…"}),T.jsx("h2",{className:"muc",children:"Tên nhóm"}),T.jsx(ib,{nhom:l,map:c,dangNhap:h,onLuu:d}),T.jsx("div",{className:"nut-cuoi",children:T.jsx("button",{type:"button",className:"btn",onClick:i,children:"Đóng"})})]})})}const _p=s=>`${s.slice(8,10)}/${s.slice(5,7)}/${s.slice(0,4)}`,Zv=s=>`${_p(s)} ${s.slice(11,16)}`,ic=s=>s?s.slice(0,7):"—";function rb({onDong:s,onDaKiem:e}){const[i,r]=bt.useState(null),[l,c]=bt.useState(!1),[h,d]=bt.useState(""),[m,p]=bt.useState(""),S=()=>fn.capNhatLichSu().then(r,N=>d(N.message));bt.useEffect(()=>{S()},[]);const g=async()=>{c(!0),d(""),p("");try{await fn.capNhatKiem()}catch(N){d(N.message)}finally{await S(),c(!1),e()}},v=async()=>{d(""),p("");try{p((await fn.phieuPort()).tep)}catch(N){d(N.message)}},M=i?.lan_kiem??null,b=i?.moi_nhat??null;return T.jsx("div",{className:"lop mo",onClick:N=>{N.target===N.currentTarget&&s()},children:T.jsxs("div",{className:"hop",role:"dialog","aria-modal":"true","aria-label":"Cập nhật zca-js",children:[T.jsx("h2",{children:"Cập nhật zca-js"}),i?T.jsxs("div",{className:"meta",children:[T.jsx("span",{children:"Mốc đã port"}),T.jsx("b",{children:`${ic(i.moc.commit)} · ${i.moc.phien_ban}`}),T.jsx("span",{children:"Mới nhất trên main"}),T.jsx("b",{children:b?`${ic(b.head)} · ${_p(b.head_luc)} · ${b.head_tieu_de}`:ic(M?.head)}),T.jsx("span",{children:"npm"}),T.jsx("b",{children:b?.npm??M?.npm??"—"}),T.jsx("span",{children:"Kiểm lần cuối"}),T.jsx("b",{children:M?`${Zv(M.gio)} · ${M.tu_dong?"tự động":"bấm tay"} · ${M.ok?"xong":`lỗi: ${M.loi??""}`}`:"chưa kiểm"})]}):!h&&T.jsx("p",{className:"muted",children:"Đang tải…"}),i&&!M&&T.jsx("p",{className:"muted",children:"Chưa kiểm lần nào."}),i&&M?.ok&&M.head===i.moc.commit&&!b&&T.jsx("p",{className:"muted",children:"Không đổi — main vẫn ở mốc đã port."}),b&&T.jsxs(T.Fragment,{children:[T.jsx("h2",{className:"muc",children:`Commit mới (${b.tong_commit})`}),T.jsx("table",{children:T.jsx("tbody",{children:b.commit.map(N=>T.jsxs("tr",{children:[T.jsx("td",{children:T.jsx("code",{children:N.sha.slice(0,7)})}),T.jsx("td",{children:_p(N.luc)}),T.jsx("td",{children:N.tieu_de})]},N.sha))})}),b.commit.length<b.tong_commit&&T.jsx("p",{className:"muted",children:`GitHub chỉ trả ${b.commit.length}/${b.tong_commit} commit`}),T.jsx("h2",{className:"muc",children:"File đổi → phần cần port lại"}),b.file.length?T.jsxs("table",{children:[T.jsx("thead",{children:T.jsxs("tr",{children:[T.jsx("th",{children:"File zca-js"}),T.jsx("th",{children:"Trạng thái"}),T.jsx("th",{children:"Ảnh hưởng"})]})}),T.jsx("tbody",{children:b.file.map(N=>T.jsxs("tr",{className:N.uu_tien?"uu-tien":void 0,children:[T.jsx("td",{children:T.jsx("code",{children:N.duong})}),T.jsx("td",{children:N.trang_thai}),T.jsx("td",{children:N.anh_huong})]},N.duong))})]}):T.jsx("p",{className:"muted",children:"Không có file nguồn nào đổi."}),b.cay_cat_bot&&T.jsx("p",{className:"muted",children:"GitHub cắt bớt cây file: danh sách có thể thiếu"})]}),i&&i.cac_lan.length>0&&T.jsxs("details",{children:[T.jsx("summary",{children:`Các lần kiểm có thay đổi (${i.cac_lan.length})`}),T.jsx("ul",{children:i.cac_lan.map((N,x)=>T.jsx("li",{children:`${N.gio?Zv(N.gio):"—"} · ${ic(N.head)} · ${N.so_file} file`},x))})]}),h&&T.jsx("div",{className:"loi",role:"alert",children:h}),m&&T.jsx("p",{className:"muted",role:"status",children:`Đã lập phiếu: ${m}`}),T.jsxs("div",{className:"nut-cuoi",children:[T.jsx("button",{type:"button",className:"btn",disabled:l,onClick:()=>{g()},children:l?"Đang kiểm tra…":"Kiểm tra ngay"}),T.jsx("button",{type:"button",className:"btn chinh",disabled:!b?.file.length,onClick:()=>{v()},children:"Lập phiếu port"}),T.jsx("button",{type:"button",className:"btn",onClick:s,children:"Đóng"})]})]})})}const sb={xong:"xong",loi:"lỗi",huy:"đã huỷ"},ob=s=>`Lần gần nhất: ${Bc(s.bat_dau)} · ${sb[s.trang_thai??""]??"?"} · ${s.so_hoi_thoai??0} hội thoại · ${s.so_tin??0} tin`;function lb({onDong:s}){const[e,i]=bt.useState(null),[r,l]=bt.useState(""),[c,h]=bt.useState(null),[d,m]=bt.useState([]),[p,S]=bt.useState(!1),[g,v]=bt.useState(!1);bt.useEffect(()=>{fn.dongBoList().then(i,x=>l(x.message))},[]);const M=async(x,y)=>{v(!0);try{const w=await fn.dongBoTin(x,y);m(P=>y===void 0?w.items:[...P,...w.items]),S(w.con),l("")}catch(w){l(w.message)}finally{v(!1)}},b=x=>{h(x),m([]),S(!1),M(x)},N=d.length?d[d.length-1]:null;return T.jsx("div",{className:"lop mo",onClick:x=>{x.target===x.currentTarget&&s()},children:T.jsxs("div",{className:"hop rong",role:"dialog","aria-modal":"true","aria-label":"Dữ liệu đồng bộ",children:[T.jsx("h2",{children:"Dữ liệu đồng bộ từ điện thoại"}),e?.lan[0]&&T.jsx("div",{className:"muted",children:ob(e.lan[0])}),r&&T.jsx("div",{className:"loi",role:"alert",children:r}),e?e.hoi_thoai.length?T.jsxs("div",{className:"dong-bo",children:[T.jsx("ul",{className:"ds-ht",role:"listbox","aria-label":"Hội thoại đã đồng bộ",children:e.hoi_thoai.map(x=>T.jsxs("li",{role:"option","aria-selected":c===x.partition,className:c===x.partition?"on":"",onClick:()=>b(x.partition),children:[T.jsx("span",{className:"mono",children:x.thread_id??x.partition}),T.jsxs("span",{className:"muted",children:[x.thread_type==="group"?"Nhóm":"Cá nhân"," · ",x.so_tin," tin · ",Bc(x.last_ts)]})]},x.partition))}),T.jsx("div",{className:"ds-tin","aria-label":"Tin đã đồng bộ",children:c?T.jsxs(T.Fragment,{children:[!d.length&&!g&&T.jsx("p",{className:"muted",children:"Không có tin."}),d.map(x=>T.jsxs("div",{className:"tin-db",children:[T.jsxs("div",{className:"muted",children:[Bc(x.ts)," · ",T.jsx("span",{className:"mono",children:x.uid_from??"?"})]}),T.jsx("div",{children:x.content})]},x.khoa)),p&&N&&T.jsx("button",{type:"button",className:"btn",disabled:g,onClick:()=>{M(c,N.ts??void 0)},children:"Tải thêm"})]}):T.jsx("p",{className:"muted",children:"Chọn một hội thoại."})})]}):T.jsx("div",{className:"muted trong",children:"Chưa có dữ liệu đồng bộ. Chạy syncMessages (nhóm Phiên) để lấy tin từ điện thoại."}):T.jsx("div",{className:"muted trong",children:"Đang tải…"}),T.jsx("div",{className:"nut-cuoi",children:T.jsx("button",{type:"button",className:"btn",onClick:s,children:"Đóng"})})]})})}const RS={doc:"Đọc",gui:"Gửi tin/file",rieng:"Ghi riêng tư",cong_khai:"Ghi công khai",pha_huy:"Phá huỷ",phien:"Phiên",nang_cao:"Nâng cao",chrome:"Chrome đảm nhiệm"},Qv=["Tin nhắn","Hội thoại","Nhóm & cộng đồng","Bình chọn · Ghi chú · Nhắc hẹn","Bạn bè & liên hệ","Hồ sơ & tài khoản","Kinh doanh","Sticker & GIF","Phiên & nâng cao"];function ub(s){const e=i=>s.filter(r=>r.trang_thai_ham===i).length;return`${s.length} hàm · ${e("chay")} chạy được · ${e("chua_port")} chưa port · ${e("khoa")} khoá · ${e("chrome")} Chrome đảm nhiệm`}function CS(s,e){const i=[];let r=0;for(let l=0;l<s.length;l++){const c=s[l];if(c==="="&&s[l+1]===">"){l++;continue}"<([{".includes(c)?r++:">)]}".includes(c)?r--:c===e&&r===0&&i.push(l)}return i}function NS(s){const e=[-1,...CS(s,","),s.length];return e.slice(1).map((i,r)=>s.slice(e[r]+1,i).trim()).filter(Boolean).map(cb)}function cb(s){const e=/^([A-Za-z_$][\w$]*)(\??)\s*(?::\s*([\s\S]*))?$/.exec(s);if(!e)return{ten:s,tuyChon:!1,kieu:"",macDinh:""};const i=e[3]??"",r=CS(i,"=")[0],[l,c]=r===void 0?[i.trim(),""]:[i.slice(0,r).trim(),i.slice(r+1).trim()];return{ten:e[1],tuyChon:e[2]==="?"||c!=="",kieu:l,macDinh:c}}function vp(s){const e=s.trim();return e==="boolean"?"chon_bool":/\bThreadType\b/.test(e)?"chon_thread":/AttachmentSource|filePath|Buffer/.test(e)?"tep":e==="number"?"so":e===""||/^string(\s*\|\s*string\[\])?$/.test(e)?"chu":"json"}const fb={User:0,Group:1};function hb(s,e,i={}){const r={},l=(c,h)=>{try{return r[c.ten]=JSON.parse(h),null}catch{return`JSON của ${c.ten} hỏng`}};for(const c of s){if(vp(c.kieu)==="tep"){const m=i[c.ten];if(typeof m=="string")return{thamSo:r,loi:m};m&&(r[c.ten]=m);continue}const h=(e[c.ten]??"").trim();if(h==="")continue;let d=null;switch(vp(c.kieu)){case"chon_bool":r[c.ten]=h==="true";break;case"chon_thread":r[c.ten]=fb[h]??Number(h);break;case"so":{const m=Number(h);Number.isFinite(m)?r[c.ten]=m:d=`${c.ten} phải là số`;break}case"chu":c.kieu.includes("[]")&&h.startsWith("[")?d=l(c,h):r[c.ten]=h;break;case"json":d=l(c,h);break}if(d)return{thamSo:r,loi:d}}return{thamSo:r,loi:null}}const Jv=10;function db(s){return new Promise((e,i)=>{const r=new FileReader;r.onload=()=>{const l=String(r.result);e({ten:s.name,mime:s.type||"application/octet-stream",base64:l.slice(l.indexOf(",")+1)})},r.onerror=()=>i(r.error),r.readAsDataURL(s)})}const pb=s=>`${Math.max(1,Math.round(s/1024)).toLocaleString("vi-VN")} KB`;function mb({ds:s,giaTri:e,onDoi:i,tep:r,onTep:l,phienTep:c}){const h=async(d,m)=>{if(!m){l(d,null);return}if(m.size>Jv*1024*1024){l(d,`Tệp ${m.name} quá ${Jv} MB`);return}try{l(d,await db(m))}catch{l(d,`Không đọc được tệp ${m.name}`)}};return T.jsx("div",{className:"thamso",children:s.map(d=>{const m=`ts-${d.ten}`,p=e[d.ten]??"",S=M=>i({...e,[d.ten]:M.target.value}),g=d.macDinh?`(mặc định ${d.macDinh})`:"—";let v;switch(vp(d.kieu)){case"chon_bool":v=T.jsxs("select",{id:m,value:p,onChange:S,children:[T.jsx("option",{value:"",children:g}),T.jsx("option",{value:"false",children:"false"}),T.jsx("option",{value:"true",children:"true"})]});break;case"chon_thread":v=T.jsxs("select",{id:m,value:p,onChange:S,children:[T.jsx("option",{value:"",children:g}),T.jsx("option",{value:"User",children:"User"}),T.jsx("option",{value:"Group",children:"Group"})]});break;case"tep":{const M=r[d.ten];v=T.jsxs("div",{className:"o-tep",children:[T.jsx("input",{id:m,type:"file",onChange:b=>{h(d.ten,b.target.files?.[0])}},`${d.ten}-${c}`),typeof M=="string"?T.jsx("span",{className:"loi",role:"alert",children:M}):M&&T.jsxs("small",{className:"muted",children:[M.ten," · ",M.mime," · ",pb(M.base64.length*3/4)]})]});break}case"so":v=T.jsx("input",{id:m,type:"number",value:p,placeholder:d.macDinh,onChange:S});break;case"chu":v=T.jsx("input",{id:m,value:p,placeholder:d.macDinh||(d.kieu.includes("[]")?'chuỗi, hoặc mảng JSON ["…", "…"]':""),onChange:S});break;default:v=T.jsx("textarea",{id:m,rows:3,className:"mono",value:p,placeholder:`JSON — ${d.kieu}${d.macDinh?` = ${d.macDinh}`:""}`,onChange:S})}return T.jsxs(bt.Fragment,{children:[T.jsxs("label",{htmlFor:m,children:[d.ten,d.tuyChon&&T.jsx("span",{className:"muted",children:" (tuỳ chọn)"}),T.jsxs("small",{className:"mono",children:[d.kieu,d.macDinh?` = ${d.macDinh}`:""]})]}),v]},d.ten)})})}const gb=[["tat","Tất cả"],["chay","Chạy được"],["chua_port","Chưa port"],["khoa","Đang khoá"]];function wS({ham:s}){return s.trang_thai_ham==="chay"?null:s.trang_thai_ham==="chua_port"?T.jsx("span",{className:"k chua-port",children:"Chưa port"}):T.jsx("span",{className:"k",style:{background:`var(--${s.khoa})`},children:RS[s.khoa]??s.khoa})}function _b({ham:s,chon:e,onChon:i,cuon:r,onCuon:l}){const[c,h]=bt.useState(""),[d,m]=bt.useState("tat"),[p,S]=bt.useState(new Set),g=bt.useRef(null),v=bt.useRef(r);bt.useEffect(()=>{g.current&&(g.current.scrollTop=v.current)},[]);const M=bt.useMemo(()=>{const x=c.trim().toLowerCase();return s.filter(y=>(d==="tat"||y.trang_thai_ham===d)&&(!x||[y.ten,y.nhan,y.mo_ta,...y.endpoint].join(" ").toLowerCase().includes(x)))},[s,c,d]),b=[...Qv,...new Set(s.map(x=>x.nhom).filter(x=>!Qv.includes(x)))],N=x=>S(y=>{const w=new Set(y);return w.has(x)?w.delete(x):w.add(x),w});return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"tim",children:[T.jsx("input",{placeholder:"Tìm hàm (tên, mô tả, endpoint)…","aria-label":"Tìm hàm",value:c,onChange:x=>h(x.target.value)}),T.jsx("div",{className:"loc",children:gb.map(([x,y])=>T.jsx("button",{type:"button",className:`btn${d===x?" on":""}`,"aria-pressed":d===x,onClick:()=>m(x),children:y},x))}),T.jsx("div",{className:"tong",children:ub(s)}),T.jsxs("div",{className:"tong",children:["đang hiện ",M.length]})]}),T.jsxs("div",{className:"ds",ref:g,role:"listbox","aria-label":"Hàm zca-js",onScroll:x=>l(x.currentTarget.scrollTop),children:[b.map(x=>{const y=M.filter(P=>P.nhom===x).sort((P,U)=>P.ten.localeCompare(U.ten));if(!y.length)return null;const w=!p.has(x);return T.jsxs("div",{role:"group","aria-label":x,children:[T.jsxs("button",{type:"button",className:"nhom","aria-expanded":w,onClick:()=>N(x),children:[T.jsx("span",{children:x}),T.jsxs("span",{children:[y.length," · ",y.filter(P=>P.trang_thai_ham==="chay").length," chạy được"]})]}),w&&y.map(P=>T.jsxs("div",{role:"option","aria-selected":P.ten===e,tabIndex:0,className:`ham${P.ten===e?" on":""}`,onClick:()=>i(P.ten),onKeyDown:U=>{(U.key==="Enter"||U.key===" ")&&(U.preventDefault(),i(P.ten))},children:[T.jsx("span",{className:"t mono",children:P.ten})," ",T.jsx(wS,{ham:P})]},P.ten))]},x)}),!M.length&&T.jsx("div",{className:"muted trong",children:"Không có hàm khớp."})]})]})}const vb={listen:"AutoZalo đọc khung WebSocket của tab chat.zalo.me qua CDP — xem Sự kiện trực tiếp.",login:"Đăng nhập ngay trong Chrome Automating: bấm Đăng nhập ở thanh trên.",loginQR:"Quét QR ngay trong Chrome Automating: bấm Đăng nhập ở thanh trên."};function xb({ham:s,form:e,onForm:i,tep:r,onTep:l,phienTep:c,dangChay:h,onChay:d,onHuy:m}){const[p,S]=bt.useState(""),g=s.tham_so?NS(s.tham_so):[],v=s.can_xac_nhan&&s.trang_thai_ham==="chay",M=s.trang_thai_ham==="chay"&&(!v||p===s.ten)&&!h;return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"the",children:[T.jsxs("div",{className:"dau-ham",children:[T.jsx("h1",{className:"mono",children:s.ten}),T.jsx(wS,{ham:s})]}),T.jsx("div",{children:s.nhan}),T.jsx("div",{className:"muted",children:s.mo_ta||"(zca-js không có mô tả)"}),T.jsxs("div",{className:"meta",children:[T.jsx("span",{children:"Nhóm"}),T.jsx("b",{children:s.nhom}),T.jsx("span",{children:"Nguồn zca-js"}),T.jsxs("b",{className:"mono",children:[s.nguon," · blob ",s.blob.slice(0,7)]}),T.jsx("span",{children:"Endpoint"}),T.jsx("b",{className:"mono",children:s.endpoint.length?s.endpoint.map(b=>T.jsx("div",{children:b},b)):"—"}),T.jsx("span",{children:"HTTP"}),T.jsxs("b",{children:[s.phuong_thuc.join("/")||"—",s.ma_hoa_tham_so?" · tham số mã hoá AES":""]})]}),s.trang_thai_ham==="chrome"&&T.jsxs("div",{className:"khoa chrome",children:[T.jsx("b",{children:"Chrome đảm nhiệm."})," ",vb[s.ten]??""]}),s.trang_thai_ham==="khoa"&&T.jsxs("div",{className:"khoa",children:[T.jsxs("b",{children:["Đang khoá — ",RS[s.khoa]??s.khoa,"."]})," ","Mở trong Cài đặt → Khoá theo nhóm (gõ tên nhóm để xác nhận). Không gửi gì tới Zalo."]}),s.trang_thai_ham==="chua_port"&&T.jsxs("div",{className:"khoa chua-port",children:[T.jsx("b",{children:"Chưa port."})," Hàm có trong zca-js nhưng AutoZalo chưa làm; không gửi gì tới Zalo."]})]}),T.jsxs("div",{className:"the",children:[T.jsx("h2",{children:"Tham số"}),g.length?T.jsx(mb,{ds:g,giaTri:e,onDoi:i,tep:r,onTep:l,phienTep:c}):T.jsx("div",{className:"muted",children:"Không có tham số."}),v&&T.jsxs("div",{className:"xac-nhan",children:[T.jsxs("label",{htmlFor:"xac-nhan",children:['Gõ đúng tên hàm "',s.ten,'" để chạy (nhóm Phá huỷ)']}),T.jsx("input",{id:"xac-nhan",className:"mono",autoComplete:"off",value:p,onChange:b=>S(b.target.value)})]}),T.jsxs("div",{className:"nut",children:[T.jsx("button",{type:"button",className:"btn chinh",disabled:!M,onClick:()=>d(v?p:void 0),children:"Chạy"}),h&&T.jsx("button",{type:"button",className:"btn",onClick:m,children:"Huỷ"}),T.jsx("button",{type:"button",className:"btn",disabled:h,onClick:()=>i({}),children:"Xoá form"})]})]})]})}const Sb=s=>new Date(s).toLocaleTimeString("vi-VN",{hour12:!1});function yb({phien:s}){const[e,i]=bt.useState(null),[r,l]=bt.useState("");return bt.useEffect(()=>{let c=!1;return fn.nhatKy().then(h=>{c||(i(h.items),l(""))},h=>{c||l(h.message)}),()=>{c=!0}},[s]),r?T.jsx("div",{className:"loi",role:"alert",children:r}):e?e.length?T.jsx("div",{className:"bang",children:T.jsxs("table",{children:[T.jsx("thead",{children:T.jsxs("tr",{children:[T.jsx("th",{children:"Lúc"}),T.jsx("th",{children:"Hàm"}),T.jsx("th",{children:"Kết quả"}),T.jsx("th",{children:"Mã lỗi"}),T.jsx("th",{children:"ms"}),T.jsx("th",{children:"Tham số"})]})}),T.jsx("tbody",{children:e.map(c=>T.jsxs("tr",{children:[T.jsx("td",{className:"mono",children:Sb(c.luc)}),T.jsx("td",{className:"mono",children:c.ham}),T.jsx("td",{children:c.ket_qua}),T.jsx("td",{children:c.ma_loi??""}),T.jsx("td",{children:c.thoi_gian_ms??""}),T.jsx("td",{className:"mono",children:c.tham_so_rut_gon})]},c.id))})]})}):T.jsx("div",{className:"muted trong",children:"Chưa gọi hàm nào."}):T.jsx("div",{className:"muted trong",children:"Đang tải…"})}const Mb=s=>String(Math.round(s/100)/10).replace(".",",");function Eb(s){return s instanceof uo&&s.cho_ms!==void 0?`${s.message}. Chờ ${Mb(s.cho_ms)} s rồi chạy lại.`:s.message}function Tb(s){switch(s.loai){case"dien_thoai":return s.chu;case"hoi_thoai":return`${s.tong} hội thoại`;case"tin":return`${s.tin} tin (${s.hoi_thoai}/${s.tong_hoi_thoai} hội thoại)`}}function bb({chay:s,phienNhatKy:e,tienTrinh:i=null}){const[r,l]=bt.useState("kq"),c=(h,d)=>T.jsx("button",{type:"button",role:"tab","aria-selected":r===h,className:r===h?"on":"",onClick:()=>l(h),children:d});return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"tab",role:"tablist",children:[c("kq","Kết quả"),c("nk","Nhật ký gọi")]}),r==="nk"?T.jsx(yb,{phien:e}):T.jsx(Ab,{chay:s,tienTrinh:i})]})}function Ab({chay:s,tienTrinh:e}){switch(s.loai){case"cho":return T.jsx("pre",{className:"muted",children:"Chọn một hàm rồi bấm Chạy."});case"dang_chay":return T.jsxs(T.Fragment,{children:[T.jsxs("pre",{className:"muted",children:["Đang chạy ",s.ham,"…"]}),s.ham==="syncMessages"&&e&&T.jsx("div",{className:"tien-trinh",role:"status",children:Tb(e)})]});case"xong":return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"dau-kq",children:[T.jsx("b",{className:"mono",children:s.ham})," · ",s.ms," ms"]}),T.jsx("pre",{children:JSON.stringify(s.ketQua,null,2)})]});case"loi":return T.jsxs(T.Fragment,{children:[T.jsx("div",{className:"dau-kq",children:T.jsx("b",{className:"mono",children:s.ham})}),T.jsx("div",{className:"loi",role:"alert",children:Eb(s.loi)})]})}}const mm="187",Rb=0,$v=1,Cb=2,Rc=1,Nb=2,El=3,es=0,ai=1,La=2,fo=0,Al=1,tx=2,ex=3,nx=4,wb=5,lo=100,Db=101,Lb=102,Ub=103,Ob=104,Pb=200,Ib=201,zb=202,Bb=203,DS=204,LS=205,Fb=206,Hb=207,Gb=208,Vb=209,kb=210,Xb=211,qb=212,Wb=213,Yb=214,xp=0,Sp=1,yp=2,Nl=3,Mp=4,Ep=5,Tp=6,bp=7,US=0,jb=1,Kb=2,Oa=0,OS=1,PS=2,IS=3,zS=4,BS=5,FS=6,HS=7,GS=300,go=301,wl=302,Id=303,zd=304,Ap=1e3,Ua=1001,Rp=1002,Hn=1003,Zb=1004,ac=1005,ii=1006,Bd=1007,yr=1008,Di=1009,VS=1010,kS=1011,Dl=1012,gm=1013,ua=1014,sa=1015,ca=1016,_m=1017,vm=1018,_o=1020,XS=35902,qS=35899,WS=1021,YS=1022,oa=1023,Er=1026,Mr=1027,jS=1028,xm=1029,ns=1030,Sm=1031,ym=1033,Cc=33776,Nc=33777,wc=33778,Dc=33779,Cp=35840,Np=35841,wp=35842,Dp=35843,Lp=36196,Up=37492,Op=37496,Pp=37488,Ip=37489,Fc=37490,zp=37491,Bp=37808,Fp=37809,Hp=37810,Gp=37811,Vp=37812,kp=37813,Xp=37814,qp=37815,Wp=37816,Yp=37817,jp=37818,Kp=37819,Zp=37820,Qp=37821,Jp=36492,$p=36494,tm=36495,em=36283,nm=36284,Hc=36285,im=36286,Qb=3200,ix=0,Jb=1,xr="",Ni="srgb",Gc="srgb-linear",Vc="linear",Ye="srgb",Fd=7680,$b=519,t1=512,e1=513,n1=514,KS=515,i1=516,a1=517,ZS=518,QS=519,r1=35044,ax="300 es",Xi=2e3,kc=2001;function s1(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function Xc(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function o1(){const s=Xc("canvas");return s.style.display="block",s}const rx={};function sx(...s){const e="THREE."+s.shift();console.log(e,...s)}function JS(s){const e=s[0];if(typeof e=="string"&&e.startsWith("TSL:")){const i=s[1];i&&i.isStackTrace?s[0]+=" "+i.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function fe(...s){s=JS(s);const e="THREE."+s.shift();{const i=s[0];i&&i.isStackTrace?console.warn(i.getError(e)):console.warn(e,...s)}}function Fe(...s){s=JS(s);const e="THREE."+s.shift();{const i=s[0];i&&i.isStackTrace?console.error(i.getError(e)):console.error(e,...s)}}function Lc(...s){const e=s.join(" ");e in rx||(rx[e]=!0,fe(...s))}function l1(s,e,i){return new Promise(function(r,l){function c(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:l();break;case s.TIMEOUT_EXPIRED:setTimeout(c,i);break;default:r()}}setTimeout(c,i)})}const u1={[xp]:xp,[yp]:Tp,[Mp]:Mp,[Nl]:Ep,[Sp]:Sp,[Tp]:yp,[bp]:bp,[Ep]:Nl};class as{addEventListener(e,i){this._listeners===void 0&&(this._listeners={});const r=this._listeners;r[e]===void 0&&(r[e]=[]),r[e].indexOf(i)===-1&&r[e].push(i)}hasEventListener(e,i){const r=this._listeners;return r===void 0?!1:r[e]!==void 0&&r[e].indexOf(i)!==-1}removeEventListener(e,i){const r=this._listeners;if(r===void 0)return;const l=r[e];if(l!==void 0){const c=l.indexOf(i);c!==-1&&l.splice(c,1)}}dispatchEvent(e){const i=this._listeners;if(i===void 0)return;const r=i[e.type];if(r!==void 0){e.target=this;const l=r.slice(0);for(let c=0,h=l.length;c<h;c++)l[c].call(this,e);e.target=null}}}const Vn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Hd=Math.PI/180,am=180/Math.PI;function Ll(){const s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(Vn[s&255]+Vn[s>>8&255]+Vn[s>>16&255]+Vn[s>>24&255]+"-"+Vn[e&255]+Vn[e>>8&255]+"-"+Vn[e>>16&15|64]+Vn[e>>24&255]+"-"+Vn[i&63|128]+Vn[i>>8&255]+"-"+Vn[i>>16&255]+Vn[i>>24&255]+Vn[r&255]+Vn[r>>8&255]+Vn[r>>16&255]+Vn[r>>24&255]).toLowerCase()}function De(s,e,i){return Math.max(e,Math.min(i,s))}function c1(s,e){return(s%e+e)%e}function Gd(s,e,i){return(1-i)*s+i*e}function f1(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Mm(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function h1(s,e){if(e.constructor===Float32Array)return s;const i=Mm(e);if(i===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/i,-1)}function d1(s,e){if(e.constructor===Float32Array)return s;const i=Mm(e);if(i===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*i)}const Rm=class Rm{constructor(e=0,i=0){this.x=e,this.y=i}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,i){return this.x=e,this.y=i,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const i=this.x,r=this.y,l=e.elements;return this.x=l[0]*i+l[3]*r+l[6],this.y=l[1]*i+l[4]*r+l[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,i){return this.x=De(this.x,e.x,i.x),this.y=De(this.y,e.y,i.y),this}clampScalar(e,i){return this.x=De(this.x,e,i),this.y=De(this.y,e,i),this}clampLength(e,i){const r=this.length();return this.divideScalar(r||1).multiplyScalar(De(r,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const r=this.dot(e)/i;return Math.acos(De(r,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,r=this.y-e.y;return i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this}lerpVectors(e,i,r){return this.x=e.x+(i.x-e.x)*r,this.y=e.y+(i.y-e.y)*r,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this}rotateAround(e,i){const r=Math.cos(i),l=Math.sin(i),c=this.x-e.x,h=this.y-e.y;return this.x=c*r-h*l+e.x,this.y=c*l+h*r+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Rm.prototype.isVector2=!0;let Pe=Rm;class So{constructor(e=0,i=0,r=0,l=1){this.isQuaternion=!0,this._x=e,this._y=i,this._z=r,this._w=l}static slerpFlat(e,i,r,l,c,h,d){let m=r[l+0],p=r[l+1],S=r[l+2],g=r[l+3],v=c[h+0],M=c[h+1],b=c[h+2],N=c[h+3];if(g!==N||m!==v||p!==M||S!==b){let x=m*v+p*M+S*b+g*N;x<0&&(v=-v,M=-M,b=-b,N=-N,x=-x);let y=1-d;if(x<.9995){const w=Math.acos(x),P=Math.sin(w);y=Math.sin(y*w)/P,d=Math.sin(d*w)/P,m=m*y+v*d,p=p*y+M*d,S=S*y+b*d,g=g*y+N*d}else{m=m*y+v*d,p=p*y+M*d,S=S*y+b*d,g=g*y+N*d;const w=1/Math.sqrt(m*m+p*p+S*S+g*g);m*=w,p*=w,S*=w,g*=w}}e[i]=m,e[i+1]=p,e[i+2]=S,e[i+3]=g}static multiplyQuaternionsFlat(e,i,r,l,c,h){const d=r[l],m=r[l+1],p=r[l+2],S=r[l+3],g=c[h],v=c[h+1],M=c[h+2],b=c[h+3];return e[i]=d*b+S*g+m*M-p*v,e[i+1]=m*b+S*v+p*g-d*M,e[i+2]=p*b+S*M+d*v-m*g,e[i+3]=S*b-d*g-m*v-p*M,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,i,r,l){return this._x=e,this._y=i,this._z=r,this._w=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,i=!0){const r=e._x,l=e._y,c=e._z,h=e._order,d=Math.cos,m=Math.sin,p=d(r/2),S=d(l/2),g=d(c/2),v=m(r/2),M=m(l/2),b=m(c/2);switch(h){case"XYZ":this._x=v*S*g+p*M*b,this._y=p*M*g-v*S*b,this._z=p*S*b+v*M*g,this._w=p*S*g-v*M*b;break;case"YXZ":this._x=v*S*g+p*M*b,this._y=p*M*g-v*S*b,this._z=p*S*b-v*M*g,this._w=p*S*g+v*M*b;break;case"ZXY":this._x=v*S*g-p*M*b,this._y=p*M*g+v*S*b,this._z=p*S*b+v*M*g,this._w=p*S*g-v*M*b;break;case"ZYX":this._x=v*S*g-p*M*b,this._y=p*M*g+v*S*b,this._z=p*S*b-v*M*g,this._w=p*S*g+v*M*b;break;case"YZX":this._x=v*S*g+p*M*b,this._y=p*M*g+v*S*b,this._z=p*S*b-v*M*g,this._w=p*S*g-v*M*b;break;case"XZY":this._x=v*S*g-p*M*b,this._y=p*M*g-v*S*b,this._z=p*S*b+v*M*g,this._w=p*S*g+v*M*b;break;default:fe("Quaternion: .setFromEuler() encountered an unknown order: "+h)}return i===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,i){const r=i/2,l=Math.sin(r);return this._x=e.x*l,this._y=e.y*l,this._z=e.z*l,this._w=Math.cos(r),this._onChangeCallback(),this}setFromRotationMatrix(e){const i=e.elements,r=i[0],l=i[4],c=i[8],h=i[1],d=i[5],m=i[9],p=i[2],S=i[6],g=i[10],v=r+d+g;if(v>0){const M=.5/Math.sqrt(v+1);this._w=.25/M,this._x=(S-m)*M,this._y=(c-p)*M,this._z=(h-l)*M}else if(r>d&&r>g){const M=2*Math.sqrt(1+r-d-g);this._w=(S-m)/M,this._x=.25*M,this._y=(l+h)/M,this._z=(c+p)/M}else if(d>g){const M=2*Math.sqrt(1+d-r-g);this._w=(c-p)/M,this._x=(l+h)/M,this._y=.25*M,this._z=(m+S)/M}else{const M=2*Math.sqrt(1+g-r-d);this._w=(h-l)/M,this._x=(c+p)/M,this._y=(m+S)/M,this._z=.25*M}return this._onChangeCallback(),this}setFromUnitVectors(e,i){let r=e.dot(i)+1;return r<1e-8?(r=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=r):(this._x=0,this._y=-e.z,this._z=e.y,this._w=r)):(this._x=e.y*i.z-e.z*i.y,this._y=e.z*i.x-e.x*i.z,this._z=e.x*i.y-e.y*i.x,this._w=r),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(De(this.dot(e),-1,1)))}rotateTowards(e,i){const r=this.angleTo(e);if(r===0)return this;const l=Math.min(1,i/r);return this.slerp(e,l),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,i){const r=e._x,l=e._y,c=e._z,h=e._w,d=i._x,m=i._y,p=i._z,S=i._w;return this._x=r*S+h*d+l*p-c*m,this._y=l*S+h*m+c*d-r*p,this._z=c*S+h*p+r*m-l*d,this._w=h*S-r*d-l*m-c*p,this._onChangeCallback(),this}slerp(e,i){let r=e._x,l=e._y,c=e._z,h=e._w,d=this.dot(e);d<0&&(r=-r,l=-l,c=-c,h=-h,d=-d);let m=1-i;if(d<.9995){const p=Math.acos(d),S=Math.sin(p);m=Math.sin(m*p)/S,i=Math.sin(i*p)/S,this._x=this._x*m+r*i,this._y=this._y*m+l*i,this._z=this._z*m+c*i,this._w=this._w*m+h*i,this._onChangeCallback()}else this._x=this._x*m+r*i,this._y=this._y*m+l*i,this._z=this._z*m+c*i,this._w=this._w*m+h*i,this.normalize();return this}slerpQuaternions(e,i,r){return this.copy(e).slerp(i,r)}random(){const e=2*Math.PI*Math.random(),i=2*Math.PI*Math.random(),r=Math.random(),l=Math.sqrt(1-r),c=Math.sqrt(r);return this.set(l*Math.sin(e),l*Math.cos(e),c*Math.sin(i),c*Math.cos(i))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,i=0){return this._x=e[i],this._y=e[i+1],this._z=e[i+2],this._w=e[i+3],this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._w,e}fromBufferAttribute(e,i){return this._x=e.getX(i),this._y=e.getY(i),this._z=e.getZ(i),this._w=e.getW(i),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Cm=class Cm{constructor(e=0,i=0,r=0){this.x=e,this.y=i,this.z=r}set(e,i,r){return r===void 0&&(r=this.z),this.x=e,this.y=i,this.z=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,i){return this.x=e.x*i.x,this.y=e.y*i.y,this.z=e.z*i.z,this}applyEuler(e){return this.applyQuaternion(ox.setFromEuler(e))}applyAxisAngle(e,i){return this.applyQuaternion(ox.setFromAxisAngle(e,i))}applyMatrix3(e){const i=this.x,r=this.y,l=this.z,c=e.elements;return this.x=c[0]*i+c[3]*r+c[6]*l,this.y=c[1]*i+c[4]*r+c[7]*l,this.z=c[2]*i+c[5]*r+c[8]*l,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const i=this.x,r=this.y,l=this.z,c=e.elements,h=1/(c[3]*i+c[7]*r+c[11]*l+c[15]);return this.x=(c[0]*i+c[4]*r+c[8]*l+c[12])*h,this.y=(c[1]*i+c[5]*r+c[9]*l+c[13])*h,this.z=(c[2]*i+c[6]*r+c[10]*l+c[14])*h,this}applyQuaternion(e){const i=this.x,r=this.y,l=this.z,c=e.x,h=e.y,d=e.z,m=e.w,p=2*(h*l-d*r),S=2*(d*i-c*l),g=2*(c*r-h*i);return this.x=i+m*p+h*g-d*S,this.y=r+m*S+d*p-c*g,this.z=l+m*g+c*S-h*p,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const i=this.x,r=this.y,l=this.z,c=e.elements;return this.x=c[0]*i+c[4]*r+c[8]*l,this.y=c[1]*i+c[5]*r+c[9]*l,this.z=c[2]*i+c[6]*r+c[10]*l,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,i){return this.x=De(this.x,e.x,i.x),this.y=De(this.y,e.y,i.y),this.z=De(this.z,e.z,i.z),this}clampScalar(e,i){return this.x=De(this.x,e,i),this.y=De(this.y,e,i),this.z=De(this.z,e,i),this}clampLength(e,i){const r=this.length();return this.divideScalar(r||1).multiplyScalar(De(r,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this}lerpVectors(e,i,r){return this.x=e.x+(i.x-e.x)*r,this.y=e.y+(i.y-e.y)*r,this.z=e.z+(i.z-e.z)*r,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,i){const r=e.x,l=e.y,c=e.z,h=i.x,d=i.y,m=i.z;return this.x=l*m-c*d,this.y=c*h-r*m,this.z=r*d-l*h,this}projectOnVector(e){const i=e.lengthSq();if(i===0)return this.set(0,0,0);const r=e.dot(this)/i;return this.copy(e).multiplyScalar(r)}projectOnPlane(e){return Vd.copy(this).projectOnVector(e),this.sub(Vd)}reflect(e){return this.sub(Vd.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const r=this.dot(e)/i;return Math.acos(De(r,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,r=this.y-e.y,l=this.z-e.z;return i*i+r*r+l*l}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,i,r){const l=Math.sin(i)*e;return this.x=l*Math.sin(r),this.y=Math.cos(i)*e,this.z=l*Math.cos(r),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,i,r){return this.x=e*Math.sin(i),this.y=r,this.z=e*Math.cos(i),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this}setFromMatrixScale(e){const i=this.setFromMatrixColumn(e,0).length(),r=this.setFromMatrixColumn(e,1).length(),l=this.setFromMatrixColumn(e,2).length();return this.x=i,this.y=r,this.z=l,this}setFromMatrixColumn(e,i){return this.fromArray(e.elements,i*4)}setFromMatrix3Column(e,i){return this.fromArray(e.elements,i*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,i=Math.random()*2-1,r=Math.sqrt(1-i*i);return this.x=r*Math.cos(e),this.y=i,this.z=r*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Cm.prototype.isVector3=!0;let ft=Cm;const Vd=new ft,ox=new So,Nm=class Nm{constructor(e,i,r,l,c,h,d,m,p){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,i,r,l,c,h,d,m,p)}set(e,i,r,l,c,h,d,m,p){const S=this.elements;return S[0]=e,S[1]=l,S[2]=d,S[3]=i,S[4]=c,S[5]=m,S[6]=r,S[7]=h,S[8]=p,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const i=this.elements,r=e.elements;return i[0]=r[0],i[1]=r[1],i[2]=r[2],i[3]=r[3],i[4]=r[4],i[5]=r[5],i[6]=r[6],i[7]=r[7],i[8]=r[8],this}extractBasis(e,i,r){return e.setFromMatrix3Column(this,0),i.setFromMatrix3Column(this,1),r.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const i=e.elements;return this.set(i[0],i[4],i[8],i[1],i[5],i[9],i[2],i[6],i[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const r=e.elements,l=i.elements,c=this.elements,h=r[0],d=r[3],m=r[6],p=r[1],S=r[4],g=r[7],v=r[2],M=r[5],b=r[8],N=l[0],x=l[3],y=l[6],w=l[1],P=l[4],U=l[7],z=l[2],I=l[5],E=l[8];return c[0]=h*N+d*w+m*z,c[3]=h*x+d*P+m*I,c[6]=h*y+d*U+m*E,c[1]=p*N+S*w+g*z,c[4]=p*x+S*P+g*I,c[7]=p*y+S*U+g*E,c[2]=v*N+M*w+b*z,c[5]=v*x+M*P+b*I,c[8]=v*y+M*U+b*E,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[3]*=e,i[6]*=e,i[1]*=e,i[4]*=e,i[7]*=e,i[2]*=e,i[5]*=e,i[8]*=e,this}determinant(){const e=this.elements,i=e[0],r=e[1],l=e[2],c=e[3],h=e[4],d=e[5],m=e[6],p=e[7],S=e[8];return i*h*S-i*d*p-r*c*S+r*d*m+l*c*p-l*h*m}invert(){const e=this.elements,i=e[0],r=e[1],l=e[2],c=e[3],h=e[4],d=e[5],m=e[6],p=e[7],S=e[8],g=S*h-d*p,v=d*m-S*c,M=p*c-h*m,b=i*g+r*v+l*M;if(b===0)return this.set(0,0,0,0,0,0,0,0,0);const N=1/b;return e[0]=g*N,e[1]=(l*p-S*r)*N,e[2]=(d*r-l*h)*N,e[3]=v*N,e[4]=(S*i-l*m)*N,e[5]=(l*c-d*i)*N,e[6]=M*N,e[7]=(r*m-p*i)*N,e[8]=(h*i-r*c)*N,this}transpose(){let e;const i=this.elements;return e=i[1],i[1]=i[3],i[3]=e,e=i[2],i[2]=i[6],i[6]=e,e=i[5],i[5]=i[7],i[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const i=this.elements;return e[0]=i[0],e[1]=i[3],e[2]=i[6],e[3]=i[1],e[4]=i[4],e[5]=i[7],e[6]=i[2],e[7]=i[5],e[8]=i[8],this}setUvTransform(e,i,r,l,c,h,d){const m=Math.cos(c),p=Math.sin(c);return this.set(r*m,r*p,-r*(m*h+p*d)+h+e,-l*p,l*m,-l*(-p*h+m*d)+d+i,0,0,1),this}scale(e,i){return Lc("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(kd.makeScale(e,i)),this}rotate(e){return Lc("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(kd.makeRotation(-e)),this}translate(e,i){return Lc("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(kd.makeTranslation(e,i)),this}makeTranslation(e,i){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,i,0,0,1),this}makeRotation(e){const i=Math.cos(e),r=Math.sin(e);return this.set(i,-r,0,r,i,0,0,0,1),this}makeScale(e,i){return this.set(e,0,0,0,i,0,0,0,1),this}equals(e){const i=this.elements,r=e.elements;for(let l=0;l<9;l++)if(i[l]!==r[l])return!1;return!0}fromArray(e,i=0){for(let r=0;r<9;r++)this.elements[r]=e[r+i];return this}toArray(e=[],i=0){const r=this.elements;return e[i]=r[0],e[i+1]=r[1],e[i+2]=r[2],e[i+3]=r[3],e[i+4]=r[4],e[i+5]=r[5],e[i+6]=r[6],e[i+7]=r[7],e[i+8]=r[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Nm.prototype.isMatrix3=!0;let he=Nm;const kd=new he,lx=new he().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ux=new he().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function p1(){const s={enabled:!0,workingColorSpace:Gc,spaces:{},convert:function(l,c,h){return this.enabled===!1||c===h||!c||!h||(this.spaces[c].transfer===Ye&&(l.r=Pa(l.r),l.g=Pa(l.g),l.b=Pa(l.b)),this.spaces[c].primaries!==this.spaces[h].primaries&&(l.applyMatrix3(this.spaces[c].toXYZ),l.applyMatrix3(this.spaces[h].fromXYZ)),this.spaces[h].transfer===Ye&&(l.r=ho(l.r),l.g=ho(l.g),l.b=ho(l.b))),l},workingToColorSpace:function(l,c){return this.convert(l,this.workingColorSpace,c)},colorSpaceToWorking:function(l,c){return this.convert(l,c,this.workingColorSpace)},getPrimaries:function(l){return this.spaces[l].primaries},getTransfer:function(l){return l===xr?Vc:this.spaces[l].transfer},getToneMappingMode:function(l){return this.spaces[l].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(l,c=this.workingColorSpace){return l.fromArray(this.spaces[c].luminanceCoefficients)},define:function(l){Object.assign(this.spaces,l)},_getMatrix:function(l,c,h){return l.copy(this.spaces[h].fromXYZ).multiply(this.spaces[c].toXYZ)},_getDrawingBufferColorSpace:function(l){return this.spaces[l].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(l=this.workingColorSpace){return this.spaces[l].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],i=[.2126,.7152,.0722],r=[.3127,.329];return s.define({[Gc]:{primaries:e,whitePoint:r,transfer:Vc,toXYZ:lx,fromXYZ:ux,luminanceCoefficients:i,workingColorSpaceConfig:{unpackColorSpace:Ni},outputColorSpaceConfig:{drawingBufferColorSpace:Ni}},[Ni]:{primaries:e,whitePoint:r,transfer:Ye,toXYZ:lx,fromXYZ:ux,luminanceCoefficients:i,outputColorSpaceConfig:{drawingBufferColorSpace:Ni}}}),s}const we=p1();function Pa(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function ho(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Zs;class m1{static getDataURL(e,i="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let r;if(e instanceof HTMLCanvasElement)r=e;else{Zs===void 0&&(Zs=Xc("canvas")),Zs.width=e.width,Zs.height=e.height;const l=Zs.getContext("2d");e instanceof ImageData?l.putImageData(e,0,0):l.drawImage(e,0,0,e.width,e.height),r=Zs}return r.toDataURL(i)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const i=Xc("canvas");i.width=e.width,i.height=e.height;const r=i.getContext("2d");r.drawImage(e,0,0,e.width,e.height);const l=r.getImageData(0,0,e.width,e.height),c=l.data;for(let h=0;h<c.length;h++)c[h]=Pa(c[h]/255)*255;return r.putImageData(l,0,0),i}else if(e.data){const i=e.data.slice(0);for(let r=0;r<i.length;r++)i instanceof Uint8Array||i instanceof Uint8ClampedArray?i[r]=Math.floor(Pa(i[r]/255)*255):i[r]=Pa(i[r]);return{data:i,width:e.width,height:e.height}}else return fe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let g1=0;class Em{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:g1++}),this.uuid=Ll(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const i=this.data;return typeof HTMLVideoElement<"u"&&i instanceof HTMLVideoElement?e.set(i.videoWidth,i.videoHeight,0):typeof VideoFrame<"u"&&i instanceof VideoFrame?e.set(i.displayWidth,i.displayHeight,0):i!==null?e.set(i.width||0,i.height||0,i.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const r={uuid:this.uuid,url:""},l=this.data;if(l!==null){let c;if(Array.isArray(l)){c=[];for(let h=0,d=l.length;h<d;h++)l[h].isDataTexture?c.push(Xd(l[h].image)):c.push(Xd(l[h]))}else c=Xd(l);r.url=c}return i||(e.images[this.uuid]=r),r}}function Xd(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?m1.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(fe("Texture: Unable to serialize Texture."),{})}let _1=0;const qd=new ft;class Kn extends as{constructor(e=Kn.DEFAULT_IMAGE,i=Kn.DEFAULT_MAPPING,r=Ua,l=Ua,c=ii,h=yr,d=oa,m=Di,p=Kn.DEFAULT_ANISOTROPY,S=xr){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:_1++}),this.uuid=Ll(),this.name="",this.source=new Em(e),this.mipmaps=[],this.mapping=i,this.channel=0,this.wrapS=r,this.wrapT=l,this.magFilter=c,this.minFilter=h,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=m,this.offset=new Pe(0,0),this.repeat=new Pe(1,1),this.center=new Pe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new he,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=S,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(qd).x}get height(){return this.source.getSize(qd).y}get depth(){return this.source.getSize(qd).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const i in e){const r=e[i];if(r===void 0){fe(`Texture.setValues(): parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){fe(`Texture.setValues(): property '${i}' does not exist.`);continue}l&&r&&l.isVector2&&r.isVector2||l&&r&&l.isVector3&&r.isVector3||l&&r&&l.isMatrix3&&r.isMatrix3?l.copy(r):this[i]=r}}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const r={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(r.userData=this.userData),i||(e.textures[this.uuid]=r),r}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==GS)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ap:e.x=e.x-Math.floor(e.x);break;case Ua:e.x=e.x<0?0:1;break;case Rp:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ap:e.y=e.y-Math.floor(e.y);break;case Ua:e.y=e.y<0?0:1;break;case Rp:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Kn.DEFAULT_IMAGE=null;Kn.DEFAULT_MAPPING=GS;Kn.DEFAULT_ANISOTROPY=1;const wm=class wm{constructor(e=0,i=0,r=0,l=1){this.x=e,this.y=i,this.z=r,this.w=l}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,i,r,l){return this.x=e,this.y=i,this.z=r,this.w=l,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;case 3:this.w=i;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this.w=e.w+i.w,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this.w+=e.w*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this.w=e.w-i.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const i=this.x,r=this.y,l=this.z,c=this.w,h=e.elements;return this.x=h[0]*i+h[4]*r+h[8]*l+h[12]*c,this.y=h[1]*i+h[5]*r+h[9]*l+h[13]*c,this.z=h[2]*i+h[6]*r+h[10]*l+h[14]*c,this.w=h[3]*i+h[7]*r+h[11]*l+h[15]*c,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const i=Math.sqrt(1-e.w*e.w);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let i,r,l,c;const m=e.elements,p=m[0],S=m[4],g=m[8],v=m[1],M=m[5],b=m[9],N=m[2],x=m[6],y=m[10];if(Math.abs(S-v)<.01&&Math.abs(g-N)<.01&&Math.abs(b-x)<.01){if(Math.abs(S+v)<.1&&Math.abs(g+N)<.1&&Math.abs(b+x)<.1&&Math.abs(p+M+y-3)<.1)return this.set(1,0,0,0),this;i=Math.PI;const P=(p+1)/2,U=(M+1)/2,z=(y+1)/2,I=(S+v)/4,E=(g+N)/4,D=(b+x)/4;return P>U&&P>z?P<.01?(r=0,l=.707106781,c=.707106781):(r=Math.sqrt(P),l=I/r,c=E/r):U>z?U<.01?(r=.707106781,l=0,c=.707106781):(l=Math.sqrt(U),r=I/l,c=D/l):z<.01?(r=.707106781,l=.707106781,c=0):(c=Math.sqrt(z),r=E/c,l=D/c),this.set(r,l,c,i),this}let w=Math.sqrt((x-b)*(x-b)+(g-N)*(g-N)+(v-S)*(v-S));return Math.abs(w)<.001&&(w=1),this.x=(x-b)/w,this.y=(g-N)/w,this.z=(v-S)/w,this.w=Math.acos((p+M+y-1)/2),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this.w=i[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,i){return this.x=De(this.x,e.x,i.x),this.y=De(this.y,e.y,i.y),this.z=De(this.z,e.z,i.z),this.w=De(this.w,e.w,i.w),this}clampScalar(e,i){return this.x=De(this.x,e,i),this.y=De(this.y,e,i),this.z=De(this.z,e,i),this.w=De(this.w,e,i),this}clampLength(e,i){const r=this.length();return this.divideScalar(r||1).multiplyScalar(De(r,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this.w+=(e.w-this.w)*i,this}lerpVectors(e,i,r){return this.x=e.x+(i.x-e.x)*r,this.y=e.y+(i.y-e.y)*r,this.z=e.z+(i.z-e.z)*r,this.w=e.w+(i.w-e.w)*r,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this.w=e[i+3],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e[i+3]=this.w,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this.w=e.getW(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};wm.prototype.isVector4=!0;let hn=wm;class v1 extends as{constructor(e=1,i=1,r={}){super(),r=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ii,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},r),this.isRenderTarget=!0,this.width=e,this.height=i,this.depth=r.depth,this.scissor=new hn(0,0,e,i),this.scissorTest=!1,this.viewport=new hn(0,0,e,i),this.textures=[];const l=r.count;for(let c=0;c<l;c++)this.textures[c]=new Kn({width:e,height:i,depth:r.depth}),this.textures[c].isRenderTargetTexture=!0,this.textures[c].renderTarget=this;this._setTextureOptions(r),this.depthBuffer=r.depthBuffer,this.stencilBuffer=r.stencilBuffer,this.resolveColorBuffer=r.resolveColorBuffer,this.resolveDepthBuffer=r.resolveDepthBuffer,this.resolveStencilBuffer=r.resolveStencilBuffer,this.storeMultisampledColorBuffer=r.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=r.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=r.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=r.depthTexture,this.samples=r.samples,this.multiview=r.multiview,this.useArrayDepthTexture=r.useArrayDepthTexture}_setTextureOptions(e={}){const i={minFilter:ii,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(i.mapping=e.mapping),e.wrapS!==void 0&&(i.wrapS=e.wrapS),e.wrapT!==void 0&&(i.wrapT=e.wrapT),e.wrapR!==void 0&&(i.wrapR=e.wrapR),e.magFilter!==void 0&&(i.magFilter=e.magFilter),e.minFilter!==void 0&&(i.minFilter=e.minFilter),e.format!==void 0&&(i.format=e.format),e.type!==void 0&&(i.type=e.type),e.anisotropy!==void 0&&(i.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(i.colorSpace=e.colorSpace),e.flipY!==void 0&&(i.flipY=e.flipY),e.generateMipmaps!==void 0&&(i.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(i.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(i.internalFormat=e.internalFormat);for(let r=0;r<this.textures.length;r++)this.textures[r].setValues(i)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,i,r=1){if(this.width!==e||this.height!==i||this.depth!==r){this.width=e,this.height=i,this.depth=r;for(let l=0,c=this.textures.length;l<c;l++)this.textures[l].image.width=e,this.textures[l].image.height=i,this.textures[l].image.depth=r,this.textures[l].isData3DTexture!==!0&&(this.textures[l].isArrayTexture=this.textures[l].image.depth>1);this.dispose()}this.viewport.set(0,0,e,i),this.scissor.set(0,0,e,i)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let i=0,r=e.textures.length;i<r;i++){this.textures[i]=e.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;const l=Object.assign({},e.textures[i].image);this.textures[i].source=new Em(l)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const i=e.depthTexture.clone();i.renderTarget=null,this.depthTexture=i}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class la extends v1{constructor(e=1,i=1,r={}){super(e,i,r),this.isWebGLRenderTarget=!0}}class $S extends Kn{constructor(e=null,i=1,r=1,l=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:i,height:r,depth:l},this.magFilter=Hn,this.minFilter=Hn,this.wrapR=Ua,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class x1 extends Kn{constructor(e=null,i=1,r=1,l=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:i,height:r,depth:l},this.magFilter=Hn,this.minFilter=Hn,this.wrapR=Ua,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Yc=class Yc{constructor(e,i,r,l,c,h,d,m,p,S,g,v,M,b,N,x){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,i,r,l,c,h,d,m,p,S,g,v,M,b,N,x)}set(e,i,r,l,c,h,d,m,p,S,g,v,M,b,N,x){const y=this.elements;return y[0]=e,y[4]=i,y[8]=r,y[12]=l,y[1]=c,y[5]=h,y[9]=d,y[13]=m,y[2]=p,y[6]=S,y[10]=g,y[14]=v,y[3]=M,y[7]=b,y[11]=N,y[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Yc().fromArray(this.elements)}copy(e){const i=this.elements,r=e.elements;return i[0]=r[0],i[1]=r[1],i[2]=r[2],i[3]=r[3],i[4]=r[4],i[5]=r[5],i[6]=r[6],i[7]=r[7],i[8]=r[8],i[9]=r[9],i[10]=r[10],i[11]=r[11],i[12]=r[12],i[13]=r[13],i[14]=r[14],i[15]=r[15],this}copyPosition(e){const i=this.elements,r=e.elements;return i[12]=r[12],i[13]=r[13],i[14]=r[14],this}setFromMatrix3(e){const i=e.elements;return this.set(i[0],i[3],i[6],0,i[1],i[4],i[7],0,i[2],i[5],i[8],0,0,0,0,1),this}extractBasis(e,i,r){return this.determinantAffine()===0?(e.set(1,0,0),i.set(0,1,0),r.set(0,0,1),this):(e.setFromMatrixColumn(this,0),i.setFromMatrixColumn(this,1),r.setFromMatrixColumn(this,2),this)}makeBasis(e,i,r){return this.set(e.x,i.x,r.x,0,e.y,i.y,r.y,0,e.z,i.z,r.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const i=this.elements,r=e.elements,l=1/Qs.setFromMatrixColumn(e,0).length(),c=1/Qs.setFromMatrixColumn(e,1).length(),h=1/Qs.setFromMatrixColumn(e,2).length();return i[0]=r[0]*l,i[1]=r[1]*l,i[2]=r[2]*l,i[3]=0,i[4]=r[4]*c,i[5]=r[5]*c,i[6]=r[6]*c,i[7]=0,i[8]=r[8]*h,i[9]=r[9]*h,i[10]=r[10]*h,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromEuler(e){const i=this.elements,r=e.x,l=e.y,c=e.z,h=Math.cos(r),d=Math.sin(r),m=Math.cos(l),p=Math.sin(l),S=Math.cos(c),g=Math.sin(c);if(e.order==="XYZ"){const v=h*S,M=h*g,b=d*S,N=d*g;i[0]=m*S,i[4]=-m*g,i[8]=p,i[1]=M+b*p,i[5]=v-N*p,i[9]=-d*m,i[2]=N-v*p,i[6]=b+M*p,i[10]=h*m}else if(e.order==="YXZ"){const v=m*S,M=m*g,b=p*S,N=p*g;i[0]=v+N*d,i[4]=b*d-M,i[8]=h*p,i[1]=h*g,i[5]=h*S,i[9]=-d,i[2]=M*d-b,i[6]=N+v*d,i[10]=h*m}else if(e.order==="ZXY"){const v=m*S,M=m*g,b=p*S,N=p*g;i[0]=v-N*d,i[4]=-h*g,i[8]=b+M*d,i[1]=M+b*d,i[5]=h*S,i[9]=N-v*d,i[2]=-h*p,i[6]=d,i[10]=h*m}else if(e.order==="ZYX"){const v=h*S,M=h*g,b=d*S,N=d*g;i[0]=m*S,i[4]=b*p-M,i[8]=v*p+N,i[1]=m*g,i[5]=N*p+v,i[9]=M*p-b,i[2]=-p,i[6]=d*m,i[10]=h*m}else if(e.order==="YZX"){const v=h*m,M=h*p,b=d*m,N=d*p;i[0]=m*S,i[4]=N-v*g,i[8]=b*g+M,i[1]=g,i[5]=h*S,i[9]=-d*S,i[2]=-p*S,i[6]=M*g+b,i[10]=v-N*g}else if(e.order==="XZY"){const v=h*m,M=h*p,b=d*m,N=d*p;i[0]=m*S,i[4]=-g,i[8]=p*S,i[1]=v*g+N,i[5]=h*S,i[9]=M*g-b,i[2]=b*g-M,i[6]=d*S,i[10]=N*g+v}return i[3]=0,i[7]=0,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromQuaternion(e){return this.compose(S1,e,y1)}lookAt(e,i,r){const l=this.elements;return pi.subVectors(e,i),pi.lengthSq()===0&&(pi.z=1),pi.normalize(),dr.crossVectors(r,pi),dr.lengthSq()===0&&(Math.abs(r.z)===1?pi.x+=1e-4:pi.z+=1e-4,pi.normalize(),dr.crossVectors(r,pi)),dr.normalize(),rc.crossVectors(pi,dr),l[0]=dr.x,l[4]=rc.x,l[8]=pi.x,l[1]=dr.y,l[5]=rc.y,l[9]=pi.y,l[2]=dr.z,l[6]=rc.z,l[10]=pi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const r=e.elements,l=i.elements,c=this.elements,h=r[0],d=r[4],m=r[8],p=r[12],S=r[1],g=r[5],v=r[9],M=r[13],b=r[2],N=r[6],x=r[10],y=r[14],w=r[3],P=r[7],U=r[11],z=r[15],I=l[0],E=l[4],D=l[8],J=l[12],F=l[1],X=l[5],$=l[9],lt=l[13],G=l[2],et=l[6],Y=l[10],q=l[14],ct=l[3],at=l[7],ht=l[11],yt=l[15];return c[0]=h*I+d*F+m*G+p*ct,c[4]=h*E+d*X+m*et+p*at,c[8]=h*D+d*$+m*Y+p*ht,c[12]=h*J+d*lt+m*q+p*yt,c[1]=S*I+g*F+v*G+M*ct,c[5]=S*E+g*X+v*et+M*at,c[9]=S*D+g*$+v*Y+M*ht,c[13]=S*J+g*lt+v*q+M*yt,c[2]=b*I+N*F+x*G+y*ct,c[6]=b*E+N*X+x*et+y*at,c[10]=b*D+N*$+x*Y+y*ht,c[14]=b*J+N*lt+x*q+y*yt,c[3]=w*I+P*F+U*G+z*ct,c[7]=w*E+P*X+U*et+z*at,c[11]=w*D+P*$+U*Y+z*ht,c[15]=w*J+P*lt+U*q+z*yt,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[4]*=e,i[8]*=e,i[12]*=e,i[1]*=e,i[5]*=e,i[9]*=e,i[13]*=e,i[2]*=e,i[6]*=e,i[10]*=e,i[14]*=e,i[3]*=e,i[7]*=e,i[11]*=e,i[15]*=e,this}determinant(){const e=this.elements,i=e[0],r=e[4],l=e[8],c=e[12],h=e[1],d=e[5],m=e[9],p=e[13],S=e[2],g=e[6],v=e[10],M=e[14],b=e[3],N=e[7],x=e[11],y=e[15],w=m*M-p*v,P=d*M-p*g,U=d*v-m*g,z=h*M-p*S,I=h*v-m*S,E=h*g-d*S;return i*(N*w-x*P+y*U)-r*(b*w-x*z+y*I)+l*(b*P-N*z+y*E)-c*(b*U-N*I+x*E)}determinantAffine(){const e=this.elements,i=e[0],r=e[4],l=e[8],c=e[1],h=e[5],d=e[9],m=e[2],p=e[6],S=e[10];return i*(h*S-d*p)-r*(c*S-d*m)+l*(c*p-h*m)}transpose(){const e=this.elements;let i;return i=e[1],e[1]=e[4],e[4]=i,i=e[2],e[2]=e[8],e[8]=i,i=e[6],e[6]=e[9],e[9]=i,i=e[3],e[3]=e[12],e[12]=i,i=e[7],e[7]=e[13],e[13]=i,i=e[11],e[11]=e[14],e[14]=i,this}setPosition(e,i,r){const l=this.elements;return e.isVector3?(l[12]=e.x,l[13]=e.y,l[14]=e.z):(l[12]=e,l[13]=i,l[14]=r),this}invert(){const e=this.elements,i=e[0],r=e[1],l=e[2],c=e[3],h=e[4],d=e[5],m=e[6],p=e[7],S=e[8],g=e[9],v=e[10],M=e[11],b=e[12],N=e[13],x=e[14],y=e[15],w=i*d-r*h,P=i*m-l*h,U=i*p-c*h,z=r*m-l*d,I=r*p-c*d,E=l*p-c*m,D=S*N-g*b,J=S*x-v*b,F=S*y-M*b,X=g*x-v*N,$=g*y-M*N,lt=v*y-M*x,G=w*lt-P*$+U*X+z*F-I*J+E*D;if(G===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const et=1/G;return e[0]=(d*lt-m*$+p*X)*et,e[1]=(l*$-r*lt-c*X)*et,e[2]=(N*E-x*I+y*z)*et,e[3]=(v*I-g*E-M*z)*et,e[4]=(m*F-h*lt-p*J)*et,e[5]=(i*lt-l*F+c*J)*et,e[6]=(x*U-b*E-y*P)*et,e[7]=(S*E-v*U+M*P)*et,e[8]=(h*$-d*F+p*D)*et,e[9]=(r*F-i*$-c*D)*et,e[10]=(b*I-N*U+y*w)*et,e[11]=(g*U-S*I-M*w)*et,e[12]=(d*J-h*X-m*D)*et,e[13]=(i*X-r*J+l*D)*et,e[14]=(N*P-b*z-x*w)*et,e[15]=(S*z-g*P+v*w)*et,this}scale(e){const i=this.elements,r=e.x,l=e.y,c=e.z;return i[0]*=r,i[4]*=l,i[8]*=c,i[1]*=r,i[5]*=l,i[9]*=c,i[2]*=r,i[6]*=l,i[10]*=c,i[3]*=r,i[7]*=l,i[11]*=c,this}getMaxScaleOnAxis(){const e=this.elements,i=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],r=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],l=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(i,r,l))}makeTranslation(e,i,r){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,i,0,0,1,r,0,0,0,1),this}makeRotationX(e){const i=Math.cos(e),r=Math.sin(e);return this.set(1,0,0,0,0,i,-r,0,0,r,i,0,0,0,0,1),this}makeRotationY(e){const i=Math.cos(e),r=Math.sin(e);return this.set(i,0,r,0,0,1,0,0,-r,0,i,0,0,0,0,1),this}makeRotationZ(e){const i=Math.cos(e),r=Math.sin(e);return this.set(i,-r,0,0,r,i,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,i){const r=Math.cos(i),l=Math.sin(i),c=1-r,h=e.x,d=e.y,m=e.z,p=c*h,S=c*d;return this.set(p*h+r,p*d-l*m,p*m+l*d,0,p*d+l*m,S*d+r,S*m-l*h,0,p*m-l*d,S*m+l*h,c*m*m+r,0,0,0,0,1),this}makeScale(e,i,r){return this.set(e,0,0,0,0,i,0,0,0,0,r,0,0,0,0,1),this}makeShear(e,i,r,l,c,h){return this.set(1,r,c,0,e,1,h,0,i,l,1,0,0,0,0,1),this}compose(e,i,r){const l=this.elements,c=i._x,h=i._y,d=i._z,m=i._w,p=c+c,S=h+h,g=d+d,v=c*p,M=c*S,b=c*g,N=h*S,x=h*g,y=d*g,w=m*p,P=m*S,U=m*g,z=r.x,I=r.y,E=r.z;return l[0]=(1-(N+y))*z,l[1]=(M+U)*z,l[2]=(b-P)*z,l[3]=0,l[4]=(M-U)*I,l[5]=(1-(v+y))*I,l[6]=(x+w)*I,l[7]=0,l[8]=(b+P)*E,l[9]=(x-w)*E,l[10]=(1-(v+N))*E,l[11]=0,l[12]=e.x,l[13]=e.y,l[14]=e.z,l[15]=1,this}decompose(e,i,r){const l=this.elements;e.x=l[12],e.y=l[13],e.z=l[14];const c=this.determinantAffine();if(c===0)return r.set(1,1,1),i.identity(),this;let h=Qs.set(l[0],l[1],l[2]).length();const d=Qs.set(l[4],l[5],l[6]).length(),m=Qs.set(l[8],l[9],l[10]).length();c<0&&(h=-h),Hi.copy(this);const p=1/h,S=1/d,g=1/m;return Hi.elements[0]*=p,Hi.elements[1]*=p,Hi.elements[2]*=p,Hi.elements[4]*=S,Hi.elements[5]*=S,Hi.elements[6]*=S,Hi.elements[8]*=g,Hi.elements[9]*=g,Hi.elements[10]*=g,i.setFromRotationMatrix(Hi),r.x=h,r.y=d,r.z=m,this}makePerspective(e,i,r,l,c,h,d=Xi,m=!1){const p=this.elements,S=2*c/(i-e),g=2*c/(r-l),v=(i+e)/(i-e),M=(r+l)/(r-l);let b,N;if(m)b=c/(h-c),N=h*c/(h-c);else if(d===Xi)b=-(h+c)/(h-c),N=-2*h*c/(h-c);else if(d===kc)b=-h/(h-c),N=-h*c/(h-c);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+d);return p[0]=S,p[4]=0,p[8]=v,p[12]=0,p[1]=0,p[5]=g,p[9]=M,p[13]=0,p[2]=0,p[6]=0,p[10]=b,p[14]=N,p[3]=0,p[7]=0,p[11]=-1,p[15]=0,this}makeOrthographic(e,i,r,l,c,h,d=Xi,m=!1){const p=this.elements,S=2/(i-e),g=2/(r-l),v=-(i+e)/(i-e),M=-(r+l)/(r-l);let b,N;if(m)b=1/(h-c),N=h/(h-c);else if(d===Xi)b=-2/(h-c),N=-(h+c)/(h-c);else if(d===kc)b=-1/(h-c),N=-c/(h-c);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+d);return p[0]=S,p[4]=0,p[8]=0,p[12]=v,p[1]=0,p[5]=g,p[9]=0,p[13]=M,p[2]=0,p[6]=0,p[10]=b,p[14]=N,p[3]=0,p[7]=0,p[11]=0,p[15]=1,this}equals(e){const i=this.elements,r=e.elements;for(let l=0;l<16;l++)if(i[l]!==r[l])return!1;return!0}fromArray(e,i=0){for(let r=0;r<16;r++)this.elements[r]=e[r+i];return this}toArray(e=[],i=0){const r=this.elements;return e[i]=r[0],e[i+1]=r[1],e[i+2]=r[2],e[i+3]=r[3],e[i+4]=r[4],e[i+5]=r[5],e[i+6]=r[6],e[i+7]=r[7],e[i+8]=r[8],e[i+9]=r[9],e[i+10]=r[10],e[i+11]=r[11],e[i+12]=r[12],e[i+13]=r[13],e[i+14]=r[14],e[i+15]=r[15],e}};Yc.prototype.isMatrix4=!0;let vn=Yc;const Qs=new ft,Hi=new vn,S1=new ft(0,0,0),y1=new ft(1,1,1),dr=new ft,rc=new ft,pi=new ft,cx=new vn,fx=new So;class is{constructor(e=0,i=0,r=0,l=is.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=i,this._z=r,this._order=l}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,i,r,l=this._order){return this._x=e,this._y=i,this._z=r,this._order=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,i=this._order,r=!0){const l=e.elements,c=l[0],h=l[4],d=l[8],m=l[1],p=l[5],S=l[9],g=l[2],v=l[6],M=l[10];switch(i){case"XYZ":this._y=Math.asin(De(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(-S,M),this._z=Math.atan2(-h,c)):(this._x=Math.atan2(v,p),this._z=0);break;case"YXZ":this._x=Math.asin(-De(S,-1,1)),Math.abs(S)<.9999999?(this._y=Math.atan2(d,M),this._z=Math.atan2(m,p)):(this._y=Math.atan2(-g,c),this._z=0);break;case"ZXY":this._x=Math.asin(De(v,-1,1)),Math.abs(v)<.9999999?(this._y=Math.atan2(-g,M),this._z=Math.atan2(-h,p)):(this._y=0,this._z=Math.atan2(m,c));break;case"ZYX":this._y=Math.asin(-De(g,-1,1)),Math.abs(g)<.9999999?(this._x=Math.atan2(v,M),this._z=Math.atan2(m,c)):(this._x=0,this._z=Math.atan2(-h,p));break;case"YZX":this._z=Math.asin(De(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(-S,p),this._y=Math.atan2(-g,c)):(this._x=0,this._y=Math.atan2(d,M));break;case"XZY":this._z=Math.asin(-De(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(v,p),this._y=Math.atan2(d,c)):(this._x=Math.atan2(-S,M),this._y=0);break;default:fe("Euler: .setFromRotationMatrix() encountered an unknown order: "+i)}return this._order=i,r===!0&&this._onChangeCallback(),this}setFromQuaternion(e,i,r){return cx.makeRotationFromQuaternion(e),this.setFromRotationMatrix(cx,i,r)}setFromVector3(e,i=this._order){return this.set(e.x,e.y,e.z,i)}reorder(e){return fx.setFromEuler(this),this.setFromQuaternion(fx,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}is.DEFAULT_ORDER="XYZ";class ty{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let M1=0;const hx=new ft,Js=new So,Ra=new vn,sc=new ft,vl=new ft,E1=new ft,T1=new So,dx=new ft(1,0,0),px=new ft(0,1,0),mx=new ft(0,0,1),gx={type:"added"},b1={type:"removed"},$s={type:"childadded",child:null},Wd={type:"childremoved",child:null};class gi extends as{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:M1++}),this.uuid=Ll(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=gi.DEFAULT_UP.clone();const e=new ft,i=new is,r=new So,l=new ft(1,1,1);function c(){r.setFromEuler(i,!1)}function h(){i.setFromQuaternion(r,void 0,!1)}i._onChange(c),r._onChange(h),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:i},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:l},modelViewMatrix:{value:new vn},normalMatrix:{value:new he}}),this.matrix=new vn,this.matrixWorld=new vn,this.matrixAutoUpdate=gi.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=gi.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ty,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,i){this.quaternion.setFromAxisAngle(e,i)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,i){return Js.setFromAxisAngle(e,i),this.quaternion.multiply(Js),this}rotateOnWorldAxis(e,i){return Js.setFromAxisAngle(e,i),this.quaternion.premultiply(Js),this}rotateX(e){return this.rotateOnAxis(dx,e)}rotateY(e){return this.rotateOnAxis(px,e)}rotateZ(e){return this.rotateOnAxis(mx,e)}translateOnAxis(e,i){return hx.copy(e).applyQuaternion(this.quaternion),this.position.add(hx.multiplyScalar(i)),this}translateX(e){return this.translateOnAxis(dx,e)}translateY(e){return this.translateOnAxis(px,e)}translateZ(e){return this.translateOnAxis(mx,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ra.copy(this.matrixWorld).invert())}lookAt(e,i,r){e.isVector3?sc.copy(e):sc.set(e,i,r);const l=this.parent;this.updateWorldMatrix(!0,!1),vl.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ra.lookAt(vl,sc,this.up):Ra.lookAt(sc,vl,this.up),this.quaternion.setFromRotationMatrix(Ra),l&&(Ra.extractRotation(l.matrixWorld),Js.setFromRotationMatrix(Ra),this.quaternion.premultiply(Js.invert()))}add(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.add(arguments[i]);return this}return e===this?(Fe("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(gx),$s.child=e,this.dispatchEvent($s),$s.child=null):Fe("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let r=0;r<arguments.length;r++)this.remove(arguments[r]);return this}const i=this.children.indexOf(e);return i!==-1&&(e.parent=null,this.children.splice(i,1),e.dispatchEvent(b1),Wd.child=e,this.dispatchEvent(Wd),Wd.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ra.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ra.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ra),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(gx),$s.child=e,this.dispatchEvent($s),$s.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,i){if(this[e]===i)return this;for(let r=0,l=this.children.length;r<l;r++){const h=this.children[r].getObjectByProperty(e,i);if(h!==void 0)return h}}getObjectsByProperty(e,i,r=[]){this[e]===i&&r.push(this);const l=this.children;for(let c=0,h=l.length;c<h;c++)l[c].getObjectsByProperty(e,i,r);return r}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vl,e,E1),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vl,T1,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const i=this.matrixWorld.elements;return e.set(i[8],i[9],i[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const i=this.children;for(let r=0,l=i.length;r<l;r++)i[r].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const i=this.children;for(let r=0,l=i.length;r<l;r++)i[r].traverseVisible(e)}traverseAncestors(e){const i=this.parent;i!==null&&(e(i),i.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const i=e.x,r=e.y,l=e.z,c=this.matrix.elements;c[12]+=i-c[0]*i-c[4]*r-c[8]*l,c[13]+=r-c[1]*i-c[5]*r-c[9]*l,c[14]+=l-c[2]*i-c[6]*r-c[10]*l}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const i=this.children;for(let r=0,l=i.length;r<l;r++)i[r].updateMatrixWorld(e)}updateWorldMatrix(e,i,r=!1){const l=this.parent;if(e===!0&&l!==null&&l.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||r)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,r=!0),i===!0){const c=this.children;for(let h=0,d=c.length;h<d;h++)c[h].updateWorldMatrix(!1,!0,r)}}toJSON(e){const i=e===void 0||typeof e=="string",r={};i&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},r.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const l={};l.uuid=this.uuid,l.type=this.type,l.name=this.name,l.castShadow=this.castShadow,l.receiveShadow=this.receiveShadow,l.visible=this.visible,l.frustumCulled=this.frustumCulled,l.renderOrder=this.renderOrder,l.static=this.static,l.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(l.userData=this.userData),l.layers=this.layers.mask,l.matrix=this.matrix.toArray(),l.up=this.up.toArray(),this.pivot!==null&&(l.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(l.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(l.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(l.type="InstancedMesh",l.count=this.count,l.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(l.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(l.type="BatchedMesh",l.perObjectFrustumCulled=this.perObjectFrustumCulled,l.sortObjects=this.sortObjects,l.drawRanges=this._drawRanges,l.reservedRanges=this._reservedRanges,l.geometryInfo=this._geometryInfo.map(d=>({...d,boundingBox:d.boundingBox?d.boundingBox.toJSON():void 0,boundingSphere:d.boundingSphere?d.boundingSphere.toJSON():void 0})),l.instanceInfo=this._instanceInfo.map(d=>({...d})),l.availableInstanceIds=this._availableInstanceIds.slice(),l.availableGeometryIds=this._availableGeometryIds.slice(),l.nextIndexStart=this._nextIndexStart,l.nextVertexStart=this._nextVertexStart,l.geometryCount=this._geometryCount,l.maxInstanceCount=this._maxInstanceCount,l.maxVertexCount=this._maxVertexCount,l.maxIndexCount=this._maxIndexCount,l.geometryInitialized=this._geometryInitialized,l.matricesTexture=this._matricesTexture.toJSON(e),l.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(l.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(l.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(l.boundingBox=this.boundingBox.toJSON()));function c(d,m){return d[m.uuid]===void 0&&(d[m.uuid]=m.toJSON(e)),m.uuid}if(this.isScene)this.background&&(this.background.isColor?l.background=this.background.toJSON():this.background.isTexture&&(l.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(l.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){l.geometry=c(e.geometries,this.geometry);const d=this.geometry.parameters;if(d!==void 0&&d.shapes!==void 0){const m=d.shapes;if(Array.isArray(m))for(let p=0,S=m.length;p<S;p++){const g=m[p];c(e.shapes,g)}else c(e.shapes,m)}}if(this.isSkinnedMesh&&(l.bindMode=this.bindMode,l.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(c(e.skeletons,this.skeleton),l.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const d=[];for(let m=0,p=this.material.length;m<p;m++)d.push(c(e.materials,this.material[m]));l.material=d}else l.material=c(e.materials,this.material);if(this.children.length>0){l.children=[];for(let d=0;d<this.children.length;d++)l.children.push(this.children[d].toJSON(e).object)}if(this.animations.length>0){l.animations=[];for(let d=0;d<this.animations.length;d++){const m=this.animations[d];l.animations.push(c(e.animations,m))}}if(i){const d=h(e.geometries),m=h(e.materials),p=h(e.textures),S=h(e.images),g=h(e.shapes),v=h(e.skeletons),M=h(e.animations),b=h(e.nodes);d.length>0&&(r.geometries=d),m.length>0&&(r.materials=m),p.length>0&&(r.textures=p),S.length>0&&(r.images=S),g.length>0&&(r.shapes=g),v.length>0&&(r.skeletons=v),M.length>0&&(r.animations=M),b.length>0&&(r.nodes=b)}return r.object=l,r;function h(d){const m=[];for(const p in d){const S=d[p];delete S.metadata,m.push(S)}return m}}clone(e){return new this.constructor().copy(this,e)}copy(e,i=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),i===!0)for(let r=0;r<e.children.length;r++){const l=e.children[r];this.add(l.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}gi.DEFAULT_UP=new ft(0,1,0);gi.DEFAULT_MATRIX_AUTO_UPDATE=!0;gi.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class oc extends gi{constructor(){super(),this.isGroup=!0,this.type="Group"}}const A1={type:"move"};class Yd{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new oc,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new oc,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new ft,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new ft),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new oc,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new ft,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new ft,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const i=this._hand;if(i)for(const r of e.hand.values())this._getHandJoint(i,r)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,i,r){let l=null,c=null,h=null;const d=this._targetRay,m=this._grip,p=this._hand;if(e&&i.session.visibilityState!=="visible-blurred"){if(p&&e.hand){h=!0;for(const N of e.hand.values()){const x=i.getJointPose(N,r),y=this._getHandJoint(p,N);x!==null&&(y.matrix.fromArray(x.transform.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale),y.matrixWorldNeedsUpdate=!0,y.jointRadius=x.radius),y.visible=x!==null}const S=p.joints["index-finger-tip"],g=p.joints["thumb-tip"],v=S.position.distanceTo(g.position),M=.02,b=.005;p.inputState.pinching&&v>M+b?(p.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!p.inputState.pinching&&v<=M-b&&(p.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else m!==null&&e.gripSpace&&(c=i.getPose(e.gripSpace,r),c!==null&&(m.matrix.fromArray(c.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,c.linearVelocity?(m.hasLinearVelocity=!0,m.linearVelocity.copy(c.linearVelocity)):m.hasLinearVelocity=!1,c.angularVelocity?(m.hasAngularVelocity=!0,m.angularVelocity.copy(c.angularVelocity)):m.hasAngularVelocity=!1,m.eventsEnabled&&m.dispatchEvent({type:"gripUpdated",data:e,target:this})));d!==null&&(l=i.getPose(e.targetRaySpace,r),l===null&&c!==null&&(l=c),l!==null&&(d.matrix.fromArray(l.transform.matrix),d.matrix.decompose(d.position,d.quaternion,d.scale),d.matrixWorldNeedsUpdate=!0,l.linearVelocity?(d.hasLinearVelocity=!0,d.linearVelocity.copy(l.linearVelocity)):d.hasLinearVelocity=!1,l.angularVelocity?(d.hasAngularVelocity=!0,d.angularVelocity.copy(l.angularVelocity)):d.hasAngularVelocity=!1,this.dispatchEvent(A1)))}return d!==null&&(d.visible=l!==null),m!==null&&(m.visible=c!==null),p!==null&&(p.visible=h!==null),this}_getHandJoint(e,i){if(e.joints[i.jointName]===void 0){const r=new oc;r.matrixAutoUpdate=!1,r.visible=!1,e.joints[i.jointName]=r,e.add(r)}return e.joints[i.jointName]}}const ey={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},pr={h:0,s:0,l:0},lc={h:0,s:0,l:0};function jd(s,e,i){return i<0&&(i+=1),i>1&&(i-=1),i<1/6?s+(e-s)*6*i:i<1/2?e:i<2/3?s+(e-s)*6*(2/3-i):s}class Ve{constructor(e,i,r){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,i,r)}set(e,i,r){if(i===void 0&&r===void 0){const l=e;l&&l.isColor?this.copy(l):typeof l=="number"?this.setHex(l):typeof l=="string"&&this.setStyle(l)}else this.setRGB(e,i,r);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,i=Ni){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,we.colorSpaceToWorking(this,i),this}setRGB(e,i,r,l=we.workingColorSpace){return this.r=e,this.g=i,this.b=r,we.colorSpaceToWorking(this,l),this}setHSL(e,i,r,l=we.workingColorSpace){if(e=c1(e,1),i=De(i,0,1),r=De(r,0,1),i===0)this.r=this.g=this.b=r;else{const c=r<=.5?r*(1+i):r+i-r*i,h=2*r-c;this.r=jd(h,c,e+1/3),this.g=jd(h,c,e),this.b=jd(h,c,e-1/3)}return we.colorSpaceToWorking(this,l),this}setStyle(e,i=Ni){function r(c){c!==void 0&&parseFloat(c)<1&&fe("Color: Alpha component of "+e+" will be ignored.")}let l;if(l=/^(\w+)\(([^\)]*)\)/.exec(e)){let c;const h=l[1],d=l[2];switch(h){case"rgb":case"rgba":if(c=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return r(c[4]),this.setRGB(Math.min(255,parseInt(c[1],10))/255,Math.min(255,parseInt(c[2],10))/255,Math.min(255,parseInt(c[3],10))/255,i);if(c=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return r(c[4]),this.setRGB(Math.min(100,parseFloat(c[1]))/100,Math.min(100,parseFloat(c[2]))/100,Math.min(100,parseFloat(c[3]))/100,i);break;case"hsl":case"hsla":if(c=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(d))return r(c[4]),this.setHSL(parseFloat(c[1])/360,parseFloat(c[2])/100,parseFloat(c[3])/100,i);break;default:fe("Color: Unknown color model "+e)}}else if(l=/^\#([A-Fa-f\d]+)$/.exec(e)){const c=l[1],h=c.length;if(h===3)return this.setRGB(parseInt(c.charAt(0),16)/15,parseInt(c.charAt(1),16)/15,parseInt(c.charAt(2),16)/15,i);if(h===6)return this.setHex(parseInt(c,16),i);fe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,i);return this}setColorName(e,i=Ni){const r=ey[e.toLowerCase()];return r!==void 0?this.setHex(r,i):fe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Pa(e.r),this.g=Pa(e.g),this.b=Pa(e.b),this}copyLinearToSRGB(e){return this.r=ho(e.r),this.g=ho(e.g),this.b=ho(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ni){return we.workingToColorSpace(kn.copy(this),e),Math.round(De(kn.r*255,0,255))*65536+Math.round(De(kn.g*255,0,255))*256+Math.round(De(kn.b*255,0,255))}getHexString(e=Ni){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,i=we.workingColorSpace){we.workingToColorSpace(kn.copy(this),i);const r=kn.r,l=kn.g,c=kn.b,h=Math.max(r,l,c),d=Math.min(r,l,c);let m,p;const S=(d+h)/2;if(d===h)m=0,p=0;else{const g=h-d;switch(p=S<=.5?g/(h+d):g/(2-h-d),h){case r:m=(l-c)/g+(l<c?6:0);break;case l:m=(c-r)/g+2;break;case c:m=(r-l)/g+4;break}m/=6}return e.h=m,e.s=p,e.l=S,e}getRGB(e,i=we.workingColorSpace){return we.workingToColorSpace(kn.copy(this),i),e.r=kn.r,e.g=kn.g,e.b=kn.b,e}getStyle(e=Ni){we.workingToColorSpace(kn.copy(this),e);const i=kn.r,r=kn.g,l=kn.b;return e!==Ni?`color(${e} ${i.toFixed(3)} ${r.toFixed(3)} ${l.toFixed(3)})`:`rgb(${Math.round(i*255)},${Math.round(r*255)},${Math.round(l*255)})`}offsetHSL(e,i,r){return this.getHSL(pr),this.setHSL(pr.h+e,pr.s+i,pr.l+r)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,i){return this.r=e.r+i.r,this.g=e.g+i.g,this.b=e.b+i.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,i){return this.r+=(e.r-this.r)*i,this.g+=(e.g-this.g)*i,this.b+=(e.b-this.b)*i,this}lerpColors(e,i,r){return this.r=e.r+(i.r-e.r)*r,this.g=e.g+(i.g-e.g)*r,this.b=e.b+(i.b-e.b)*r,this}lerpHSL(e,i){this.getHSL(pr),e.getHSL(lc);const r=Gd(pr.h,lc.h,i),l=Gd(pr.s,lc.s,i),c=Gd(pr.l,lc.l,i);return this.setHSL(r,l,c),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const i=this.r,r=this.g,l=this.b,c=e.elements;return this.r=c[0]*i+c[3]*r+c[6]*l,this.g=c[1]*i+c[4]*r+c[7]*l,this.b=c[2]*i+c[5]*r+c[8]*l,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,i=0){return this.r=e[i],this.g=e[i+1],this.b=e[i+2],this}toArray(e=[],i=0){return e[i]=this.r,e[i+1]=this.g,e[i+2]=this.b,e}fromBufferAttribute(e,i){return this.r=e.getX(i),this.g=e.getY(i),this.b=e.getZ(i),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const kn=new Ve;Ve.NAMES=ey;class R1 extends gi{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new is,this.environmentIntensity=1,this.environmentRotation=new is,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,i){return super.copy(e,i),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const i=super.toJSON(e);return this.fog!==null&&(i.object.fog=this.fog.toJSON()),i.object.backgroundBlurriness=this.backgroundBlurriness,i.object.backgroundIntensity=this.backgroundIntensity,i.object.backgroundRotation=this.backgroundRotation.toArray(),i.object.environmentIntensity=this.environmentIntensity,i.object.environmentRotation=this.environmentRotation.toArray(),i}}const Gi=new ft,Ca=new ft,Kd=new ft,Na=new ft,to=new ft,eo=new ft,_x=new ft,Zd=new ft,Qd=new ft,Jd=new ft,$d=new hn,tp=new hn,ep=new hn;class ki{constructor(e=new ft,i=new ft,r=new ft){this.a=e,this.b=i,this.c=r}static getNormal(e,i,r,l){l.subVectors(r,i),Gi.subVectors(e,i),l.cross(Gi);const c=l.lengthSq();return c>0?l.multiplyScalar(1/Math.sqrt(c)):l.set(0,0,0)}static getBarycoord(e,i,r,l,c){Gi.subVectors(l,i),Ca.subVectors(r,i),Kd.subVectors(e,i);const h=Gi.dot(Gi),d=Gi.dot(Ca),m=Gi.dot(Kd),p=Ca.dot(Ca),S=Ca.dot(Kd),g=h*p-d*d;if(g===0)return c.set(0,0,0),null;const v=1/g,M=(p*m-d*S)*v,b=(h*S-d*m)*v;return c.set(1-M-b,b,M)}static containsPoint(e,i,r,l){return this.getBarycoord(e,i,r,l,Na)===null?!1:Na.x>=0&&Na.y>=0&&Na.x+Na.y<=1}static getInterpolation(e,i,r,l,c,h,d,m){return this.getBarycoord(e,i,r,l,Na)===null?(m.x=0,m.y=0,"z"in m&&(m.z=0),"w"in m&&(m.w=0),null):(m.setScalar(0),m.addScaledVector(c,Na.x),m.addScaledVector(h,Na.y),m.addScaledVector(d,Na.z),m)}static getInterpolatedAttribute(e,i,r,l,c,h){return $d.setScalar(0),tp.setScalar(0),ep.setScalar(0),$d.fromBufferAttribute(e,i),tp.fromBufferAttribute(e,r),ep.fromBufferAttribute(e,l),h.setScalar(0),h.addScaledVector($d,c.x),h.addScaledVector(tp,c.y),h.addScaledVector(ep,c.z),h}static isFrontFacing(e,i,r,l){return Gi.subVectors(r,i),Ca.subVectors(e,i),Gi.cross(Ca).dot(l)<0}set(e,i,r){return this.a.copy(e),this.b.copy(i),this.c.copy(r),this}setFromPointsAndIndices(e,i,r,l){return this.a.copy(e[i]),this.b.copy(e[r]),this.c.copy(e[l]),this}setFromAttributeAndIndices(e,i,r,l){return this.a.fromBufferAttribute(e,i),this.b.fromBufferAttribute(e,r),this.c.fromBufferAttribute(e,l),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Gi.subVectors(this.c,this.b),Ca.subVectors(this.a,this.b),Gi.cross(Ca).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return ki.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,i){return ki.getBarycoord(e,this.a,this.b,this.c,i)}getInterpolation(e,i,r,l,c){return ki.getInterpolation(e,this.a,this.b,this.c,i,r,l,c)}containsPoint(e){return ki.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return ki.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,i){const r=this.a,l=this.b,c=this.c;let h,d;to.subVectors(l,r),eo.subVectors(c,r),Zd.subVectors(e,r);const m=to.dot(Zd),p=eo.dot(Zd);if(m<=0&&p<=0)return i.copy(r);Qd.subVectors(e,l);const S=to.dot(Qd),g=eo.dot(Qd);if(S>=0&&g<=S)return i.copy(l);const v=m*g-S*p;if(v<=0&&m>=0&&S<=0&&m-S>0)return h=m/(m-S),i.copy(r).addScaledVector(to,h);Jd.subVectors(e,c);const M=to.dot(Jd),b=eo.dot(Jd);if(b>=0&&M<=b)return i.copy(c);const N=M*p-m*b;if(N<=0&&p>=0&&b<=0)return d=p/(p-b),i.copy(r).addScaledVector(eo,d);const x=S*b-M*g;if(x<=0&&g-S>=0&&M-b>=0)return _x.subVectors(c,l),d=(g-S)/(g-S+(M-b)),i.copy(l).addScaledVector(_x,d);const y=1/(x+N+v);return h=N*y,d=v*y,i.copy(r).addScaledVector(to,h).addScaledVector(eo,d)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Ul{constructor(e=new ft(1/0,1/0,1/0),i=new ft(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=i}set(e,i){return this.min.copy(e),this.max.copy(i),this}setFromArray(e){this.makeEmpty();for(let i=0,r=e.length;i<r;i+=3)this.expandByPoint(Vi.fromArray(e,i));return this}setFromBufferAttribute(e){this.makeEmpty();for(let i=0,r=e.count;i<r;i++)this.expandByPoint(Vi.fromBufferAttribute(e,i));return this}setFromPoints(e){this.makeEmpty();for(let i=0,r=e.length;i<r;i++)this.expandByPoint(e[i]);return this}setFromCenterAndSize(e,i){const r=Vi.copy(i).multiplyScalar(.5);return this.min.copy(e).sub(r),this.max.copy(e).add(r),this}setFromObject(e,i=!1){return this.makeEmpty(),this.expandByObject(e,i)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,i=!1){e.updateWorldMatrix(!1,!1);const r=e.geometry;if(r!==void 0){const c=r.getAttribute("position");if(i===!0&&c!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let h=0,d=c.count;h<d;h++)e.isMesh===!0?e.getVertexPosition(h,Vi):Vi.fromBufferAttribute(c,h),Vi.applyMatrix4(e.matrixWorld),this.expandByPoint(Vi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),uc.copy(e.boundingBox)):(r.boundingBox===null&&r.computeBoundingBox(),uc.copy(r.boundingBox)),uc.applyMatrix4(e.matrixWorld),this.union(uc)}const l=e.children;for(let c=0,h=l.length;c<h;c++)this.expandByObject(l[c],i);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,i){return i.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Vi),Vi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let i,r;return e.normal.x>0?(i=e.normal.x*this.min.x,r=e.normal.x*this.max.x):(i=e.normal.x*this.max.x,r=e.normal.x*this.min.x),e.normal.y>0?(i+=e.normal.y*this.min.y,r+=e.normal.y*this.max.y):(i+=e.normal.y*this.max.y,r+=e.normal.y*this.min.y),e.normal.z>0?(i+=e.normal.z*this.min.z,r+=e.normal.z*this.max.z):(i+=e.normal.z*this.max.z,r+=e.normal.z*this.min.z),i<=-e.constant&&r>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(xl),cc.subVectors(this.max,xl),no.subVectors(e.a,xl),io.subVectors(e.b,xl),ao.subVectors(e.c,xl),mr.subVectors(io,no),gr.subVectors(ao,io),Kr.subVectors(no,ao);let i=[0,-mr.z,mr.y,0,-gr.z,gr.y,0,-Kr.z,Kr.y,mr.z,0,-mr.x,gr.z,0,-gr.x,Kr.z,0,-Kr.x,-mr.y,mr.x,0,-gr.y,gr.x,0,-Kr.y,Kr.x,0];return!np(i,no,io,ao,cc)||(i=[1,0,0,0,1,0,0,0,1],!np(i,no,io,ao,cc))?!1:(fc.crossVectors(mr,gr),i=[fc.x,fc.y,fc.z],np(i,no,io,ao,cc))}clampPoint(e,i){return i.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Vi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Vi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(wa[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),wa[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),wa[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),wa[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),wa[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),wa[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),wa[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),wa[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(wa),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const wa=[new ft,new ft,new ft,new ft,new ft,new ft,new ft,new ft],Vi=new ft,uc=new Ul,no=new ft,io=new ft,ao=new ft,mr=new ft,gr=new ft,Kr=new ft,xl=new ft,cc=new ft,fc=new ft,Zr=new ft;function np(s,e,i,r,l){for(let c=0,h=s.length-3;c<=h;c+=3){Zr.fromArray(s,c);const d=l.x*Math.abs(Zr.x)+l.y*Math.abs(Zr.y)+l.z*Math.abs(Zr.z),m=e.dot(Zr),p=i.dot(Zr),S=r.dot(Zr);if(Math.max(-Math.max(m,p,S),Math.min(m,p,S))>d)return!1}return!0}const En=new ft,hc=new Pe;let C1=0;class ts extends as{constructor(e,i,r=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:C1++}),this.name="",this.array=e,this.itemSize=i,this.count=e!==void 0?e.length/i:0,this.normalized=r,this.usage=r1,this.updateRanges=[],this.gpuType=sa,this.version=0,this._normalizationScale=e!==void 0?Mm(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,i,r){e*=this.itemSize,r*=i.itemSize;for(let l=0,c=this.itemSize;l<c;l++)this.array[e+l]=i.array[r+l];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let i=0,r=this.count;i<r;i++)hc.fromBufferAttribute(this,i),hc.applyMatrix3(e),this.setXY(i,hc.x,hc.y);else if(this.itemSize===3)for(let i=0,r=this.count;i<r;i++)En.fromBufferAttribute(this,i),En.applyMatrix3(e),this.setXYZ(i,En.x,En.y,En.z);return this}applyMatrix4(e){for(let i=0,r=this.count;i<r;i++)En.fromBufferAttribute(this,i),En.applyMatrix4(e),this.setXYZ(i,En.x,En.y,En.z);return this}applyNormalMatrix(e){for(let i=0,r=this.count;i<r;i++)En.fromBufferAttribute(this,i),En.applyNormalMatrix(e),this.setXYZ(i,En.x,En.y,En.z);return this}transformDirection(e){for(let i=0,r=this.count;i<r;i++)En.fromBufferAttribute(this,i),En.transformDirection(e),this.setXYZ(i,En.x,En.y,En.z);return this}set(e,i=0){return this.array.set(e,i),this}getComponent(e,i){let r=this.array[e*this.itemSize+i];return this.normalized&&(r=this._denormalize(r)),r}setComponent(e,i,r){return this.normalized&&(r=this._normalize(r)),this.array[e*this.itemSize+i]=r,this}getX(e){let i=this.array[e*this.itemSize];return this.normalized&&(i=this._denormalize(i)),i}setX(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize]=i,this}getY(e){let i=this.array[e*this.itemSize+1];return this.normalized&&(i=this._denormalize(i)),i}setY(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+1]=i,this}getZ(e){let i=this.array[e*this.itemSize+2];return this.normalized&&(i=this._denormalize(i)),i}setZ(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+2]=i,this}getW(e){let i=this.array[e*this.itemSize+3];return this.normalized&&(i=this._denormalize(i)),i}setW(e,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+3]=i,this}setXY(e,i,r){return e*=this.itemSize,this.normalized&&(i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=i,this.array[e+1]=r,this}setXYZ(e,i,r,l){return e*=this.itemSize,this.normalized&&(i=this._normalize(i),r=this._normalize(r),l=this._normalize(l)),this.array[e+0]=i,this.array[e+1]=r,this.array[e+2]=l,this}setXYZW(e,i,r,l,c){return e*=this.itemSize,this.normalized&&(i=this._normalize(i),r=this._normalize(r),l=this._normalize(l),c=this._normalize(c)),this.array[e+0]=i,this.array[e+1]=r,this.array[e+2]=l,this.array[e+3]=c,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const i=this._normalizationScale;return i!==void 0?Math.max(e/i,-1):h1(e,this.array)}_normalize(e){const i=this._normalizationScale;return i!==void 0?Math.round(e*i):d1(e,this.array)}}class ny extends ts{constructor(e,i,r){super(new Uint16Array(e),i,r)}}class iy extends ts{constructor(e,i,r){super(new Uint32Array(e),i,r)}}class Ia extends ts{constructor(e,i,r){super(new Float32Array(e),i,r)}}const N1=new Ul,Sl=new ft,ip=new ft;class Tm{constructor(e=new ft,i=-1){this.isSphere=!0,this.center=e,this.radius=i}set(e,i){return this.center.copy(e),this.radius=i,this}setFromPoints(e,i){const r=this.center;i!==void 0?r.copy(i):N1.setFromPoints(e).getCenter(r);let l=0;for(let c=0,h=e.length;c<h;c++)l=Math.max(l,r.distanceToSquared(e[c]));return this.radius=Math.sqrt(l),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const i=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=i*i}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,i){const r=this.center.distanceToSquared(e);return i.copy(e),r>this.radius*this.radius&&(i.sub(this.center).normalize(),i.multiplyScalar(this.radius).add(this.center)),i}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Sl.subVectors(e,this.center);const i=Sl.lengthSq();if(i>this.radius*this.radius){const r=Math.sqrt(i),l=(r-this.radius)*.5;this.center.addScaledVector(Sl,l/r),this.radius+=l}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ip.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Sl.copy(e.center).add(ip)),this.expandByPoint(Sl.copy(e.center).sub(ip))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let w1=0;const Ci=new vn,ap=new gi,ro=new ft,mi=new Ul,yl=new Ul,Ln=new ft;class rs extends as{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:w1++}),this.uuid=Ll(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(s1(e)?iy:ny)(e,1):this.index=e,this}setIndirect(e,i=0){return this.indirect=e,this.indirectOffset=i,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,i){return this.attributes[e]=i,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,i,r=0){this.groups.push({start:e,count:i,materialIndex:r})}clearGroups(){this.groups=[]}setDrawRange(e,i){this.drawRange.start=e,this.drawRange.count=i}applyMatrix4(e){const i=this.attributes.position;i!==void 0&&(i.applyMatrix4(e),i.needsUpdate=!0);const r=this.attributes.normal;if(r!==void 0){const c=new he().getNormalMatrix(e);r.applyNormalMatrix(c),r.needsUpdate=!0}const l=this.attributes.tangent;return l!==void 0&&(l.transformDirection(e),l.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Ci.makeRotationFromQuaternion(e),this.applyMatrix4(Ci),this}rotateX(e){return Ci.makeRotationX(e),this.applyMatrix4(Ci),this}rotateY(e){return Ci.makeRotationY(e),this.applyMatrix4(Ci),this}rotateZ(e){return Ci.makeRotationZ(e),this.applyMatrix4(Ci),this}translate(e,i,r){return Ci.makeTranslation(e,i,r),this.applyMatrix4(Ci),this}scale(e,i,r){return Ci.makeScale(e,i,r),this.applyMatrix4(Ci),this}lookAt(e){return ap.lookAt(e),ap.updateMatrix(),this.applyMatrix4(ap.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ro).negate(),this.translate(ro.x,ro.y,ro.z),this}setFromPoints(e){const i=this.getAttribute("position");if(i===void 0){const r=[];for(let l=0,c=e.length;l<c;l++){const h=e[l];r.push(h.x,h.y,h.z||0)}this.setAttribute("position",new Ia(r,3))}else{const r=Math.min(e.length,i.count);for(let l=0;l<r;l++){const c=e[l];i.setXYZ(l,c.x,c.y,c.z||0)}e.length>i.count&&fe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),i.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ul);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Fe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new ft(-1/0,-1/0,-1/0),new ft(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),i)for(let r=0,l=i.length;r<l;r++){const c=i[r];mi.setFromBufferAttribute(c),this.morphTargetsRelative?(Ln.addVectors(this.boundingBox.min,mi.min),this.boundingBox.expandByPoint(Ln),Ln.addVectors(this.boundingBox.max,mi.max),this.boundingBox.expandByPoint(Ln)):(this.boundingBox.expandByPoint(mi.min),this.boundingBox.expandByPoint(mi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Fe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Tm);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Fe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new ft,1/0);return}if(e){const r=this.boundingSphere.center;if(mi.setFromBufferAttribute(e),i)for(let c=0,h=i.length;c<h;c++){const d=i[c];yl.setFromBufferAttribute(d),this.morphTargetsRelative?(Ln.addVectors(mi.min,yl.min),mi.expandByPoint(Ln),Ln.addVectors(mi.max,yl.max),mi.expandByPoint(Ln)):(mi.expandByPoint(yl.min),mi.expandByPoint(yl.max))}mi.getCenter(r);let l=0;for(let c=0,h=e.count;c<h;c++)Ln.fromBufferAttribute(e,c),l=Math.max(l,r.distanceToSquared(Ln));if(i)for(let c=0,h=i.length;c<h;c++){const d=i[c],m=this.morphTargetsRelative;for(let p=0,S=d.count;p<S;p++)Ln.fromBufferAttribute(d,p),m&&(ro.fromBufferAttribute(e,p),Ln.add(ro)),l=Math.max(l,r.distanceToSquared(Ln))}this.boundingSphere.radius=Math.sqrt(l),isNaN(this.boundingSphere.radius)&&Fe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,i=this.attributes;if(e===null||i.position===void 0||i.normal===void 0||i.uv===void 0){Fe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const r=i.position,l=i.normal,c=i.uv;let h=this.getAttribute("tangent");(h===void 0||h.count!==r.count)&&(h=new ts(new Float32Array(4*r.count),4),this.setAttribute("tangent",h));const d=[],m=[],p=new Uint8Array(r.count);for(let J=0;J<r.count;J++)d[J]=new ft,m[J]=new ft;const S=new ft,g=new ft,v=new ft,M=new Pe,b=new Pe,N=new Pe,x=new ft,y=new ft;function w(J,F,X){p[J]=p[F]=p[X]=1,S.fromBufferAttribute(r,J),g.fromBufferAttribute(r,F),v.fromBufferAttribute(r,X),M.fromBufferAttribute(c,J),b.fromBufferAttribute(c,F),N.fromBufferAttribute(c,X),g.sub(S),v.sub(S),b.sub(M),N.sub(M);const $=1/(b.x*N.y-N.x*b.y);isFinite($)&&(x.copy(g).multiplyScalar(N.y).addScaledVector(v,-b.y).multiplyScalar($),y.copy(v).multiplyScalar(b.x).addScaledVector(g,-N.x).multiplyScalar($),d[J].add(x),d[F].add(x),d[X].add(x),m[J].add(y),m[F].add(y),m[X].add(y))}let P=this.groups;P.length===0&&(P=[{start:0,count:e.count}]);for(let J=0,F=P.length;J<F;++J){const X=P[J],$=X.start,lt=X.count;for(let G=$,et=$+lt;G<et;G+=3)w(e.getX(G+0),e.getX(G+1),e.getX(G+2))}const U=new ft,z=new ft,I=new ft,E=new ft;function D(J){I.fromBufferAttribute(l,J),E.copy(I);const F=d[J];U.copy(F),U.sub(I.multiplyScalar(I.dot(F))).normalize(),z.crossVectors(E,F);const $=z.dot(m[J])<0?-1:1;h.setXYZW(J,U.x,U.y,U.z,$)}for(let J=0,F=r.count;J<F;++J)p[J]&&D(J);this._transformed=!0}computeVertexNormals(){const e=this.index,i=this.getAttribute("position");if(i!==void 0){let r=this.getAttribute("normal");if(r===void 0||r.count!==i.count)r=new ts(new Float32Array(i.count*3),3),this.setAttribute("normal",r);else for(let v=0,M=r.count;v<M;v++)r.setXYZ(v,0,0,0);const l=new ft,c=new ft,h=new ft,d=new ft,m=new ft,p=new ft,S=new ft,g=new ft;if(e)for(let v=0,M=e.count;v<M;v+=3){const b=e.getX(v+0),N=e.getX(v+1),x=e.getX(v+2);l.fromBufferAttribute(i,b),c.fromBufferAttribute(i,N),h.fromBufferAttribute(i,x),S.subVectors(h,c),g.subVectors(l,c),S.cross(g),d.fromBufferAttribute(r,b),m.fromBufferAttribute(r,N),p.fromBufferAttribute(r,x),d.add(S),m.add(S),p.add(S),r.setXYZ(b,d.x,d.y,d.z),r.setXYZ(N,m.x,m.y,m.z),r.setXYZ(x,p.x,p.y,p.z)}else for(let v=0,M=i.count;v<M;v+=3)l.fromBufferAttribute(i,v+0),c.fromBufferAttribute(i,v+1),h.fromBufferAttribute(i,v+2),S.subVectors(h,c),g.subVectors(l,c),S.cross(g),r.setXYZ(v+0,S.x,S.y,S.z),r.setXYZ(v+1,S.x,S.y,S.z),r.setXYZ(v+2,S.x,S.y,S.z);this.normalizeNormals(),r.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let i=0,r=e.count;i<r;i++)Ln.fromBufferAttribute(e,i),Ln.normalize(),e.setXYZ(i,Ln.x,Ln.y,Ln.z)}toNonIndexed(){function e(d,m){const p=d.array,S=d.itemSize,g=d.normalized,v=new p.constructor(m.length*S);let M=0,b=0;for(let N=0,x=m.length;N<x;N++){d.isInterleavedBufferAttribute?M=m[N]*d.data.stride+d.offset:M=m[N]*S;for(let y=0;y<S;y++)v[b++]=p[M++]}return new ts(v,S,g)}if(this.index===null)return fe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const i=new rs,r=this.index.array,l=this.attributes;for(const d in l){const m=l[d],p=e(m,r);i.setAttribute(d,p)}const c=this.morphAttributes;for(const d in c){const m=[],p=c[d];for(let S=0,g=p.length;S<g;S++){const v=p[S],M=e(v,r);m.push(M)}i.morphAttributes[d]=m}i.morphTargetsRelative=this.morphTargetsRelative;const h=this.groups;for(let d=0,m=h.length;d<m;d++){const p=h[d];i.addGroup(p.start,p.count,p.materialIndex)}return i}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const m=this.parameters;for(const p in m)m[p]!==void 0&&(e[p]=m[p]);return e}e.data={attributes:{}};const i=this.index;i!==null&&(e.data.index={type:i.array.constructor.name,array:Array.prototype.slice.call(i.array)});const r=this.attributes;for(const m in r){const p=r[m];e.data.attributes[m]=p.toJSON(e.data)}const l={};let c=!1;for(const m in this.morphAttributes){const p=this.morphAttributes[m],S=[];for(let g=0,v=p.length;g<v;g++){const M=p[g];S.push(M.toJSON(e.data))}S.length>0&&(l[m]=S,c=!0)}c&&(e.data.morphAttributes=l,e.data.morphTargetsRelative=this.morphTargetsRelative);const h=this.groups;h.length>0&&(e.data.groups=JSON.parse(JSON.stringify(h)));const d=this.boundingSphere;return d!==null&&(e.data.boundingSphere=d.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const i={};this.name=e.name;const r=e.index;r!==null&&this.setIndex(r.clone());const l=e.attributes;for(const p in l){const S=l[p];this.setAttribute(p,S.clone(i))}const c=e.morphAttributes;for(const p in c){const S=[],g=c[p];for(let v=0,M=g.length;v<M;v++)S.push(g[v].clone(i));this.morphAttributes[p]=S}this.morphTargetsRelative=e.morphTargetsRelative;const h=e.groups;for(let p=0,S=h.length;p<S;p++){const g=h[p];this.addGroup(g.start,g.count,g.materialIndex)}const d=e.boundingBox;d!==null&&(this.boundingBox=d.clone());const m=e.boundingSphere;return m!==null&&(this.boundingSphere=m.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const rp=new ft,D1=new ft,L1=new he;class vr{constructor(e=new ft(1,0,0),i=0){this.isPlane=!0,this.normal=e,this.constant=i}set(e,i){return this.normal.copy(e),this.constant=i,this}setComponents(e,i,r,l){return this.normal.set(e,i,r),this.constant=l,this}setFromNormalAndCoplanarPoint(e,i){return this.normal.copy(e),this.constant=-i.dot(this.normal),this}setFromCoplanarPoints(e,i,r){const l=rp.subVectors(r,i).cross(D1.subVectors(e,i)).normalize();return this.setFromNormalAndCoplanarPoint(l,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,i){return i.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,i,r=!0){const l=e.delta(rp),c=this.normal.dot(l);if(c===0)return this.distanceToPoint(e.start)===0?i.copy(e.start):null;const h=-(e.start.dot(this.normal)+this.constant)/c;return r===!0&&(h<0||h>1)?null:i.copy(e.start).addScaledVector(l,h)}intersectsLine(e){const i=this.distanceToPoint(e.start),r=this.distanceToPoint(e.end);return i<0&&r>0||r<0&&i>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,i){const r=i||L1.getNormalMatrix(e),l=this.coplanarPoint(rp).applyMatrix4(e),c=this.normal.applyMatrix3(r).normalize();return this.constant=-l.dot(c),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let U1=0;class Kc extends as{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:U1++}),this.uuid=Ll(),this.name="",this.type="Material",this.blending=Al,this.side=es,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=DS,this.blendDst=LS,this.blendEquation=lo,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ve(0,0,0),this.blendAlpha=0,this.depthFunc=Nl,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=$b,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Fd,this.stencilZFail=Fd,this.stencilZPass=Fd,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const i in e){const r=e[i];if(r===void 0){fe(`Material: parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){fe(`Material: '${i}' is not a property of THREE.${this.type}.`);continue}l&&l.isColor?l.set(r):l&&l.isVector2&&r&&r.isVector2||l&&l.isEuler&&r&&r.isEuler||l&&l.isVector3&&r&&r.isVector3?l.copy(r):this[i]=r}}toJSON(e){const i=e===void 0||typeof e=="string";i&&(e={textures:{},images:{}});const r={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};r.uuid=this.uuid,r.type=this.type,r.blending=this.blending,r.side=this.side,r.shadowSide=this.shadowSide,r.vertexColors=this.vertexColors,r.opacity=this.opacity,r.transparent=this.transparent,r.blendSrc=this.blendSrc,r.blendDst=this.blendDst,r.blendEquation=this.blendEquation,r.blendSrcAlpha=this.blendSrcAlpha,r.blendDstAlpha=this.blendDstAlpha,r.blendEquationAlpha=this.blendEquationAlpha,r.blendColor=this.blendColor.getHex(),r.blendAlpha=this.blendAlpha,r.depthFunc=this.depthFunc,r.depthTest=this.depthTest,r.depthWrite=this.depthWrite,r.colorWrite=this.colorWrite,r.clipIntersection=this.clipIntersection,r.clipShadows=this.clipShadows,r.stencilWriteMask=this.stencilWriteMask,r.stencilFunc=this.stencilFunc,r.stencilRef=this.stencilRef,r.stencilFuncMask=this.stencilFuncMask,r.stencilFail=this.stencilFail,r.stencilZFail=this.stencilZFail,r.stencilZPass=this.stencilZPass,r.stencilWrite=this.stencilWrite,r.polygonOffset=this.polygonOffset,r.polygonOffsetFactor=this.polygonOffsetFactor,r.polygonOffsetUnits=this.polygonOffsetUnits,r.dithering=this.dithering,r.alphaTest=this.alphaTest,r.alphaHash=this.alphaHash,r.alphaToCoverage=this.alphaToCoverage,r.premultipliedAlpha=this.premultipliedAlpha,r.forceSinglePass=this.forceSinglePass,r.allowOverride=this.allowOverride,r.visible=this.visible,r.toneMapped=this.toneMapped,r.name=this.name,this.color&&this.color.isColor&&(r.color=this.color.getHex()),this.roughness!==void 0&&(r.roughness=this.roughness),this.metalness!==void 0&&(r.metalness=this.metalness),this.sheen!==void 0&&(r.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(r.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(r.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(r.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(r.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(r.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(r.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(r.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(r.shininess=this.shininess),this.clearcoat!==void 0&&(r.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(r.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(r.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(r.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(r.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(r.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(r.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,r.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(r.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(r.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(r.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(r.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(r.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(r.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(r.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(r.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(r.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(r.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(r.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(r.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(r.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(r.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(r.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(r.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(r.lightMap=this.lightMap.toJSON(e).uuid,r.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(r.aoMap=this.aoMap.toJSON(e).uuid,r.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(r.bumpMap=this.bumpMap.toJSON(e).uuid,r.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(r.normalMap=this.normalMap.toJSON(e).uuid,r.normalMapType=this.normalMapType,r.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(r.displacementMap=this.displacementMap.toJSON(e).uuid,r.displacementScale=this.displacementScale,r.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(r.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(r.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(r.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(r.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(r.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(r.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(r.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(r.combine=this.combine)),this.envMapRotation!==void 0&&(r.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(r.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(r.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(r.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(r.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(r.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(r.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(r.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(r.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(r.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(r.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(r.size=this.size),this.sizeAttenuation!==void 0&&(r.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(r.clippingPlanes=this.clippingPlanes.map(c=>c.toJSON())),this.rotation!==void 0&&(r.rotation=this.rotation),this.depthPacking!==void 0&&(r.depthPacking=this.depthPacking),this.linewidth!==void 0&&(r.linewidth=this.linewidth),this.linecap!==void 0&&(r.linecap=this.linecap),this.linejoin!==void 0&&(r.linejoin=this.linejoin),this.dashSize!==void 0&&(r.dashSize=this.dashSize),this.gapSize!==void 0&&(r.gapSize=this.gapSize),this.scale!==void 0&&(r.scale=this.scale),this.wireframe!==void 0&&(r.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(r.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(r.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(r.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(r.flatShading=this.flatShading),this.fog!==void 0&&(r.fog=this.fog),Object.keys(this.userData).length>0&&(r.userData=this.userData);function l(c){const h=[];for(const d in c){const m=c[d];delete m.metadata,h.push(m)}return h}if(i){const c=l(e.textures),h=l(e.images);c.length>0&&(r.textures=c),h.length>0&&(r.images=h)}return r}fromJSON(e,i){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ve().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(r=>new vr().fromJSON(r))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=i[e.map]||null),e.matcap!==void 0&&(this.matcap=i[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=i[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=i[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=i[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let r=e.normalScale;Array.isArray(r)===!1&&(r=[r,r]),this.normalScale=new Pe().fromArray(r)}return e.displacementMap!==void 0&&(this.displacementMap=i[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=i[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=i[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=i[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=i[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=i[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=i[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=i[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=i[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=i[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=i[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=i[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=i[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=i[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Pe().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=i[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=i[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=i[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=i[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=i[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=i[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=i[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=i[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const i=e.clippingPlanes;let r=null;if(i!==null){const l=i.length;r=new Array(l);for(let c=0;c!==l;++c)r[c]=i[c].clone()}return this.clippingPlanes=r,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Da=new ft,sp=new ft,dc=new ft,pc=new ft;class O1{constructor(e=new ft,i=new ft(0,0,-1)){this.origin=e,this.direction=i}set(e,i){return this.origin.copy(e),this.direction.copy(i),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,i){return i.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Da)),this}closestPointToPoint(e,i){i.subVectors(e,this.origin);const r=i.dot(this.direction);return r<0?i.copy(this.origin):i.copy(this.origin).addScaledVector(this.direction,r)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const i=Da.subVectors(e,this.origin).dot(this.direction);return i<0?this.origin.distanceToSquared(e):(Da.copy(this.origin).addScaledVector(this.direction,i),Da.distanceToSquared(e))}distanceSqToSegment(e,i,r,l){sp.copy(e).add(i).multiplyScalar(.5),dc.copy(i).sub(e).normalize(),pc.copy(this.origin).sub(sp);const c=e.distanceTo(i)*.5,h=-this.direction.dot(dc),d=pc.dot(this.direction),m=-pc.dot(dc),p=pc.lengthSq(),S=Math.abs(1-h*h);let g,v,M,b;if(S>0)if(g=h*m-d,v=h*d-m,b=c*S,g>=0)if(v>=-b)if(v<=b){const N=1/S;g*=N,v*=N,M=g*(g+h*v+2*d)+v*(h*g+v+2*m)+p}else v=c,g=Math.max(0,-(h*v+d)),M=-g*g+v*(v+2*m)+p;else v=-c,g=Math.max(0,-(h*v+d)),M=-g*g+v*(v+2*m)+p;else v<=-b?(g=Math.max(0,-(-h*c+d)),v=g>0?-c:Math.min(Math.max(-c,-m),c),M=-g*g+v*(v+2*m)+p):v<=b?(g=0,v=Math.min(Math.max(-c,-m),c),M=v*(v+2*m)+p):(g=Math.max(0,-(h*c+d)),v=g>0?c:Math.min(Math.max(-c,-m),c),M=-g*g+v*(v+2*m)+p);else v=h>0?-c:c,g=Math.max(0,-(h*v+d)),M=-g*g+v*(v+2*m)+p;return r&&r.copy(this.origin).addScaledVector(this.direction,g),l&&l.copy(sp).addScaledVector(dc,v),M}intersectSphere(e,i){if(e.radius<0)return null;Da.subVectors(e.center,this.origin);const r=Da.dot(this.direction),l=Da.dot(Da)-r*r,c=e.radius*e.radius;if(l>c)return null;const h=Math.sqrt(c-l),d=r-h,m=r+h;return m<0?null:d<0?this.at(m,i):this.at(d,i)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const i=e.normal.dot(this.direction);if(i===0)return e.distanceToPoint(this.origin)===0?0:null;const r=-(this.origin.dot(e.normal)+e.constant)/i;return r>=0?r:null}intersectPlane(e,i){const r=this.distanceToPlane(e);return r===null?null:this.at(r,i)}intersectsPlane(e){const i=e.distanceToPoint(this.origin);return i===0||e.normal.dot(this.direction)*i<0}intersectBox(e,i){let r,l,c,h,d,m;const p=1/this.direction.x,S=1/this.direction.y,g=1/this.direction.z,v=this.origin;return p>=0?(r=(e.min.x-v.x)*p,l=(e.max.x-v.x)*p):(r=(e.max.x-v.x)*p,l=(e.min.x-v.x)*p),S>=0?(c=(e.min.y-v.y)*S,h=(e.max.y-v.y)*S):(c=(e.max.y-v.y)*S,h=(e.min.y-v.y)*S),r>h||c>l||((c>r||isNaN(r))&&(r=c),(h<l||isNaN(l))&&(l=h),g>=0?(d=(e.min.z-v.z)*g,m=(e.max.z-v.z)*g):(d=(e.max.z-v.z)*g,m=(e.min.z-v.z)*g),r>m||d>l)||((d>r||r!==r)&&(r=d),(m<l||l!==l)&&(l=m),l<0)?null:this.at(r>=0?r:l,i)}intersectsBox(e){return this.intersectBox(e,Da)!==null}intersectTriangle(e,i,r,l,c){const h=this.origin,d=this.direction,m=d.x,p=d.y,S=d.z,g=e.x-h.x,v=e.y-h.y,M=e.z-h.z,b=i.x-h.x,N=i.y-h.y,x=i.z-h.z,y=r.x-h.x,w=r.y-h.y,P=r.z-h.z,U=Math.abs(m),z=Math.abs(p),I=Math.abs(S);let E,D,J,F,X,$,lt,G,et,Y,q,ct;if(U>=z&&U>=I?(J=m,$=g,et=b,ct=y,m>=0?(E=p,D=S,F=v,X=M,lt=N,G=x,Y=w,q=P):(E=S,D=p,F=M,X=v,lt=x,G=N,Y=P,q=w)):z>=I?(J=p,$=v,et=N,ct=w,p>=0?(E=S,D=m,F=M,X=g,lt=x,G=b,Y=P,q=y):(E=m,D=S,F=g,X=M,lt=b,G=x,Y=y,q=P)):(J=S,$=M,et=x,ct=P,S>=0?(E=m,D=p,F=g,X=v,lt=b,G=N,Y=y,q=w):(E=p,D=m,F=v,X=g,lt=N,G=b,Y=w,q=y)),J===0)return null;const at=E/J,ht=D/J,yt=1/J,qt=F-at*$,ee=X-ht*$,L=lt-at*et,Q=G-ht*et,xt=Y-at*ct,Et=q-ht*ct,Tt=xt*Q-Et*L,Gt=qt*Et-ee*xt,$t=L*ee-Q*qt;if(l){if(Tt<0||Gt<0||$t<0)return null}else if((Tt<0||Gt<0||$t<0)&&(Tt>0||Gt>0||$t>0))return null;const Mt=Tt+Gt+$t;if(Mt===0)return null;const Nt=yt*(Tt*$+Gt*et+$t*ct);return(Mt>0?Nt<0:Nt>0)?null:this.at(Nt/Mt,c)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class P1 extends Kc{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ve(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new is,this.combine=US,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const vx=new vn,Qr=new O1,mc=new Tm,xx=new ft,gc=new ft,_c=new ft,vc=new ft,op=new ft,xc=new ft,Sx=new ft,Sc=new ft;class Tr extends gi{constructor(e=new rs,i=new P1){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=i,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,i){return super.copy(e,i),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const i=this.geometry.morphAttributes,r=Object.keys(i);if(r.length>0){const l=i[r[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let c=0,h=l.length;c<h;c++){const d=l[c].name||String(c);this.morphTargetInfluences.push(0),this.morphTargetDictionary[d]=c}}}}getVertexPosition(e,i){const r=this.geometry,l=r.attributes.position,c=r.morphAttributes.position,h=r.morphTargetsRelative;i.fromBufferAttribute(l,e);const d=this.morphTargetInfluences;if(c&&d){xc.set(0,0,0);for(let m=0,p=c.length;m<p;m++){const S=d[m],g=c[m];S!==0&&(op.fromBufferAttribute(g,e),h?xc.addScaledVector(op,S):xc.addScaledVector(op.sub(i),S))}i.add(xc)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,i){const r=this.geometry,l=this.material,c=this.matrixWorld;l!==void 0&&(r.boundingSphere===null&&r.computeBoundingSphere(),mc.copy(r.boundingSphere),mc.applyMatrix4(c),Qr.copy(e.ray).recast(e.near),!(mc.containsPoint(Qr.origin)===!1&&(Qr.intersectSphere(mc,xx)===null||Qr.origin.distanceToSquared(xx)>(e.far-e.near)**2))&&(vx.copy(c).invert(),Qr.copy(e.ray).applyMatrix4(vx),!(r.boundingBox!==null&&Qr.intersectsBox(r.boundingBox)===!1)&&this._computeIntersections(e,i,Qr)))}_computeIntersections(e,i,r){let l;const c=this.geometry,h=this.material,d=c.index,m=c.attributes.position,p=c.attributes.uv,S=c.attributes.uv1,g=c.attributes.normal,v=c.groups,M=c.drawRange;if(d!==null)if(Array.isArray(h))for(let b=0,N=v.length;b<N;b++){const x=v[b],y=h[x.materialIndex],w=Math.max(x.start,M.start),P=Math.min(d.count,Math.min(x.start+x.count,M.start+M.count));for(let U=w,z=P;U<z;U+=3){const I=d.getX(U),E=d.getX(U+1),D=d.getX(U+2);l=yc(this,y,e,r,p,S,g,I,E,D),l&&(l.faceIndex=Math.floor(U/3),l.face.materialIndex=x.materialIndex,i.push(l))}}else{const b=Math.max(0,M.start),N=Math.min(d.count,M.start+M.count);for(let x=b,y=N;x<y;x+=3){const w=d.getX(x),P=d.getX(x+1),U=d.getX(x+2);l=yc(this,h,e,r,p,S,g,w,P,U),l&&(l.faceIndex=Math.floor(x/3),i.push(l))}}else if(m!==void 0)if(Array.isArray(h))for(let b=0,N=v.length;b<N;b++){const x=v[b],y=h[x.materialIndex],w=Math.max(x.start,M.start),P=Math.min(m.count,Math.min(x.start+x.count,M.start+M.count));for(let U=w,z=P;U<z;U+=3){const I=U,E=U+1,D=U+2;l=yc(this,y,e,r,p,S,g,I,E,D),l&&(l.faceIndex=Math.floor(U/3),l.face.materialIndex=x.materialIndex,i.push(l))}}else{const b=Math.max(0,M.start),N=Math.min(m.count,M.start+M.count);for(let x=b,y=N;x<y;x+=3){const w=x,P=x+1,U=x+2;l=yc(this,h,e,r,p,S,g,w,P,U),l&&(l.faceIndex=Math.floor(x/3),i.push(l))}}}}function I1(s,e,i,r,l,c,h,d){let m;if(e.side===ai?m=r.intersectTriangle(h,c,l,!0,d):m=r.intersectTriangle(l,c,h,e.side===es,d),m===null)return null;Sc.copy(d),Sc.applyMatrix4(s.matrixWorld);const p=i.ray.origin.distanceTo(Sc);return p<i.near||p>i.far?null:{distance:p,point:Sc.clone(),object:s}}function yc(s,e,i,r,l,c,h,d,m,p){s.getVertexPosition(d,gc),s.getVertexPosition(m,_c),s.getVertexPosition(p,vc);const S=I1(s,e,i,r,gc,_c,vc,Sx);if(S){const g=new ft;ki.getBarycoord(Sx,gc,_c,vc,g),l&&(S.uv=ki.getInterpolatedAttribute(l,d,m,p,g,new Pe)),c&&(S.uv1=ki.getInterpolatedAttribute(c,d,m,p,g,new Pe)),h&&(S.normal=ki.getInterpolatedAttribute(h,d,m,p,g,new ft),S.normal.dot(r.direction)>0&&S.normal.multiplyScalar(-1));const v={a:d,b:m,c:p,normal:new ft,materialIndex:0};ki.getNormal(gc,_c,vc,v.normal),S.face=v,S.barycoord=g}return S}class z1 extends Kn{constructor(e=null,i=1,r=1,l,c,h,d,m,p=Hn,S=Hn,g,v){super(null,h,d,m,p,S,l,c,g,v),this.isDataTexture=!0,this.image={data:e,width:i,height:r},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Jr=new Tm,B1=new Pe(.5,.5),Mc=new ft;class qc{constructor(e=new vr,i=new vr,r=new vr,l=new vr,c=new vr,h=new vr){this.planes=[e,i,r,l,c,h]}set(e,i,r,l,c,h){const d=this.planes;return d[0].copy(e),d[1].copy(i),d[2].copy(r),d[3].copy(l),d[4].copy(c),d[5].copy(h),this}copy(e){const i=this.planes;for(let r=0;r<6;r++)i[r].copy(e.planes[r]);return this}setFromProjectionMatrix(e,i=Xi,r=!1){const l=this.planes,c=e.elements,h=c[0],d=c[1],m=c[2],p=c[3],S=c[4],g=c[5],v=c[6],M=c[7],b=c[8],N=c[9],x=c[10],y=c[11],w=c[12],P=c[13],U=c[14],z=c[15];if(l[0].setComponents(p-h,M-S,y-b,z-w).normalize(),l[1].setComponents(p+h,M+S,y+b,z+w).normalize(),l[2].setComponents(p+d,M+g,y+N,z+P).normalize(),l[3].setComponents(p-d,M-g,y-N,z-P).normalize(),r)l[4].setComponents(m,v,x,U).normalize(),l[5].setComponents(p-m,M-v,y-x,z-U).normalize();else if(l[4].setComponents(p-m,M-v,y-x,z-U).normalize(),i===Xi)l[5].setComponents(p+m,M+v,y+x,z+U).normalize();else if(i===kc)l[5].setComponents(m,v,x,U).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+i);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Jr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const i=e.geometry;i.boundingSphere===null&&i.computeBoundingSphere(),Jr.copy(i.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Jr)}intersectsSprite(e){Jr.center.set(0,0,0);const i=B1.distanceTo(e.center);return Jr.radius=.7071067811865476+i,Jr.applyMatrix4(e.matrixWorld),this.intersectsSphere(Jr)}intersectsSphere(e){const i=this.planes,r=e.center,l=-e.radius;for(let c=0;c<6;c++)if(i[c].distanceToPoint(r)<l)return!1;return!0}intersectsBox(e){const i=this.planes;for(let r=0;r<6;r++){const l=i[r];if(Mc.x=l.normal.x>0?e.max.x:e.min.x,Mc.y=l.normal.y>0?e.max.y:e.min.y,Mc.z=l.normal.z>0?e.max.z:e.min.z,l.distanceToPoint(Mc)<0)return!1}return!0}containsPoint(e){const i=this.planes;for(let r=0;r<6;r++)if(i[r].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const yx=new vn;class bm{constructor(){this.coordinateSystem=Xi,this._frustums=[],this._count=0}setFromArrayCamera(e){const i=e.cameras,r=this._frustums;for(let l=0;l<i.length;l++){const c=i[l];yx.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),r[l]===void 0&&(r[l]=new qc),r[l].setFromProjectionMatrix(yx,c.coordinateSystem,c.reversedDepth)}return this._count=i.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const i=this._frustums;for(let r=0;r<this._count;r++)if(i[r].intersectsObject(e))return!0;return!1}intersectsSprite(e){const i=this._frustums;for(let r=0;r<this._count;r++)if(i[r].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const i=this._frustums;for(let r=0;r<this._count;r++)if(i[r].intersectsSphere(e))return!0;return!1}intersectsBox(e){const i=this._frustums;for(let r=0;r<this._count;r++)if(i[r].intersectsBox(e))return!0;return!1}containsPoint(e){const i=this._frustums;for(let r=0;r<this._count;r++)if(i[r].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const i=this._frustums,r=e._frustums;for(let l=0;l<e._count;l++)i[l]===void 0&&(i[l]=new qc),i[l].copy(r[l]);return this._count=e._count,this}clone(){return new bm().copy(this)}}class ay extends Kn{constructor(e=[],i=go,r,l,c,h,d,m,p,S){super(e,i,r,l,c,h,d,m,p,S),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class vo extends Kn{constructor(e,i,r=ua,l,c,h,d=Hn,m=Hn,p,S=Er,g=1){if(S!==Er&&S!==Mr)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const v={width:e,height:i,depth:g};super(v,l,c,h,d,m,S,r,p),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Em(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const i=super.toJSON(e);return i.compareFunction=this.compareFunction,i}}class ry extends vo{constructor(e,i=ua,r=go,l,c,h=Hn,d=Hn,m,p=Er){const S={width:e,height:e,depth:1},g=[S,S,S,S,S,S];super(e,e,i,r,l,c,h,d,m,p),this.image=g,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class sy extends Kn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Ol extends rs{constructor(e=1,i=1,r=1,l=1,c=1,h=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:i,depth:r,widthSegments:l,heightSegments:c,depthSegments:h};const d=this;l=Math.floor(l),c=Math.floor(c),h=Math.floor(h);const m=[],p=[],S=[],g=[];let v=0,M=0;b("z","y","x",-1,-1,r,i,e,h,c,0),b("z","y","x",1,-1,r,i,-e,h,c,1),b("x","z","y",1,1,e,r,i,l,h,2),b("x","z","y",1,-1,e,r,-i,l,h,3),b("x","y","z",1,-1,e,i,r,l,c,4),b("x","y","z",-1,-1,e,i,-r,l,c,5),this.setIndex(m),this.setAttribute("position",new Ia(p,3)),this.setAttribute("normal",new Ia(S,3)),this.setAttribute("uv",new Ia(g,2));function b(N,x,y,w,P,U,z,I,E,D,J){const F=U/E,X=z/D,$=U/2,lt=z/2,G=I/2,et=E+1,Y=D+1;let q=0,ct=0;const at=new ft;for(let ht=0;ht<Y;ht++){const yt=ht*X-lt;for(let qt=0;qt<et;qt++){const ee=qt*F-$;at[N]=ee*w,at[x]=yt*P,at[y]=G,p.push(at.x,at.y,at.z),at[N]=0,at[x]=0,at[y]=I>0?1:-1,S.push(at.x,at.y,at.z),g.push(qt/E),g.push(1-ht/D),q+=1}}for(let ht=0;ht<D;ht++)for(let yt=0;yt<E;yt++){const qt=v+yt+et*ht,ee=v+yt+et*(ht+1),L=v+(yt+1)+et*(ht+1),Q=v+(yt+1)+et*ht;m.push(qt,ee,Q),m.push(ee,L,Q),ct+=6}d.addGroup(M,ct,J),M+=ct,v+=q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ol(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Pl extends rs{constructor(e=1,i=1,r=1,l=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:i,widthSegments:r,heightSegments:l};const c=e/2,h=i/2,d=Math.floor(r),m=Math.floor(l),p=d+1,S=m+1,g=e/d,v=i/m,M=[],b=[],N=[],x=[];for(let y=0;y<S;y++){const w=y*v-h;for(let P=0;P<p;P++){const U=P*g-c;b.push(U,-w,0),N.push(0,0,1),x.push(P/d),x.push(1-y/m)}}for(let y=0;y<m;y++)for(let w=0;w<d;w++){const P=w+p*y,U=w+p*(y+1),z=w+1+p*(y+1),I=w+1+p*y;M.push(P,U,I),M.push(U,z,I)}this.setIndex(M),this.setAttribute("position",new Ia(b,3)),this.setAttribute("normal",new Ia(N,3)),this.setAttribute("uv",new Ia(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Pl(e.width,e.height,e.widthSegments,e.heightSegments)}}function xo(s){const e={};for(const i in s){e[i]={};for(const r in s[i]){const l=s[i][r];if(Mx(l))l.isRenderTargetTexture?(fe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[i][r]=null):e[i][r]=l.clone();else if(Array.isArray(l))if(Mx(l[0])){const c=[];for(let h=0,d=l.length;h<d;h++)c[h]=l[h].clone();e[i][r]=c}else e[i][r]=l.slice();else e[i][r]=l}}return e}function jn(s){const e={};for(let i=0;i<s.length;i++){const r=xo(s[i]);for(const l in r)e[l]=r[l]}return e}function Mx(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function F1(s){const e=[];for(let i=0;i<s.length;i++)e.push(s[i].clone());return e}function oy(s){const e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:we.workingColorSpace}const H1={clone:xo,merge:jn};var G1=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,V1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class br extends Kc{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=G1,this.fragmentShader=V1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=xo(e.uniforms),this.uniformsGroups=F1(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const i=super.toJSON(e);i.glslVersion=this.glslVersion,i.uniforms={};for(const l in this.uniforms){const h=this.uniforms[l].value;h&&h.isTexture?i.uniforms[l]={type:"t",value:h.toJSON(e).uuid}:h&&h.isColor?i.uniforms[l]={type:"c",value:h.getHex()}:h&&h.isVector2?i.uniforms[l]={type:"v2",value:h.toArray()}:h&&h.isVector3?i.uniforms[l]={type:"v3",value:h.toArray()}:h&&h.isVector4?i.uniforms[l]={type:"v4",value:h.toArray()}:h&&h.isMatrix3?i.uniforms[l]={type:"m3",value:h.toArray()}:h&&h.isMatrix4?i.uniforms[l]={type:"m4",value:h.toArray()}:i.uniforms[l]={value:h}}Object.keys(this.defines).length>0&&(i.defines=this.defines),i.vertexShader=this.vertexShader,i.fragmentShader=this.fragmentShader,i.lights=this.lights,i.clipping=this.clipping;const r={};for(const l in this.extensions)this.extensions[l]===!0&&(r[l]=!0);return Object.keys(r).length>0&&(i.extensions=r),i}fromJSON(e,i){if(super.fromJSON(e,i),e.uniforms!==void 0)for(const r in e.uniforms){const l=e.uniforms[r];switch(this.uniforms[r]={},l.type){case"t":this.uniforms[r].value=i[l.value]||null;break;case"c":this.uniforms[r].value=new Ve().setHex(l.value);break;case"v2":this.uniforms[r].value=new Pe().fromArray(l.value);break;case"v3":this.uniforms[r].value=new ft().fromArray(l.value);break;case"v4":this.uniforms[r].value=new hn().fromArray(l.value);break;case"m3":this.uniforms[r].value=new he().fromArray(l.value);break;case"m4":this.uniforms[r].value=new vn().fromArray(l.value);break;default:this.uniforms[r].value=l.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const r in e.extensions)this.extensions[r]=e.extensions[r];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class k1 extends br{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class X1 extends Kc{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Qb,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class q1 extends Kc{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const Ec=new ft,Tc=new So,na=new ft;class ly extends gi{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new vn,this.projectionMatrix=new vn,this.projectionMatrixInverse=new vn,this.coordinateSystem=Xi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,i){return super.copy(e,i),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ec,Tc,na),na.x===1&&na.y===1&&na.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ec,Tc,na.set(1,1,1)).invert()}updateWorldMatrix(e,i,r=!1){super.updateWorldMatrix(e,i,r),this.matrixWorld.decompose(Ec,Tc,na),na.x===1&&na.y===1&&na.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ec,Tc,na.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const _r=new ft,Ex=new Pe,Tx=new Pe;class aa extends ly{constructor(e=50,i=1,r=.1,l=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=r,this.far=l,this.focus=10,this.aspect=i,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const i=.5*this.getFilmHeight()/e;this.fov=am*2*Math.atan(i),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Hd*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return am*2*Math.atan(Math.tan(Hd*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,i,r){_r.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(_r.x,_r.y).multiplyScalar(-e/_r.z),_r.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),r.set(_r.x,_r.y).multiplyScalar(-e/_r.z)}getViewSize(e,i){return this.getViewBounds(e,Ex,Tx),i.subVectors(Tx,Ex)}setViewOffset(e,i,r,l,c,h){this.aspect=e/i,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=r,this.view.offsetY=l,this.view.width=c,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let i=e*Math.tan(Hd*.5*this.fov)/this.zoom,r=2*i,l=this.aspect*r,c=-.5*l;const h=this.view;if(this.view!==null&&this.view.enabled){const m=h.fullWidth,p=h.fullHeight;c+=h.offsetX*l/m,i-=h.offsetY*r/p,l*=h.width/m,r*=h.height/p}const d=this.filmOffset;d!==0&&(c+=e*d/this.getFilmWidth()),this.projectionMatrix.makePerspective(c,c+l,i,i-r,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.fov=this.fov,i.object.zoom=this.zoom,i.object.near=this.near,i.object.far=this.far,i.object.focus=this.focus,i.object.aspect=this.aspect,this.view!==null&&(i.object.view=Object.assign({},this.view)),i.object.filmGauge=this.filmGauge,i.object.filmOffset=this.filmOffset,i}}class uy extends ly{constructor(e=-1,i=1,r=1,l=-1,c=.1,h=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=i,this.top=r,this.bottom=l,this.near=c,this.far=h,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,i,r,l,c,h){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=r,this.view.offsetY=l,this.view.width=c,this.view.height=h,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),i=(this.top-this.bottom)/(2*this.zoom),r=(this.right+this.left)/2,l=(this.top+this.bottom)/2;let c=r-e,h=r+e,d=l+i,m=l-i;if(this.view!==null&&this.view.enabled){const p=(this.right-this.left)/this.view.fullWidth/this.zoom,S=(this.top-this.bottom)/this.view.fullHeight/this.zoom;c+=p*this.view.offsetX,h=c+p*this.view.width,d-=S*this.view.offsetY,m=d-S*this.view.height}this.projectionMatrix.makeOrthographic(c,h,d,m,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.zoom=this.zoom,i.object.left=this.left,i.object.right=this.right,i.object.top=this.top,i.object.bottom=this.bottom,i.object.near=this.near,i.object.far=this.far,this.view!==null&&(i.object.view=Object.assign({},this.view)),i}}const so=-90,oo=1;class rm extends gi{constructor(e,i,r){super(),this.type="CubeCamera",this.renderTarget=r,this.coordinateSystem=null,this.activeMipmapLevel=0;const l=new aa(so,oo,e,i);l.layers=this.layers,this.add(l);const c=new aa(so,oo,e,i);c.layers=this.layers,this.add(c);const h=new aa(so,oo,e,i);h.layers=this.layers,this.add(h);const d=new aa(so,oo,e,i);d.layers=this.layers,this.add(d);const m=new aa(so,oo,e,i);m.layers=this.layers,this.add(m);const p=new aa(so,oo,e,i);p.layers=this.layers,this.add(p)}updateCoordinateSystem(){const e=this.coordinateSystem,i=this.children.concat(),[r,l,c,h,d,m]=i;for(const p of i)this.remove(p);if(e===Xi)r.up.set(0,1,0),r.lookAt(1,0,0),l.up.set(0,1,0),l.lookAt(-1,0,0),c.up.set(0,0,-1),c.lookAt(0,1,0),h.up.set(0,0,1),h.lookAt(0,-1,0),d.up.set(0,1,0),d.lookAt(0,0,1),m.up.set(0,1,0),m.lookAt(0,0,-1);else if(e===kc)r.up.set(0,-1,0),r.lookAt(-1,0,0),l.up.set(0,-1,0),l.lookAt(1,0,0),c.up.set(0,0,1),c.lookAt(0,1,0),h.up.set(0,0,-1),h.lookAt(0,-1,0),d.up.set(0,-1,0),d.lookAt(0,0,1),m.up.set(0,-1,0),m.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const p of i)this.add(p),p.updateMatrixWorld()}update(e,i){this.parent===null&&this.updateMatrixWorld();const{renderTarget:r,activeMipmapLevel:l}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[c,h,d,m,p,S]=this.children,g=e.getRenderTarget(),v=e.getActiveCubeFace(),M=e.getActiveMipmapLevel(),b=e.xr.enabled;e.xr.enabled=!1;const N=r.texture.mipmapsAutoUpdate;r.texture.mipmapsAutoUpdate=!1;let x=!1;e.isWebGLRenderer===!0?x=e.state.buffers.depth.getReversed():x=e.reversedDepthBuffer,e.setRenderTarget(r,0,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,c),e.setRenderTarget(r,1,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,h),e.setRenderTarget(r,2,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,d),e.setRenderTarget(r,3,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,m),e.setRenderTarget(r,4,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,p),r.texture.mipmapsAutoUpdate=N,e.setRenderTarget(r,5,l),x&&e.autoClear===!1&&e.clearDepth(),e.render(i,S),e.setRenderTarget(g,v,M),e.xr.enabled=b,r.texture.needsPMREMUpdate=!0}}class W1 extends aa{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function bx(s,e,i,r){const l=Y1(r);switch(i){case WS:return s*e;case jS:return s*e/l.components*l.byteLength;case xm:return s*e/l.components*l.byteLength;case ns:return s*e*2/l.components*l.byteLength;case Sm:return s*e*2/l.components*l.byteLength;case YS:return s*e*3/l.components*l.byteLength;case oa:return s*e*4/l.components*l.byteLength;case ym:return s*e*4/l.components*l.byteLength;case Cc:case Nc:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case wc:case Dc:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Np:case Dp:return Math.max(s,16)*Math.max(e,8)/4;case Cp:case wp:return Math.max(s,8)*Math.max(e,8)/2;case Lp:case Up:case Pp:case Ip:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Op:case Fc:case zp:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Bp:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Fp:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case Hp:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case Gp:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case Vp:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case kp:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case Xp:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case qp:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case Wp:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case Yp:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case jp:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case Kp:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case Zp:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case Qp:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case Jp:case $p:case tm:return Math.ceil(s/4)*Math.ceil(e/4)*16;case em:case nm:return Math.ceil(s/4)*Math.ceil(e/4)*8;case Hc:case im:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${i} format.`)}function Y1(s){switch(s){case Di:case VS:return{byteLength:1,components:1};case Dl:case kS:case ca:return{byteLength:2,components:1};case _m:case vm:return{byteLength:2,components:4};case ua:case gm:case sa:return{byteLength:4,components:1};case XS:case qS:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:mm}}));typeof window<"u"&&(window.__THREE__?fe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=mm);function cy(){let s=null,e=!1,i=null,r=null;function l(c,h){r=s.requestAnimationFrame(l),i(c,h)}return{start:function(){e!==!0&&i!==null&&s!==null&&(r=s.requestAnimationFrame(l),e=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(r),e=!1},setAnimationLoop:function(c){i=c},setContext:function(c){s=c}}}function j1(s){const e=new WeakMap;function i(d,m){const p=d.array,S=d.usage,g=p.byteLength,v=s.createBuffer();s.bindBuffer(m,v),s.bufferData(m,p,S),d.onUploadCallback();let M;if(p instanceof Float32Array)M=s.FLOAT;else if(typeof Float16Array<"u"&&p instanceof Float16Array)M=s.HALF_FLOAT;else if(p instanceof Uint16Array)d.isFloat16BufferAttribute?M=s.HALF_FLOAT:M=s.UNSIGNED_SHORT;else if(p instanceof Int16Array)M=s.SHORT;else if(p instanceof Uint32Array)M=s.UNSIGNED_INT;else if(p instanceof Int32Array)M=s.INT;else if(p instanceof Int8Array)M=s.BYTE;else if(p instanceof Uint8Array)M=s.UNSIGNED_BYTE;else if(p instanceof Uint8ClampedArray)M=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+p);return{buffer:v,type:M,bytesPerElement:p.BYTES_PER_ELEMENT,version:d.version,size:g}}function r(d,m,p){const S=m.array,g=m.updateRanges;if(s.bindBuffer(p,d),g.length===0)s.bufferSubData(p,0,S);else{g.sort((M,b)=>M.start-b.start);let v=0;for(let M=1;M<g.length;M++){const b=g[v],N=g[M];N.start<=b.start+b.count+1?b.count=Math.max(b.count,N.start+N.count-b.start):(++v,g[v]=N)}g.length=v+1;for(let M=0,b=g.length;M<b;M++){const N=g[M];s.bufferSubData(p,N.start*S.BYTES_PER_ELEMENT,S,N.start,N.count)}m.clearUpdateRanges()}m.onUploadCallback()}function l(d){return d.isInterleavedBufferAttribute&&(d=d.data),e.get(d)}function c(d){d.isInterleavedBufferAttribute&&(d=d.data);const m=e.get(d);m&&(s.deleteBuffer(m.buffer),e.delete(d))}function h(d,m){if(d.isInterleavedBufferAttribute&&(d=d.data),d.isGLBufferAttribute){const S=e.get(d);(!S||S.version<d.version)&&e.set(d,{buffer:d.buffer,type:d.type,bytesPerElement:d.elementSize,version:d.version});return}const p=e.get(d);if(p===void 0)e.set(d,i(d,m));else if(p.version<d.version){if(p.size!==d.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(p.buffer,d,m),p.version=d.version}}return{get:l,remove:c,update:h}}var K1=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Z1=`#ifdef USE_ALPHAHASH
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
#endif`,Q1=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,J1=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,$1=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,tA=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,eA=`#ifdef USE_AOMAP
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
#endif`,nA=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,iA=`#ifdef USE_BATCHING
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
#endif`,aA=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,rA=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,sA=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,oA=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,lA=`#ifdef USE_IRIDESCENCE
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
#endif`,uA=`#ifdef USE_BUMPMAP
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
#endif`,cA=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,fA=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hA=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,dA=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,pA=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,mA=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,gA=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,_A=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,vA=`#define PI 3.141592653589793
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
} // validated`,xA=`vec3 transformedNormal = objectNormal;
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
#endif`,SA=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,yA=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,MA=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,EA=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,TA="gl_FragColor = linearToOutputTexel( gl_FragColor );",bA=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,AA=`#ifdef USE_ENVMAP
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
#endif`,RA=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,CA=`#ifdef USE_ENVMAP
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
#endif`,NA=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,wA=`#ifdef USE_ENVMAP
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
#endif`,DA=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,LA=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,UA=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,OA=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,PA=`#ifdef USE_GRADIENTMAP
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
}`,IA=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,zA=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,BA=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,FA=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,HA=`#ifdef USE_ENVMAP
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
#endif`,GA=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,VA=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,kA=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,XA=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,qA=`PhysicalMaterial material;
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
#endif`,WA=`uniform sampler2D dfgLUT;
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
}`,YA=`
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
#endif`,jA=`#if defined( RE_IndirectDiffuse )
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
#endif`,KA=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ZA=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,QA=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,JA=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,$A=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,tR=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,eR=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,nR=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,iR=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,aR=`#if defined( USE_POINTS_UV )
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
#endif`,rR=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,sR=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,oR=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,lR=`#if defined( USE_MORPHCOLORS )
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
#endif`,uR=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,cR=`#ifdef USE_MORPHTARGETS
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
#endif`,fR=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hR=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,dR=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,pR=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,mR=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,gR=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,_R=`#ifdef USE_NORMALMAP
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
#endif`,vR=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,xR=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,SR=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,yR=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,MR=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ER=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,TR=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,bR=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,AR=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,RR=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,CR=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,NR=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,wR=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,DR=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,LR=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,UR=`float getShadowMask() {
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
}`,OR=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,PR=`#ifdef USE_SKINNING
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
#endif`,IR=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,zR=`#ifdef USE_SKINNING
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
#endif`,BR=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,FR=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,HR=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,GR=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,VR=`#ifdef USE_TRANSMISSION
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
#endif`,kR=`#ifdef USE_TRANSMISSION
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
#endif`,XR=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,qR=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,WR=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,YR=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const jR=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,KR=`uniform sampler2D t2D;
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
}`,ZR=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,QR=`uniform float backgroundBlurriness;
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
}`,JR=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$R=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tC=`#include <common>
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
}`,eC=`#if DEPTH_PACKING == 3200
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
}`,nC=`#define DISTANCE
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
}`,iC=`#define DISTANCE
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
}`,aC=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,rC=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sC=`uniform float scale;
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
}`,oC=`uniform vec3 diffuse;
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
}`,lC=`#include <common>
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
}`,uC=`uniform vec3 diffuse;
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
}`,cC=`#define LAMBERT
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
}`,fC=`#define LAMBERT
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
}`,hC=`#define MATCAP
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
}`,dC=`#define MATCAP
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
}`,pC=`#define NORMAL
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
}`,mC=`#define NORMAL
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
}`,gC=`#define PHONG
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
}`,_C=`#define PHONG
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
}`,vC=`#define STANDARD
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
}`,xC=`#define STANDARD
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
}`,SC=`#define TOON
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
}`,yC=`#define TOON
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
}`,MC=`uniform float size;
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
}`,EC=`uniform vec3 diffuse;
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
}`,TC=`#include <common>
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
}`,bC=`uniform vec3 color;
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
}`,AC=`uniform float rotation;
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
}`,RC=`uniform vec3 diffuse;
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
}`,Se={alphahash_fragment:K1,alphahash_pars_fragment:Z1,alphamap_fragment:Q1,alphamap_pars_fragment:J1,alphatest_fragment:$1,alphatest_pars_fragment:tA,aomap_fragment:eA,aomap_pars_fragment:nA,batching_pars_vertex:iA,batching_vertex:aA,begin_vertex:rA,beginnormal_vertex:sA,bsdfs:oA,iridescence_fragment:lA,bumpmap_pars_fragment:uA,clipping_planes_fragment:cA,clipping_planes_pars_fragment:fA,clipping_planes_pars_vertex:hA,clipping_planes_vertex:dA,color_fragment:pA,color_pars_fragment:mA,color_pars_vertex:gA,color_vertex:_A,common:vA,defaultnormal_vertex:xA,displacementmap_pars_vertex:SA,displacementmap_vertex:yA,emissivemap_fragment:MA,emissivemap_pars_fragment:EA,colorspace_fragment:TA,colorspace_pars_fragment:bA,envmap_fragment:AA,envmap_common_pars_fragment:RA,envmap_pars_fragment:CA,envmap_pars_vertex:NA,envmap_physical_pars_fragment:HA,envmap_vertex:wA,fog_vertex:DA,fog_pars_vertex:LA,fog_fragment:UA,fog_pars_fragment:OA,gradientmap_pars_fragment:PA,lightmap_pars_fragment:IA,lights_lambert_fragment:zA,lights_lambert_pars_fragment:BA,lights_pars_begin:FA,lights_toon_fragment:GA,lights_toon_pars_fragment:VA,lights_phong_fragment:kA,lights_phong_pars_fragment:XA,lights_physical_fragment:qA,lights_physical_pars_fragment:WA,lights_fragment_begin:YA,lights_fragment_maps:jA,lights_fragment_end:KA,lightprobes_pars_fragment:ZA,logdepthbuf_fragment:QA,logdepthbuf_pars_fragment:JA,logdepthbuf_pars_vertex:$A,logdepthbuf_vertex:tR,map_fragment:eR,map_pars_fragment:nR,map_particle_fragment:iR,map_particle_pars_fragment:aR,metalnessmap_fragment:rR,metalnessmap_pars_fragment:sR,morphinstance_vertex:oR,morphcolor_vertex:lR,morphnormal_vertex:uR,morphtarget_pars_vertex:cR,morphtarget_vertex:fR,normal_fragment_begin:hR,normal_fragment_maps:dR,normal_pars_fragment:pR,normal_pars_vertex:mR,normal_vertex:gR,normalmap_pars_fragment:_R,clearcoat_normal_fragment_begin:vR,clearcoat_normal_fragment_maps:xR,clearcoat_pars_fragment:SR,iridescence_pars_fragment:yR,opaque_fragment:MR,packing:ER,premultiplied_alpha_fragment:TR,project_vertex:bR,dithering_fragment:AR,dithering_pars_fragment:RR,roughnessmap_fragment:CR,roughnessmap_pars_fragment:NR,shadowmap_pars_fragment:wR,shadowmap_pars_vertex:DR,shadowmap_vertex:LR,shadowmask_pars_fragment:UR,skinbase_vertex:OR,skinning_pars_vertex:PR,skinning_vertex:IR,skinnormal_vertex:zR,specularmap_fragment:BR,specularmap_pars_fragment:FR,tonemapping_fragment:HR,tonemapping_pars_fragment:GR,transmission_fragment:VR,transmission_pars_fragment:kR,uv_pars_fragment:XR,uv_pars_vertex:qR,uv_vertex:WR,worldpos_vertex:YR,background_vert:jR,background_frag:KR,backgroundCube_vert:ZR,backgroundCube_frag:QR,cube_vert:JR,cube_frag:$R,depth_vert:tC,depth_frag:eC,distance_vert:nC,distance_frag:iC,equirect_vert:aC,equirect_frag:rC,linedashed_vert:sC,linedashed_frag:oC,meshbasic_vert:lC,meshbasic_frag:uC,meshlambert_vert:cC,meshlambert_frag:fC,meshmatcap_vert:hC,meshmatcap_frag:dC,meshnormal_vert:pC,meshnormal_frag:mC,meshphong_vert:gC,meshphong_frag:_C,meshphysical_vert:vC,meshphysical_frag:xC,meshtoon_vert:SC,meshtoon_frag:yC,points_vert:MC,points_frag:EC,shadow_vert:TC,shadow_frag:bC,sprite_vert:AC,sprite_frag:RC},Xt={common:{diffuse:{value:new Ve(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new he}},envmap:{envMap:{value:null},envMapRotation:{value:new he},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new he}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new he}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new he},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new he},normalScale:{value:new Pe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new he},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new he}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new he}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new he}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ve(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ve(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0},uvTransform:{value:new he}},sprite:{diffuse:{value:new Ve(16777215)},opacity:{value:1},center:{value:new Pe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}}},ra={basic:{uniforms:jn([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.fog]),vertexShader:Se.meshbasic_vert,fragmentShader:Se.meshbasic_frag},lambert:{uniforms:jn([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,Xt.lights,{emissive:{value:new Ve(0)},envMapIntensity:{value:1}}]),vertexShader:Se.meshlambert_vert,fragmentShader:Se.meshlambert_frag},phong:{uniforms:jn([Xt.common,Xt.specularmap,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,Xt.lights,{emissive:{value:new Ve(0)},specular:{value:new Ve(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Se.meshphong_vert,fragmentShader:Se.meshphong_frag},standard:{uniforms:jn([Xt.common,Xt.envmap,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.roughnessmap,Xt.metalnessmap,Xt.fog,Xt.lights,{emissive:{value:new Ve(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Se.meshphysical_vert,fragmentShader:Se.meshphysical_frag},toon:{uniforms:jn([Xt.common,Xt.aomap,Xt.lightmap,Xt.emissivemap,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.gradientmap,Xt.fog,Xt.lights,{emissive:{value:new Ve(0)}}]),vertexShader:Se.meshtoon_vert,fragmentShader:Se.meshtoon_frag},matcap:{uniforms:jn([Xt.common,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,Xt.fog,{matcap:{value:null}}]),vertexShader:Se.meshmatcap_vert,fragmentShader:Se.meshmatcap_frag},points:{uniforms:jn([Xt.points,Xt.fog]),vertexShader:Se.points_vert,fragmentShader:Se.points_frag},dashed:{uniforms:jn([Xt.common,Xt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Se.linedashed_vert,fragmentShader:Se.linedashed_frag},depth:{uniforms:jn([Xt.common,Xt.displacementmap]),vertexShader:Se.depth_vert,fragmentShader:Se.depth_frag},normal:{uniforms:jn([Xt.common,Xt.bumpmap,Xt.normalmap,Xt.displacementmap,{opacity:{value:1}}]),vertexShader:Se.meshnormal_vert,fragmentShader:Se.meshnormal_frag},sprite:{uniforms:jn([Xt.sprite,Xt.fog]),vertexShader:Se.sprite_vert,fragmentShader:Se.sprite_frag},background:{uniforms:{uvTransform:{value:new he},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Se.background_vert,fragmentShader:Se.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new he}},vertexShader:Se.backgroundCube_vert,fragmentShader:Se.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Se.cube_vert,fragmentShader:Se.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Se.equirect_vert,fragmentShader:Se.equirect_frag},distance:{uniforms:jn([Xt.common,Xt.displacementmap,{referencePosition:{value:new ft},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Se.distance_vert,fragmentShader:Se.distance_frag},shadow:{uniforms:jn([Xt.lights,Xt.fog,{color:{value:new Ve(0)},opacity:{value:1}}]),vertexShader:Se.shadow_vert,fragmentShader:Se.shadow_frag}};ra.physical={uniforms:jn([ra.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new he},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new he},clearcoatNormalScale:{value:new Pe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new he},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new he},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new he},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new he},sheen:{value:0},sheenColor:{value:new Ve(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new he},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new he},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new he},transmissionSamplerSize:{value:new Pe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new he},attenuationDistance:{value:0},attenuationColor:{value:new Ve(0)},specularColor:{value:new Ve(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new he},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new he},anisotropyVector:{value:new Pe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new he}}]),vertexShader:Se.meshphysical_vert,fragmentShader:Se.meshphysical_frag};const bc={r:0,b:0,g:0},CC=new vn,fy=new he;fy.set(-1,0,0,0,1,0,0,0,1);function NC(s,e,i,r,l,c){const h=new Ve(0);let d=l===!0?0:1,m,p,S=null,g=0,v=null;function M(w){let P=w.isScene===!0?w.background:null;if(P&&P.isTexture){const U=w.backgroundBlurriness>0;P=e.get(P,U)}return P}function b(w){let P=!1;const U=M(w);U===null?x(h,d):U&&U.isColor&&(x(U,1),P=!0);const z=s.xr.getEnvironmentBlendMode();z==="additive"?i.buffers.color.setClear(0,0,0,1,c):z==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,c),(s.autoClear||P)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function N(w,P){const U=M(P);U&&U.isCubeTexture?(p===void 0&&(p=new Tr(new Ol(1,1,1),new br({name:"BackgroundCubeMaterial",uniforms:xo(ra.backgroundCube.uniforms),vertexShader:ra.backgroundCube.vertexShader,fragmentShader:ra.backgroundCube.fragmentShader,side:ai,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),p.geometry.deleteAttribute("normal"),p.geometry.deleteAttribute("uv"),p.onBeforeRender=function(z,I,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(p.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(p)),p.material.uniforms.envMap.value=U,p.material.uniforms.backgroundBlurriness.value=P.backgroundBlurriness,p.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,p.material.uniforms.backgroundRotation.value.setFromMatrix4(CC.makeRotationFromEuler(P.backgroundRotation)).transpose(),U.isRenderTargetTexture===!1&&p.material.uniforms.backgroundRotation.value.premultiply(fy),p.material.toneMapped=we.getTransfer(U.colorSpace)!==Ye,(S!==U||g!==U.version||v!==s.toneMapping)&&(p.material.needsUpdate=!0,S=U,g=U.version,v=s.toneMapping),p.layers.enableAll(),w.unshift(p,p.geometry,p.material,0,0,null)):U&&U.isTexture&&(m===void 0&&(m=new Tr(new Pl(2,2),new br({name:"BackgroundMaterial",uniforms:xo(ra.background.uniforms),vertexShader:ra.background.vertexShader,fragmentShader:ra.background.fragmentShader,side:es,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),m.geometry.deleteAttribute("normal"),Object.defineProperty(m.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(m)),m.material.uniforms.t2D.value=U,m.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,m.material.toneMapped=we.getTransfer(U.colorSpace)!==Ye,U.matrixAutoUpdate===!0&&U.updateMatrix(),m.material.uniforms.uvTransform.value.copy(U.matrix),(S!==U||g!==U.version||v!==s.toneMapping)&&(m.material.needsUpdate=!0,S=U,g=U.version,v=s.toneMapping),m.layers.enableAll(),w.unshift(m,m.geometry,m.material,0,0,null))}function x(w,P){w.getRGB(bc,oy(s)),i.buffers.color.setClear(bc.r,bc.g,bc.b,P,c)}function y(){p!==void 0&&(p.geometry.dispose(),p.material.dispose(),p=void 0),m!==void 0&&(m.geometry.dispose(),m.material.dispose(),m=void 0)}return{getClearColor:function(){return h},setClearColor:function(w,P=1){h.set(w),d=P,x(h,d)},getClearAlpha:function(){return d},setClearAlpha:function(w){d=w,x(h,d)},render:b,addToRenderList:N,dispose:y}}function wC(s,e){const i=s.getParameter(s.MAX_VERTEX_ATTRIBS),r={},l=v(null);let c=l,h=!1;function d(X,$,lt,G,et){let Y=!1;const q=g(X,G,lt,$);c!==q&&(c=q,p(c.object)),Y=M(X,G,lt,et),Y&&b(X,G,lt,et),et!==null&&e.update(et,s.ELEMENT_ARRAY_BUFFER),(Y||h)&&(h=!1,U(X,$,lt,G),et!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(et).buffer))}function m(){return s.createVertexArray()}function p(X){return s.bindVertexArray(X)}function S(X){return s.deleteVertexArray(X)}function g(X,$,lt,G){const et=G.wireframe===!0;let Y=r[$.id];Y===void 0&&(Y={},r[$.id]=Y);const q=X.isInstancedMesh===!0?X.id:0;let ct=Y[q];ct===void 0&&(ct={},Y[q]=ct);let at=ct[lt.id];at===void 0&&(at={},ct[lt.id]=at);let ht=at[et];return ht===void 0&&(ht=v(m()),at[et]=ht),ht}function v(X){const $=[],lt=[],G=[];for(let et=0;et<i;et++)$[et]=0,lt[et]=0,G[et]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:$,enabledAttributes:lt,attributeDivisors:G,object:X,attributes:{},index:null}}function M(X,$,lt,G){const et=c.attributes,Y=$.attributes;let q=0;const ct=lt.getAttributes();for(const at in ct)if(ct[at].location>=0){const yt=et[at];let qt=Y[at];if(qt===void 0&&(at==="instanceMatrix"&&X.instanceMatrix&&(qt=X.instanceMatrix),at==="instanceColor"&&X.instanceColor&&(qt=X.instanceColor)),yt===void 0||yt.attribute!==qt||qt&&yt.data!==qt.data)return!0;q++}return c.attributesNum!==q||c.index!==G}function b(X,$,lt,G){const et={},Y=$.attributes;let q=0;const ct=lt.getAttributes();for(const at in ct)if(ct[at].location>=0){let yt=Y[at];yt===void 0&&(at==="instanceMatrix"&&X.instanceMatrix&&(yt=X.instanceMatrix),at==="instanceColor"&&X.instanceColor&&(yt=X.instanceColor));const qt={};qt.attribute=yt,yt&&yt.data&&(qt.data=yt.data),et[at]=qt,q++}c.attributes=et,c.attributesNum=q,c.index=G}function N(){const X=c.newAttributes;for(let $=0,lt=X.length;$<lt;$++)X[$]=0}function x(X){y(X,0)}function y(X,$){const lt=c.newAttributes,G=c.enabledAttributes,et=c.attributeDivisors;lt[X]=1,G[X]===0&&(s.enableVertexAttribArray(X),G[X]=1),et[X]!==$&&(s.vertexAttribDivisor(X,$),et[X]=$)}function w(){const X=c.newAttributes,$=c.enabledAttributes;for(let lt=0,G=$.length;lt<G;lt++)$[lt]!==X[lt]&&(s.disableVertexAttribArray(lt),$[lt]=0)}function P(X,$,lt,G,et,Y,q){q===!0?s.vertexAttribIPointer(X,$,lt,et,Y):s.vertexAttribPointer(X,$,lt,G,et,Y)}function U(X,$,lt,G){N();const et=G.attributes,Y=lt.getAttributes(),q=$.defaultAttributeValues;for(const ct in Y){const at=Y[ct];if(at.location>=0){let ht=et[ct];if(ht===void 0&&(ct==="instanceMatrix"&&X.instanceMatrix&&(ht=X.instanceMatrix),ct==="instanceColor"&&X.instanceColor&&(ht=X.instanceColor)),ht!==void 0){const yt=ht.normalized,qt=ht.itemSize,ee=e.get(ht);if(ee===void 0)continue;const L=ee.buffer,Q=ee.type,xt=ee.bytesPerElement,Et=Q===s.INT||Q===s.UNSIGNED_INT||ht.gpuType===gm;if(ht.isInterleavedBufferAttribute){const Tt=ht.data,Gt=Tt.isInterleavedBuffer===!0?Tt.stride:Tt.itemSize,$t=ht.offset;if(Tt.isInstancedInterleavedBuffer||Tt.isInstancedBufferAttribute){for(let Mt=0;Mt<at.locationSize;Mt++)y(at.location+Mt,Tt.meshPerAttribute);X.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=Tt.meshPerAttribute*Tt.count)}else for(let Mt=0;Mt<at.locationSize;Mt++)x(at.location+Mt);s.bindBuffer(s.ARRAY_BUFFER,L);for(let Mt=0;Mt<at.locationSize;Mt++)P(at.location+Mt,qt/at.locationSize,Q,yt,Gt*xt,($t+qt/at.locationSize*Mt)*xt,Et)}else{if(ht.isInstancedBufferAttribute){for(let Tt=0;Tt<at.locationSize;Tt++)y(at.location+Tt,ht.meshPerAttribute);X.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=ht.meshPerAttribute*ht.count)}else for(let Tt=0;Tt<at.locationSize;Tt++)x(at.location+Tt);s.bindBuffer(s.ARRAY_BUFFER,L);for(let Tt=0;Tt<at.locationSize;Tt++)P(at.location+Tt,qt/at.locationSize,Q,yt,qt*xt,qt/at.locationSize*Tt*xt,Et)}}else if(q!==void 0){const yt=q[ct];if(yt!==void 0)switch(yt.length){case 2:s.vertexAttrib2fv(at.location,yt);break;case 3:s.vertexAttrib3fv(at.location,yt);break;case 4:s.vertexAttrib4fv(at.location,yt);break;default:s.vertexAttrib1fv(at.location,yt)}}}}w()}function z(){J();for(const X in r){const $=r[X];for(const lt in $){const G=$[lt];for(const et in G){const Y=G[et];for(const q in Y)S(Y[q].object),delete Y[q];delete G[et]}}delete r[X]}}function I(X){if(r[X.id]===void 0)return;const $=r[X.id];for(const lt in $){const G=$[lt];for(const et in G){const Y=G[et];for(const q in Y)S(Y[q].object),delete Y[q];delete G[et]}}delete r[X.id]}function E(X){for(const $ in r){const lt=r[$];for(const G in lt){const et=lt[G];if(et[X.id]===void 0)continue;const Y=et[X.id];for(const q in Y)S(Y[q].object),delete Y[q];delete et[X.id]}}}function D(X){for(const $ in r){const lt=r[$],G=X.isInstancedMesh===!0?X.id:0,et=lt[G];if(et!==void 0){for(const Y in et){const q=et[Y];for(const ct in q)S(q[ct].object),delete q[ct];delete et[Y]}delete lt[G],Object.keys(lt).length===0&&delete r[$]}}}function J(){F(),h=!0,c!==l&&(c=l,p(c.object))}function F(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:d,reset:J,resetDefaultState:F,dispose:z,releaseStatesOfGeometry:I,releaseStatesOfObject:D,releaseStatesOfProgram:E,initAttributes:N,enableAttribute:x,disableUnusedAttributes:w}}function DC(s,e,i){let r;function l(m){r=m}function c(m,p){s.drawArrays(r,m,p),i.update(p,r,1)}function h(m,p,S){S!==0&&(s.drawArraysInstanced(r,m,p,S),i.update(p,r,S))}function d(m,p,S){if(S===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(r,m,0,p,0,S);let v=0;for(let M=0;M<S;M++)v+=p[M];i.update(v,r,1)}this.setMode=l,this.render=c,this.renderInstances=h,this.renderMultiDraw=d}function LC(s,e,i,r){let l;function c(){if(l!==void 0)return l;if(e.has("EXT_texture_filter_anisotropic")===!0){const E=e.get("EXT_texture_filter_anisotropic");l=s.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else l=0;return l}function h(E){return!(E!==oa&&r.convert(E)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function d(E){const D=E===ca&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(E!==Di&&E!==sa&&!D&&r.convert(E)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function m(E){if(E==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let p=i.precision!==void 0?i.precision:"highp";const S=m(p);S!==p&&(fe("WebGLRenderer:",p,"not supported, using",S,"instead."),p=S);const g=i.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),v=i.logarithmicDepthBuffer===!0&&g===!1;i.reversedDepthBuffer===!0&&g===!1&&fe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),i.logarithmicDepthBuffer===!0&&g===!0&&fe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const M=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),b=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),N=s.getParameter(s.MAX_TEXTURE_SIZE),x=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),y=s.getParameter(s.MAX_VERTEX_ATTRIBS),w=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),P=s.getParameter(s.MAX_VARYING_VECTORS),U=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),z=s.getParameter(s.MAX_SAMPLES),I=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:c,getMaxPrecision:m,textureFormatReadable:h,textureTypeReadable:d,precision:p,logarithmicDepthBuffer:v,reversedDepthBuffer:g,maxTextures:M,maxVertexTextures:b,maxTextureSize:N,maxCubemapSize:x,maxAttributes:y,maxVertexUniforms:w,maxVaryings:P,maxFragmentUniforms:U,maxSamples:z,samples:I}}function UC(s){const e=this;let i=null,r=0,l=!1,c=!1;const h=new vr,d=new he,m={value:null,needsUpdate:!1};this.uniform=m,this.numPlanes=0,this.numIntersection=0,this.init=function(g,v){const M=g.length!==0||v||r!==0||l;return l=v,r=g.length,M},this.beginShadows=function(){c=!0,S(null)},this.endShadows=function(){c=!1},this.setGlobalState=function(g,v){i=S(g,v,0)},this.setState=function(g,v,M){const b=g.clippingPlanes,N=g.clipIntersection,x=g.clipShadows,y=s.get(g);if(!l||b===null||b.length===0||c&&!x)c?S(null):p();else{const w=c?0:r,P=w*4;let U=y.clippingState||null;m.value=U,U=S(b,v,P,M);for(let z=0;z!==P;++z)U[z]=i[z];y.clippingState=U,this.numIntersection=N?this.numPlanes:0,this.numPlanes+=w}};function p(){m.value!==i&&(m.value=i,m.needsUpdate=r>0),e.numPlanes=r,e.numIntersection=0}function S(g,v,M,b){const N=g!==null?g.length:0;let x=null;if(N!==0){if(x=m.value,b!==!0||x===null){const y=M+N*4,w=v.matrixWorldInverse;d.getNormalMatrix(w),(x===null||x.length<y)&&(x=new Float32Array(y));for(let P=0,U=M;P!==N;++P,U+=4)h.copy(g[P]).applyMatrix4(w,d),h.normal.toArray(x,U),x[U+3]=h.constant}m.value=x,m.needsUpdate=!0}return e.numPlanes=N,e.numIntersection=0,x}}class Am extends la{constructor(e=1,i={}){super(e,e,i),this.isWebGLCubeRenderTarget=!0;const r={width:e,height:e,depth:1},l=[r,r,r,r,r,r];this.texture=new ay(l),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,i){this.texture.type=i.type,this.texture.colorSpace=i.colorSpace,this.texture.generateMipmaps=i.generateMipmaps,this.texture.minFilter=i.minFilter,this.texture.magFilter=i.magFilter;const r={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},l=new Ol(5,5,5),c=new br({name:"CubemapFromEquirect",uniforms:xo(r.uniforms),vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,side:ai,blending:fo});c.uniforms.tEquirect.value=i;const h=new Tr(l,c),d=i.minFilter;return i.minFilter===yr&&(i.minFilter=ii),new rm(1,10,this).update(e,h),i.minFilter=d,h.geometry.dispose(),h.material.dispose(),this}clear(e,i=!0,r=!0,l=!0){const c=e.getRenderTarget();for(let h=0;h<6;h++)e.setRenderTarget(this,h),e.clear(i,r,l);e.setRenderTarget(c)}}const Ax=256,OC=3,PC=20,hy=256,dy=16,IC=3,zC=new ft,BC=new Ve;class Wc{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new rm(1,10,null),this._boxMesh=new Tr(new Ol(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,i=0,r=.1,l=100,c={}){const{size:h=256,position:d=zC}=c,m=this._renderer;this._setSize(h);const p=this._allocateTarget(),S=this._getSourceTarget(!0);i>0&&(S.texture.mipmapsAutoUpdate=!1);const g=m.autoClear,v=m.autoClearColor,M=m.autoClearDepth,b=m.autoClearStencil,N=e.background;m.autoClear=!0,m.autoClearColor=!0,m.autoClearDepth=!0,m.autoClearStencil=!0,N===null&&(e.background=m.getClearColor(BC));const x=new rm(r,l,S);return x.position.copy(d),x.update(m,e),m.autoClear=g,m.autoClearColor=v,m.autoClearDepth=M,m.autoClearStencil=b,e.background=N,i>0&&(S.texture.mipmapsAutoUpdate=!0,this._blur(p,i)),this._applyPMREM(p),p}fromEquirectangular(e,i=null){return this._fromTexture(e,i)}fromCubemap(e,i=null){return this._fromTexture(e,i)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Nx(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Cx(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,i){return i>0?1-Math.sqrt(1-e/i):0}_setSize(e){this._cubeSize=Math.max(Ax,f1(e))}_fromTexture(e,i){e.mapping===go||e.mapping===wl?this._setSize(e.image.length===0?Ax:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const r=i||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(r),r}_allocateTarget(){const e=this._cubeSize,i=Rx(e,!1,!1),r=Math.log2(e)-OC;for(let l=0;l<=r;l++)i.texture.mipmaps.push({width:e>>l,height:e>>l});return i.texture.name="PMREM",i.texture.isPMREMTexture=!0,i}_getSourceTarget(e=!1){const i=this._cubeSize,r=this._sourceTarget;return(r===null||r.width!==i||e&&r.depthBuffer===!1)&&(r!==null&&r.dispose(),this._sourceTarget=Rx(i,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,i,r){const l=this._boxMesh,c=this._cubeCamera;l.material=r,c.renderTarget=e,c.activeMipmapLevel=i;const h=e.width>>i;e.viewport.set(0,0,h,h),c.update(this._renderer,l),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let i;e.mapping===go||e.mapping===wl?(this._cubemapMaterial===null&&(this._cubemapMaterial=Nx()),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Cx()),i=this._equirectMaterial),i.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,i)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=FC(),this._integrationMaterial=HC());const i=this._cubeSize,r=e.texture.mipmaps.length-1,l=this._ggxMaterial.uniforms;l.envMap.value=this._sourceTarget.texture;const c=this._integrationMaterial.uniforms;c.envMap.value=this._sourceTarget.texture,c.sourceLod.value=Math.log2(i/dy);for(let h=0;h<=r;h++){const d=Wc.lodToRoughness(h,r);if(h>r-IC)c.roughness.value=d,this._renderCube(e,h,this._integrationMaterial);else{const m=d>0?Math.log2(i)+.5*Math.log2(6/(hy*Math.pow(d,4)))+.5:0;l.roughness.value=d,l.lodBias.value=m,this._renderCube(e,h,this._ggxMaterial)}}}_blur(e,i){this._blurMaterial===null&&(this._blurMaterial=GC());const r=this._blurMaterial,l=r.uniforms,c=this._sourceTarget;l.sigma.value=Math.min(i,Math.PI)/Math.SQRT2,l.envMap.value=c.texture,this._renderCube(e,0,r),l.envMap.value=e.texture,this._renderCube(c,0,r)}}function Rx(s,e,i){return new Am(s,{minFilter:yr,generateMipmaps:e,type:ca,colorSpace:Gc,depthBuffer:i})}function Il(s,e,i){return new br({name:s,uniforms:e,vertexShader:Se.cube_vert,fragmentShader:i,side:ai,blending:fo,depthTest:!1,depthWrite:!1})}function FC(){return Il("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${hy}u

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
	`)}function HC(){return Il("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:dy}},`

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
	`)}function GC(){return Il("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${PC}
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
	`)}function Cx(){return Il("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Nx(){return Il("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function VC(s){let e=new WeakMap,i=new WeakMap,r=null;function l(v,M=!1){return v==null?null:M?h(v):c(v)}function c(v){if(v&&v.isTexture){const M=v.mapping;if(M===Id||M===zd)if(e.has(v)){const b=e.get(v).texture;return d(b,v.mapping)}else{const b=v.image;if(b&&b.height>0){const N=new Am(b.height);return N.fromEquirectangularTexture(s,v),e.set(v,N),v.addEventListener("dispose",p),d(N.texture,v.mapping)}else return null}}return v}function h(v){if(v&&v.isTexture&&v.isPMREMTexture!==!0){const M=v.mapping,b=M===Id||M===zd,N=M===go||M===wl;if(b||N){let x=i.get(v);const y=x!==void 0?x.texture.pmremVersion:0;if(v.isRenderTargetTexture&&v.pmremVersion!==y)return r===null&&(r=new Wc(s)),x=b?r.fromEquirectangular(v,x):r.fromCubemap(v,x),x.texture.pmremVersion=v.pmremVersion,i.set(v,x),x.texture;if(x!==void 0)return x.texture;{const w=v.image;return b&&w&&w.height>0||N&&w&&m(w)?(r===null&&(r=new Wc(s)),x=b?r.fromEquirectangular(v):r.fromCubemap(v),x.texture.pmremVersion=v.pmremVersion,i.set(v,x),v.addEventListener("dispose",S),x.texture):null}}}return v}function d(v,M){return M===Id?v.mapping=go:M===zd&&(v.mapping=wl),v}function m(v){let M=0;const b=6;for(let N=0;N<b;N++)v[N]!==void 0&&M++;return M===b}function p(v){const M=v.target;M.removeEventListener("dispose",p);const b=e.get(M);b!==void 0&&(e.delete(M),b.dispose())}function S(v){const M=v.target;M.removeEventListener("dispose",S);const b=i.get(M);b!==void 0&&(i.delete(M),b.dispose())}function g(){e=new WeakMap,i=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:l,dispose:g}}function kC(s){const e={};function i(r){if(e[r]!==void 0)return e[r];const l=s.getExtension(r);return e[r]=l,l}return{has:function(r){return i(r)!==null},init:function(){i("EXT_color_buffer_float"),i("WEBGL_clip_cull_distance"),i("OES_texture_float_linear"),i("EXT_color_buffer_half_float"),i("WEBGL_multisampled_render_to_texture"),i("WEBGL_render_shared_exponent")},get:function(r){const l=i(r);return l===null&&Lc("WebGLRenderer: "+r+" extension not supported."),l}}}function XC(s,e,i,r){const l={},c=new WeakMap,h=new FinalizationRegistry(b=>delete l[b]);function d(b){m(b.target)}function m(b){b.index!==null&&e.remove(b.index);for(const x in b.attributes)e.remove(b.attributes[x]);b.removeEventListener("dispose",d),delete l[b.id],h.unregister(b);const N=c.get(b);N&&(e.remove(N),c.delete(b)),r.releaseStatesOfGeometry(b),b.isInstancedBufferGeometry===!0&&delete b._maxInstanceCount,i.memory.geometries--}function p(b,N){return l[N.id]!==void 0||(N.addEventListener("dispose",d),l[N.id]=new WeakRef(N),h.register(N,N.id,N),i.memory.geometries++),N}function S(b){const N=b.attributes;for(const x in N)e.update(N[x],s.ARRAY_BUFFER)}function g(b){const N=b.index,x=b.attributes.position;let y=0;if(x===void 0)return;const w=N!==null?N.array.length:x.array.length/3-1,P=x.count>=65535?iy:ny,U=new P(Math.ceil(w/3)*6,1),z=U.array;if(N!==null){const E=N.array;y=N.version;for(let D=0,J=0;D<w;D+=3){const F=E[D+0],X=E[D+1],$=E[D+2];z[J++]=F,z[J++]=X,z[J++]=X,z[J++]=$,z[J++]=$,z[J++]=F}}else{y=x.version;for(let E=0,D=0;E<w;E+=3){const J=E+0,F=E+1,X=E+2;z[D++]=J,z[D++]=F,z[D++]=F,z[D++]=X,z[D++]=X,z[D++]=J}}U.version=y;const I=c.get(b);I&&e.remove(I),c.set(b,U)}function v(b){const N=c.get(b);if(N){const x=b.index;x!==null&&N.version<x.version&&g(b)}else g(b);return c.get(b)}function M(){for(const b in l){const N=l[b].deref();N!==void 0&&m(N)}}return{get:p,update:S,getWireframeAttribute:v,dispose:M}}function qC(s,e,i){let r;function l(g){r=g}let c,h;function d(g){c=g.type,h=g.bytesPerElement}function m(g,v){s.drawElements(r,v,c,g*h),i.update(v,r,1)}function p(g,v,M){M!==0&&(s.drawElementsInstanced(r,v,c,g*h,M),i.update(v,r,M))}function S(g,v,M){if(M===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(r,v,0,c,g,0,M);let N=0;for(let x=0;x<M;x++)N+=v[x];i.update(N,r,1)}this.setMode=l,this.setIndex=d,this.render=m,this.renderInstances=p,this.renderMultiDraw=S}function WC(s){const e={geometries:0,textures:0},i={frame:0,calls:0,triangles:0,points:0,lines:0};function r(c,h,d){switch(i.calls++,h){case s.TRIANGLES:i.triangles+=d*(c/3);break;case s.LINES:i.lines+=d*(c/2);break;case s.LINE_STRIP:i.lines+=d*(c-1);break;case s.LINE_LOOP:i.lines+=d*c;break;case s.POINTS:i.points+=d*c;break;default:Fe("WebGLInfo: Unknown draw mode:",h);break}}function l(){i.calls=0,i.triangles=0,i.points=0,i.lines=0}return{memory:e,render:i,programs:null,autoReset:!0,reset:l,update:r}}function YC(s,e,i){const r=new WeakMap,l=new hn;function c(h,d,m){const p=h.morphTargetInfluences,S=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,g=S!==void 0?S.length:0;let v=r.get(d);if(v===void 0||v.count!==g){let F=function(){D.dispose(),r.delete(d),d.removeEventListener("dispose",F)};var M=F;v!==void 0&&v.texture.dispose();const b=d.morphAttributes.position!==void 0,N=d.morphAttributes.normal!==void 0,x=d.morphAttributes.color!==void 0,y=d.morphAttributes.position||[],w=d.morphAttributes.normal||[],P=d.morphAttributes.color||[];let U=0;b===!0&&(U=1),N===!0&&(U=2),x===!0&&(U=3);let z=d.attributes.position.count*U,I=1;z>e.maxTextureSize&&(I=Math.ceil(z/e.maxTextureSize),z=e.maxTextureSize);const E=new Float32Array(z*I*4*g),D=new $S(E,z,I,g);D.type=sa,D.needsUpdate=!0;const J=U*4;for(let X=0;X<g;X++){const $=y[X],lt=w[X],G=P[X],et=z*I*4*X;for(let Y=0;Y<$.count;Y++){const q=Y*J;b===!0&&(l.fromBufferAttribute($,Y),E[et+q+0]=l.x,E[et+q+1]=l.y,E[et+q+2]=l.z,E[et+q+3]=0),N===!0&&(l.fromBufferAttribute(lt,Y),E[et+q+4]=l.x,E[et+q+5]=l.y,E[et+q+6]=l.z,E[et+q+7]=0),x===!0&&(l.fromBufferAttribute(G,Y),E[et+q+8]=l.x,E[et+q+9]=l.y,E[et+q+10]=l.z,E[et+q+11]=G.itemSize===4?l.w:1)}}v={count:g,texture:D,size:new Pe(z,I)},r.set(d,v),d.addEventListener("dispose",F)}if(h.isInstancedMesh===!0&&h.morphTexture!==null)m.getUniforms().setValue(s,"morphTexture",h.morphTexture,i);else{let b=0;for(let x=0;x<p.length;x++)b+=p[x];const N=d.morphTargetsRelative?1:1-b;m.getUniforms().setValue(s,"morphTargetBaseInfluence",N),m.getUniforms().setValue(s,"morphTargetInfluences",p)}m.getUniforms().setValue(s,"morphTargetsTexture",v.texture,i),m.getUniforms().setValue(s,"morphTargetsTextureSize",v.size)}return{update:c}}function jC(s,e,i,r,l){let c=new WeakMap;function h(p){const S=l.render.frame,g=p.geometry,v=e.get(p,g);if(c.get(v)!==S&&(e.update(v),c.set(v,S)),p.isInstancedMesh&&(p.hasEventListener("dispose",m)===!1&&p.addEventListener("dispose",m),c.get(p)!==S&&(i.update(p.instanceMatrix,s.ARRAY_BUFFER),p.instanceColor!==null&&i.update(p.instanceColor,s.ARRAY_BUFFER),c.set(p,S))),p.isSkinnedMesh){const M=p.skeleton;c.get(M)!==S&&(M.update(),c.set(M,S))}return v}function d(){c=new WeakMap}function m(p){const S=p.target;S.removeEventListener("dispose",m),r.releaseStatesOfObject(S),i.remove(S.instanceMatrix),S.instanceColor!==null&&i.remove(S.instanceColor)}return{update:h,dispose:d}}const KC={[OS]:"LINEAR_TONE_MAPPING",[PS]:"REINHARD_TONE_MAPPING",[IS]:"CINEON_TONE_MAPPING",[zS]:"ACES_FILMIC_TONE_MAPPING",[FS]:"AGX_TONE_MAPPING",[HS]:"NEUTRAL_TONE_MAPPING",[BS]:"CUSTOM_TONE_MAPPING"};function ZC(s,e,i,r,l,c){const h=new la(e,i,{type:s,depthBuffer:l,stencilBuffer:c,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let d=null,m=null,p=null;const S=new rs;S.setAttribute("position",new Ia([-1,3,0,-1,-1,0,3,-1,0],3)),S.setAttribute("uv",new Ia([0,2,0,0,2,0],2));const g=new k1({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),v=new Tr(S,g),M=new uy(-1,1,1,-1,0,1);let b=null,N=null,x=!1,y,w=null,P=[],U=!1;this.setSize=function(z,I){h.setSize(z,I),d!==null&&d.setSize(z,I),m!==null&&m.setSize(z,I);for(let E=0;E<P.length;E++){const D=P[E];D.setSize&&D.setSize(z,I)}},this.setEffects=function(z){P=z,U=P.length>0&&P[0].isRenderPass===!0;const I=h.width,E=h.height;P.length>0&&d===null&&(d=new la(I,E,{type:ca,depthBuffer:!1,stencilBuffer:!1}),m=new la(I,E,{type:ca,depthBuffer:!1,stencilBuffer:!1}));const D=l===!0&&P.some(J=>J.needsDepthTexture===!0);D!==(h.depthTexture!==null)&&(D===!0&&p===null&&(p=new vo(I,E),c===!0&&(p.format=Mr,p.type=_o)),h.dispose(),h.depthTexture=D?p:null,h.resolveDepthBuffer=D,h.storeMultisampledDepthBuffer=D);for(let J=0;J<P.length;J++){const F=P[J];F.setSize&&F.setSize(I,E),D&&F.needsDepthTexture===!0&&F.setDepthTexture&&F.setDepthTexture(p)}},this.begin=function(z,I){if(x||z.toneMapping===Oa&&P.length===0)return!1;if(w=I,I!==null){const E=I.width,D=I.height;(h.width!==E||h.height!==D)&&this.setSize(E,D)}return U===!1&&z.setRenderTarget(h),y=z.toneMapping,z.toneMapping=Oa,!0},this.hasRenderPass=function(){return U},this.end=function(z,I){z.toneMapping=y,x=!0;let E=h,D=d;for(let J=0;J<P.length;J++){const F=P[J];F.enabled!==!1&&(F.render(z,D,E,I),F.needsSwap!==!1&&(E=D,D=D===d?m:d))}if(b!==z.outputColorSpace||N!==z.toneMapping){b=z.outputColorSpace,N=z.toneMapping,g.defines={},we.getTransfer(b)===Ye&&(g.defines.SRGB_TRANSFER="");const J=KC[N];J&&(g.defines[J]=""),g.needsUpdate=!0}g.uniforms.tDiffuse.value=E.texture,z.setRenderTarget(w),z.render(v,M),w=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){h.dispose(),d!==null&&d.dispose(),m!==null&&m.dispose(),S.dispose(),g.dispose()}}const py=new Kn,my=new vo(1,1),gy=new ry(1),_y=new $S,vy=new x1,xy=new ay,wx=[],Dx=[],Lx=new Float32Array(16),Ux=new Float32Array(9),Ox=new Float32Array(4);function yo(s,e,i){const r=s[0];if(r<=0||r>0)return s;const l=e*i;let c=wx[l];if(c===void 0&&(c=new Float32Array(l),wx[l]=c),e!==0){r.toArray(c,0);for(let h=1,d=0;h!==e;++h)d+=i,s[h].toArray(c,d)}return c}function An(s,e){if(s.length!==e.length)return!1;for(let i=0,r=s.length;i<r;i++)if(s[i]!==e[i])return!1;return!0}function Rn(s,e){for(let i=0,r=e.length;i<r;i++)s[i]=e[i]}function Zc(s,e){let i=Dx[e];i===void 0&&(i=new Int32Array(e),Dx[e]=i);for(let r=0;r!==e;++r)i[r]=s.allocateTextureUnit();return i}function QC(s,e){const i=this.cache;i[0]!==e&&(s.uniform1f(this.addr,e),i[0]=e)}function JC(s,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(An(i,e))return;s.uniform2fv(this.addr,e),Rn(i,e)}}function $C(s,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else if(e.r!==void 0)(i[0]!==e.r||i[1]!==e.g||i[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),i[0]=e.r,i[1]=e.g,i[2]=e.b);else{if(An(i,e))return;s.uniform3fv(this.addr,e),Rn(i,e)}}function t3(s,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(An(i,e))return;s.uniform4fv(this.addr,e),Rn(i,e)}}function e3(s,e){const i=this.cache,r=e.elements;if(r===void 0){if(An(i,e))return;s.uniformMatrix2fv(this.addr,!1,e),Rn(i,e)}else{if(An(i,r))return;Ox.set(r),s.uniformMatrix2fv(this.addr,!1,Ox),Rn(i,r)}}function n3(s,e){const i=this.cache,r=e.elements;if(r===void 0){if(An(i,e))return;s.uniformMatrix3fv(this.addr,!1,e),Rn(i,e)}else{if(An(i,r))return;Ux.set(r),s.uniformMatrix3fv(this.addr,!1,Ux),Rn(i,r)}}function i3(s,e){const i=this.cache,r=e.elements;if(r===void 0){if(An(i,e))return;s.uniformMatrix4fv(this.addr,!1,e),Rn(i,e)}else{if(An(i,r))return;Lx.set(r),s.uniformMatrix4fv(this.addr,!1,Lx),Rn(i,r)}}function a3(s,e){const i=this.cache;i[0]!==e&&(s.uniform1i(this.addr,e),i[0]=e)}function r3(s,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(An(i,e))return;s.uniform2iv(this.addr,e),Rn(i,e)}}function s3(s,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(An(i,e))return;s.uniform3iv(this.addr,e),Rn(i,e)}}function o3(s,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(An(i,e))return;s.uniform4iv(this.addr,e),Rn(i,e)}}function l3(s,e){const i=this.cache;i[0]!==e&&(s.uniform1ui(this.addr,e),i[0]=e)}function u3(s,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(An(i,e))return;s.uniform2uiv(this.addr,e),Rn(i,e)}}function c3(s,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(An(i,e))return;s.uniform3uiv(this.addr,e),Rn(i,e)}}function f3(s,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(An(i,e))return;s.uniform4uiv(this.addr,e),Rn(i,e)}}function Qc(s){return s.version===0&&(s.compareFunction=QS,s.needsUpdate=!0),s}function h3(s,e,i){const r=this.cache,l=i.allocateTextureUnit();r[0]!==l&&(s.uniform1i(this.addr,l),r[0]=l);let c;this.type===s.SAMPLER_2D_SHADOW?c=Qc(my):c=py,i.setTexture2D(e||c,l)}function d3(s,e,i){const r=this.cache,l=i.allocateTextureUnit();r[0]!==l&&(s.uniform1i(this.addr,l),r[0]=l),i.setTexture3D(e||vy,l)}function p3(s,e,i){const r=this.cache,l=i.allocateTextureUnit();r[0]!==l&&(s.uniform1i(this.addr,l),r[0]=l);let c;this.type===s.SAMPLER_CUBE_SHADOW?c=Qc(gy):c=xy,i.setTextureCube(e||c,l)}function m3(s,e,i){const r=this.cache,l=i.allocateTextureUnit();r[0]!==l&&(s.uniform1i(this.addr,l),r[0]=l),i.setTexture2DArray(e||_y,l)}function g3(s){switch(s){case 5126:return QC;case 35664:return JC;case 35665:return $C;case 35666:return t3;case 35674:return e3;case 35675:return n3;case 35676:return i3;case 5124:case 35670:return a3;case 35667:case 35671:return r3;case 35668:case 35672:return s3;case 35669:case 35673:return o3;case 5125:return l3;case 36294:return u3;case 36295:return c3;case 36296:return f3;case 35678:case 36198:case 36298:case 36306:case 35682:return h3;case 35679:case 36299:case 36307:return d3;case 35680:case 36300:case 36308:case 36293:return p3;case 36289:case 36303:case 36311:case 36292:return m3}}function _3(s,e){s.uniform1fv(this.addr,e)}function v3(s,e){const i=yo(e,this.size,2);s.uniform2fv(this.addr,i)}function x3(s,e){const i=yo(e,this.size,3);s.uniform3fv(this.addr,i)}function S3(s,e){const i=yo(e,this.size,4);s.uniform4fv(this.addr,i)}function y3(s,e){const i=yo(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,i)}function M3(s,e){const i=yo(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,i)}function E3(s,e){const i=yo(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,i)}function T3(s,e){s.uniform1iv(this.addr,e)}function b3(s,e){s.uniform2iv(this.addr,e)}function A3(s,e){s.uniform3iv(this.addr,e)}function R3(s,e){s.uniform4iv(this.addr,e)}function C3(s,e){s.uniform1uiv(this.addr,e)}function N3(s,e){s.uniform2uiv(this.addr,e)}function w3(s,e){s.uniform3uiv(this.addr,e)}function D3(s,e){s.uniform4uiv(this.addr,e)}function L3(s,e,i){const r=this.cache,l=e.length,c=Zc(i,l);An(r,c)||(s.uniform1iv(this.addr,c),Rn(r,c));let h;this.type===s.SAMPLER_2D_SHADOW?h=Qc(my):h=py;for(let d=0;d!==l;++d)i.setTexture2D(e[d]||h,c[d])}function U3(s,e,i){const r=this.cache,l=e.length,c=Zc(i,l);An(r,c)||(s.uniform1iv(this.addr,c),Rn(r,c));for(let h=0;h!==l;++h)i.setTexture3D(e[h]||vy,c[h])}function O3(s,e,i){const r=this.cache,l=e.length,c=Zc(i,l);An(r,c)||(s.uniform1iv(this.addr,c),Rn(r,c));let h;this.type===s.SAMPLER_CUBE_SHADOW?h=Qc(gy):h=xy;for(let d=0;d!==l;++d)i.setTextureCube(e[d]||h,c[d])}function P3(s,e,i){const r=this.cache,l=e.length,c=Zc(i,l);An(r,c)||(s.uniform1iv(this.addr,c),Rn(r,c));for(let h=0;h!==l;++h)i.setTexture2DArray(e[h]||_y,c[h])}function I3(s){switch(s){case 5126:return _3;case 35664:return v3;case 35665:return x3;case 35666:return S3;case 35674:return y3;case 35675:return M3;case 35676:return E3;case 5124:case 35670:return T3;case 35667:case 35671:return b3;case 35668:case 35672:return A3;case 35669:case 35673:return R3;case 5125:return C3;case 36294:return N3;case 36295:return w3;case 36296:return D3;case 35678:case 36198:case 36298:case 36306:case 35682:return L3;case 35679:case 36299:case 36307:return U3;case 35680:case 36300:case 36308:case 36293:return O3;case 36289:case 36303:case 36311:case 36292:return P3}}class z3{constructor(e,i,r){this.id=e,this.addr=r,this.cache=[],this.type=i.type,this.setValue=g3(i.type)}}class B3{constructor(e,i,r){this.id=e,this.addr=r,this.cache=[],this.type=i.type,this.size=i.size,this.setValue=I3(i.type)}}class F3{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,i,r){const l=this.seq;for(let c=0,h=l.length;c!==h;++c){const d=l[c];d.setValue(e,i[d.id],r)}}}const lp=/(\w+)(\])?(\[|\.)?/g;function Px(s,e){s.seq.push(e),s.map[e.id]=e}function H3(s,e,i){const r=s.name,l=r.length;for(lp.lastIndex=0;;){const c=lp.exec(r),h=lp.lastIndex;let d=c[1];const m=c[2]==="]",p=c[3];if(m&&(d=d|0),p===void 0||p==="["&&h+2===l){Px(i,p===void 0?new z3(d,s,e):new B3(d,s,e));break}else{let g=i.map[d];g===void 0&&(g=new F3(d),Px(i,g)),i=g}}}class Uc{constructor(e,i){this.seq=[],this.map={};const r=e.getProgramParameter(i,e.ACTIVE_UNIFORMS);for(let h=0;h<r;++h){const d=e.getActiveUniform(i,h),m=e.getUniformLocation(i,d.name);H3(d,m,this)}const l=[],c=[];for(const h of this.seq)h.type===e.SAMPLER_2D_SHADOW||h.type===e.SAMPLER_CUBE_SHADOW||h.type===e.SAMPLER_2D_ARRAY_SHADOW?l.push(h):c.push(h);l.length>0&&(this.seq=l.concat(c))}setValue(e,i,r,l){const c=this.map[i];c!==void 0&&c.setValue(e,r,l)}setOptional(e,i,r){const l=i[r];l!==void 0&&this.setValue(e,r,l)}static upload(e,i,r,l){for(let c=0,h=i.length;c!==h;++c){const d=i[c],m=r[d.id];m.needsUpdate!==!1&&d.setValue(e,m.value,l)}}static seqWithValue(e,i){const r=[];for(let l=0,c=e.length;l!==c;++l){const h=e[l];h.id in i&&r.push(h)}return r}}function Ix(s,e,i){const r=s.createShader(e);return s.shaderSource(r,i),s.compileShader(r),r}const G3=37297;let V3=0;function k3(s,e){const i=s.split(`
`),r=[],l=Math.max(e-6,0),c=Math.min(e+6,i.length);for(let h=l;h<c;h++){const d=h+1;r.push(`${d===e?">":" "} ${d}: ${i[h]}`)}return r.join(`
`)}const zx=new he;function X3(s){we._getMatrix(zx,we.workingColorSpace,s);const e=`mat3( ${zx.elements.map(i=>i.toFixed(4))} )`;switch(we.getTransfer(s)){case Vc:return[e,"LinearTransferOETF"];case Ye:return[e,"sRGBTransferOETF"];default:return fe("WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function Bx(s,e,i){const r=s.getShaderParameter(e,s.COMPILE_STATUS),c=(s.getShaderInfoLog(e)||"").trim();if(r&&c==="")return"";const h=/ERROR: 0:(\d+)/.exec(c);if(h){const d=parseInt(h[1]);return i.toUpperCase()+`

`+c+`

`+k3(s.getShaderSource(e),d)}else return c}function q3(s,e){const i=X3(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${i[1]}( vec4( ${i[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const W3={[OS]:"Linear",[PS]:"Reinhard",[IS]:"Cineon",[zS]:"ACESFilmic",[FS]:"AgX",[HS]:"Neutral",[BS]:"Custom"};function Y3(s,e){const i=W3[e];return i===void 0?(fe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+i+"ToneMapping( color ); }"}const Ac=new ft;function j3(){we.getLuminanceCoefficients(Ac);const s=Ac.x.toFixed(4),e=Ac.y.toFixed(4),i=Ac.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${i} );`,"	return dot( weights, rgb );","}"].join(`
`)}function K3(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Tl).join(`
`)}function Z3(s){const e=[];for(const i in s){const r=s[i];r!==!1&&e.push("#define "+i+" "+r)}return e.join(`
`)}function Q3(s,e){const i={},r=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let l=0;l<r;l++){const c=s.getActiveAttrib(e,l),h=c.name;let d=1;c.type===s.FLOAT_MAT2&&(d=2),c.type===s.FLOAT_MAT3&&(d=3),c.type===s.FLOAT_MAT4&&(d=4),i[h]={type:c.type,location:s.getAttribLocation(e,h),locationSize:d}}return i}function Tl(s){return s!==""}function Fx(s,e){const i=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,i).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Hx(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const J3=/^[ \t]*#include +<([\w\d./]+)>/gm;function sm(s){return s.replace(J3,$3)}function $3(s,e){const i=Se[e];if(i===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return sm(i)}const tN=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Gx(s){return s.replace(tN,eN)}function eN(s,e,i,r){let l="";for(let c=parseInt(e);c<parseInt(i);c++)l+=r.replace(/\[\s*i\s*\]/g,"[ "+c+" ]").replace(/UNROLLED_LOOP_INDEX/g,c);return l}function Vx(s){let e=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const nN={[Rc]:"SHADOWMAP_TYPE_PCF",[El]:"SHADOWMAP_TYPE_VSM"};function iN(s){return nN[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const aN={[wl]:"ENVMAP_MODE_REFRACTION"};function rN(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":aN[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}const sN={[US]:"ENVMAP_BLENDING_MULTIPLY",[jb]:"ENVMAP_BLENDING_MIX",[Kb]:"ENVMAP_BLENDING_ADD"};function oN(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":sN[s.combine]||"ENVMAP_BLENDING_NONE"}function lN(s,e,i,r){const l=s.getContext(),c=i.defines;let h=i.vertexShader,d=i.fragmentShader;const m=iN(i),p=i.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",S=rN(i),g=oN(i),v=K3(i),M=Z3(c),b=l.createProgram();let N,x,y=i.glslVersion?"#version "+i.glslVersion+`
`:"";i.isRawShaderMaterial?(N=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M].filter(Tl).join(`
`),N.length>0&&(N+=`
`),x=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M].filter(Tl).join(`
`),x.length>0&&(x+=`
`)):(N=[Vx(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M,i.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",i.batching?"#define USE_BATCHING":"",i.batchingColor?"#define USE_BATCHING_COLOR":"",i.instancing?"#define USE_INSTANCING":"",i.instancingColor?"#define USE_INSTANCING_COLOR":"",i.instancingMorph?"#define USE_INSTANCING_MORPH":"",i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.map?"#define USE_MAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+S:"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.displacementMap?"#define USE_DISPLACEMENTMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.mapUv?"#define MAP_UV "+i.mapUv:"",i.alphaMapUv?"#define ALPHAMAP_UV "+i.alphaMapUv:"",i.lightMapUv?"#define LIGHTMAP_UV "+i.lightMapUv:"",i.aoMapUv?"#define AOMAP_UV "+i.aoMapUv:"",i.emissiveMapUv?"#define EMISSIVEMAP_UV "+i.emissiveMapUv:"",i.bumpMapUv?"#define BUMPMAP_UV "+i.bumpMapUv:"",i.normalMapUv?"#define NORMALMAP_UV "+i.normalMapUv:"",i.displacementMapUv?"#define DISPLACEMENTMAP_UV "+i.displacementMapUv:"",i.metalnessMapUv?"#define METALNESSMAP_UV "+i.metalnessMapUv:"",i.roughnessMapUv?"#define ROUGHNESSMAP_UV "+i.roughnessMapUv:"",i.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+i.anisotropyMapUv:"",i.clearcoatMapUv?"#define CLEARCOATMAP_UV "+i.clearcoatMapUv:"",i.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+i.clearcoatNormalMapUv:"",i.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+i.clearcoatRoughnessMapUv:"",i.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+i.diffuseRoughnessMapUv:"",i.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+i.iridescenceMapUv:"",i.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+i.iridescenceThicknessMapUv:"",i.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+i.sheenColorMapUv:"",i.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+i.sheenRoughnessMapUv:"",i.specularMapUv?"#define SPECULARMAP_UV "+i.specularMapUv:"",i.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+i.specularColorMapUv:"",i.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+i.specularIntensityMapUv:"",i.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+i.transmissionMapUv:"",i.thicknessMapUv?"#define THICKNESSMAP_UV "+i.thicknessMapUv:"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexNormals?"#define HAS_NORMAL":"",i.vertexColors?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.flatShading?"#define FLAT_SHADED":"",i.skinning?"#define USE_SKINNING":"",i.morphTargets?"#define USE_MORPHTARGETS":"",i.morphNormals&&i.flatShading===!1?"#define USE_MORPHNORMALS":"",i.morphColors?"#define USE_MORPHCOLORS":"",i.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+i.morphTextureStride:"",i.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+i.morphTargetsCount:"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+m:"",i.sizeAttenuation?"#define USE_SIZEATTENUATION":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",i.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Tl).join(`
`),x=[Vx(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,M,i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",i.map?"#define USE_MAP":"",i.matcap?"#define USE_MATCAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+p:"",i.envMap?"#define "+S:"",i.envMap?"#define "+g:"",i.envMapPMREM?"#define ENVMAP_MAX_LOD "+i.envMapMaxLod+".0":"",i.envMapPMREM?"#define ENVMAP_SIZE "+i.envMapSize+".0":"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoat?"#define USE_CLEARCOAT":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",i.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",i.dispersion?"#define USE_DISPERSION":"",i.retroreflection?"#define USE_RETROREFLECTION":"",i.iridescence?"#define USE_IRIDESCENCE":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaTest?"#define USE_ALPHATEST":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.sheen?"#define USE_SHEEN":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors||i.instancingColor?"#define USE_COLOR":"",i.vertexAlphas||i.batchingColor?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.gradientMap?"#define USE_GRADIENTMAP":"",i.flatShading?"#define FLAT_SHADED":"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+m:"",i.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",i.numLightProbes>0?"#define USE_LIGHT_PROBES":"",i.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",i.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",i.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",i.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",i.toneMapping!==Oa?"#define TONE_MAPPING":"",i.toneMapping!==Oa?Se.tonemapping_pars_fragment:"",i.toneMapping!==Oa?Y3("toneMapping",i.toneMapping):"",i.dithering?"#define DITHERING":"",i.opaque?"#define OPAQUE":"",Se.colorspace_pars_fragment,q3("linearToOutputTexel",i.outputColorSpace),j3(),i.useDepthPacking?"#define DEPTH_PACKING "+i.depthPacking:"",`
`].filter(Tl).join(`
`)),h=sm(h),h=Fx(h,i),h=Hx(h,i),d=sm(d),d=Fx(d,i),d=Hx(d,i),h=Gx(h),d=Gx(d),i.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,N=[v,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+N,x=["#define varying in",i.glslVersion===ax?"":"layout(location = 0) out highp vec4 pc_fragColor;",i.glslVersion===ax?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);const w=y+N+h,P=y+x+d,U=Ix(l,l.VERTEX_SHADER,w),z=Ix(l,l.FRAGMENT_SHADER,P);l.attachShader(b,U),l.attachShader(b,z),i.index0AttributeName!==void 0?l.bindAttribLocation(b,0,i.index0AttributeName):i.hasPositionAttribute===!0&&l.bindAttribLocation(b,0,"position"),l.linkProgram(b);function I(F){if(s.debug.checkShaderErrors){const X=l.getProgramInfoLog(b)||"",$=l.getShaderInfoLog(U)||"",lt=l.getShaderInfoLog(z)||"",G=X.trim(),et=$.trim(),Y=lt.trim();let q=!0,ct=!0;if(l.getProgramParameter(b,l.LINK_STATUS)===!1)if(q=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(l,b,U,z);else{const at=Bx(l,U,"vertex"),ht=Bx(l,z,"fragment");Fe("WebGLProgram: Shader Error "+l.getError()+" - VALIDATE_STATUS "+l.getProgramParameter(b,l.VALIDATE_STATUS)+`

Material Name: `+F.name+`
Material Type: `+F.type+`

Program Info Log: `+G+`
`+at+`
`+ht)}else G!==""?fe("WebGLProgram: Program Info Log:",G):(et===""||Y==="")&&(ct=!1);ct&&(F.diagnostics={runnable:q,programLog:G,vertexShader:{log:et,prefix:N},fragmentShader:{log:Y,prefix:x}})}l.deleteShader(U),l.deleteShader(z),E=new Uc(l,b),D=Q3(l,b)}let E;this.getUniforms=function(){return E===void 0&&I(this),E};let D;this.getAttributes=function(){return D===void 0&&I(this),D};let J=i.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return J===!1&&(J=l.getProgramParameter(b,G3)),J},this.destroy=function(){r.releaseStatesOfProgram(this),l.deleteProgram(b),this.program=void 0},this.type=i.shaderType,this.name=i.shaderName,this.id=V3++,this.cacheKey=e,this.usedTimes=1,this.program=b,this.vertexShader=U,this.fragmentShader=z,this}let uN=0;class cN{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,i,r){const l=this._getShaderCacheForMaterial(e);return l.has(i)===!1&&(l.add(i),i.usedTimes++),l.has(r)===!1&&(l.add(r),r.usedTimes++),this}remove(e){const i=this.materialCache.get(e);for(const r of i)r.usedTimes--,r.usedTimes===0&&this.shaderCache.delete(r.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const i=this.materialCache;let r=i.get(e);return r===void 0&&(r=new Set,i.set(e,r)),r}_getShaderStage(e){const i=this.shaderCache;let r=i.get(e);return r===void 0&&(r=new fN(e),i.set(e,r)),r}}class fN{constructor(e){this.id=uN++,this.code=e,this.usedTimes=0}}function hN(s){return s===ns||s===Fc||s===Hc}function dN(s,e,i,r,l,c){const h=new ty,d=new cN,m=new Set,p=[],S=new Map,g=r.logarithmicDepthBuffer,v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function M(E){return m.add(E),E===0?"uv":`uv${E}`}function b(E,D,J,F,X,$){const lt=F.fog,G=X.geometry,et=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?F.environment:null,Y=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap,q=e.get(E.envMap||et,Y),ct=v[E.type];let at=r.precision;E.precision!==null&&(at=r.getMaxPrecision(E.precision),at!==E.precision&&fe("WebGLProgram.getParameters:",E.precision,"not supported, using",at,"instead."));const ht=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,yt=ht!==void 0?ht.length:0;let qt=0;G.morphAttributes.position!==void 0&&(qt=1),G.morphAttributes.normal!==void 0&&(qt=2),G.morphAttributes.color!==void 0&&(qt=3);let ee,L,Q,xt;if(ct){const Vt=ra[ct];ee=Vt.vertexShader,L=Vt.fragmentShader}else{ee=E.vertexShader,L=E.fragmentShader;const Vt=d.getVertexShaderStage(E),Ie=d.getFragmentShaderStage(E);d.update(E,Vt,Ie),Q=Vt.id,xt=Ie.id}const Et=s.getRenderTarget(),Tt=s.state.buffers.depth.getReversed(),Gt=X.isInstancedMesh===!0,$t=X.isBatchedMesh===!0,Mt=!!E.map,Nt=!!E.matcap,xe=!!q,ge=xe&&q.isPMREMTexture===!0,Je=!!E.aoMap,Oe=!!E.lightMap,Ce=!!E.bumpMap&&E.wireframe===!1,re=!!E.normalMap,sn=!!E.displacementMap,$e=!!E.emissiveMap,kt=!!E.metalnessMap,ie=!!E.roughnessMap,He=E.anisotropy>0,W=E.clearcoat>0,dn=E.diffuseRoughness>0,Ee=E.dispersion>0,je=E.retroreflectivity>0,Bt=E.iridescence>0,Ke=E.sheen>0,ne=E.transmission>0,le=He&&!!E.anisotropyMap,O=W&&!!E.clearcoatMap,A=W&&!!E.clearcoatNormalMap,nt=W&&!!E.clearcoatRoughnessMap,Rt=dn&&!!E.diffuseRoughnessMap,St=Bt&&!!E.iridescenceMap,Lt=Bt&&!!E.iridescenceThicknessMap,It=Ke&&!!E.sheenColorMap,dt=Ke&&!!E.sheenRoughnessMap,gt=!!E.specularMap,Ut=!!E.specularColorMap,H=!!E.specularIntensityMap,mt=ne&&!!E.transmissionMap,pt=ne&&!!E.thicknessMap,Ot=!!E.gradientMap,Ct=!!E.alphaMap,Pt=E.alphaTest>0,Jt=!!E.alphaHash,ae=!!E.extensions;let At=Oa;E.toneMapped&&(Et===null||Et.isXRRenderTarget===!0)&&(At=s.toneMapping);const Yt=ge?q.isCompressedCubeTexture?q.image[0].mipmaps:q.mipmaps:null,de={shaderID:ct,shaderType:E.type,shaderName:E.name,vertexShader:ee,fragmentShader:L,defines:E.defines,customVertexShaderID:Q,customFragmentShaderID:xt,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:at,batching:$t,batchingColor:$t&&X._colorsTexture!==null,instancing:Gt,instancingColor:Gt&&X.instanceColor!==null,instancingMorph:Gt&&X.morphTexture!==null,outputColorSpace:Et===null?s.outputColorSpace:Et.isXRRenderTarget===!0?Et.texture.colorSpace:we.workingColorSpace,alphaToCoverage:!!E.alphaToCoverage,map:Mt,matcap:Nt,envMap:xe,envMapMode:xe&&q.mapping,envMapPMREM:ge,envMapMaxLod:ge?Yt.length-1:null,envMapSize:ge?Yt[0].width:null,aoMap:Je,lightMap:Oe,bumpMap:Ce,normalMap:re,displacementMap:sn,emissiveMap:$e,normalMapObjectSpace:re&&E.normalMapType===Jb,normalMapTangentSpace:re&&E.normalMapType===ix,packedNormalMap:re&&E.normalMapType===ix&&hN(E.normalMap.format),metalnessMap:kt,roughnessMap:ie,anisotropy:He,anisotropyMap:le,clearcoat:W,clearcoatMap:O,clearcoatNormalMap:A,clearcoatRoughnessMap:nt,diffuseRoughness:dn,diffuseRoughnessMap:Rt,dispersion:Ee,retroreflection:je,iridescence:Bt,iridescenceMap:St,iridescenceThicknessMap:Lt,sheen:Ke,sheenColorMap:It,sheenRoughnessMap:dt,specularMap:gt,specularColorMap:Ut,specularIntensityMap:H,transmission:ne,transmissionMap:mt,thicknessMap:pt,gradientMap:Ot,opaque:E.transparent===!1&&E.blending===Al&&E.alphaToCoverage===!1,alphaMap:Ct,alphaTest:Pt,alphaHash:Jt,combine:E.combine,mapUv:Mt&&M(E.map.channel),aoMapUv:Je&&M(E.aoMap.channel),lightMapUv:Oe&&M(E.lightMap.channel),bumpMapUv:Ce&&M(E.bumpMap.channel),normalMapUv:re&&M(E.normalMap.channel),displacementMapUv:sn&&M(E.displacementMap.channel),emissiveMapUv:$e&&M(E.emissiveMap.channel),metalnessMapUv:kt&&M(E.metalnessMap.channel),roughnessMapUv:ie&&M(E.roughnessMap.channel),anisotropyMapUv:le&&M(E.anisotropyMap.channel),clearcoatMapUv:O&&M(E.clearcoatMap.channel),clearcoatNormalMapUv:A&&M(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:nt&&M(E.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Rt&&M(E.diffuseRoughnessMap.channel),iridescenceMapUv:St&&M(E.iridescenceMap.channel),iridescenceThicknessMapUv:Lt&&M(E.iridescenceThicknessMap.channel),sheenColorMapUv:It&&M(E.sheenColorMap.channel),sheenRoughnessMapUv:dt&&M(E.sheenRoughnessMap.channel),specularMapUv:gt&&M(E.specularMap.channel),specularColorMapUv:Ut&&M(E.specularColorMap.channel),specularIntensityMapUv:H&&M(E.specularIntensityMap.channel),transmissionMapUv:mt&&M(E.transmissionMap.channel),thicknessMapUv:pt&&M(E.thicknessMap.channel),alphaMapUv:Ct&&M(E.alphaMap.channel),vertexTangents:!!G.attributes.tangent&&(re||He),vertexNormals:!!G.attributes.normal,vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,pointsUvs:X.isPoints===!0&&!!G.attributes.uv&&(Mt||Ct),fog:!!lt,useFog:E.fog===!0,fogExp2:!!lt&&lt.isFogExp2,flatShading:E.wireframe===!1&&(E.flatShading===!0||G.attributes.normal===void 0&&re===!1&&(E.isMeshLambertMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isMeshPhysicalMaterial)),sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:g,reversedDepthBuffer:Tt,skinning:X.isSkinnedMesh===!0,hasPositionAttribute:G.attributes.position!==void 0,morphTargets:G.morphAttributes.position!==void 0,morphNormals:G.morphAttributes.normal!==void 0,morphColors:G.morphAttributes.color!==void 0,morphTargetsCount:yt,morphTextureStride:qt,numSunLights:D.sun.length,numDirLights:D.directional.length,numPointLights:D.point.length,numSpotLights:D.spot.length,numSpotLightMaps:D.spotLightMap.length,numRectAreaLights:D.rectArea.length,numHemiLights:D.hemi.length,numSunLightShadows:D.sunShadowMap.length,numDirLightShadows:D.directionalShadowMap.length,numPointLightShadows:D.pointShadowMap.length,numSpotLightShadows:D.spotShadowMap.length,numSpotLightShadowsWithMaps:D.numSpotLightShadowsWithMaps,numLightProbes:D.numLightProbes,numLightProbeGrids:$.filter(Vt=>Vt.texture!==null).length,numClippingPlanes:c.numPlanes,numClipIntersection:c.numIntersection,dithering:E.dithering,shadowMapEnabled:s.shadowMap.enabled&&J.length>0,shadowMapType:s.shadowMap.type,toneMapping:At,decodeVideoTexture:Mt&&E.map.isVideoTexture===!0&&we.getTransfer(E.map.colorSpace)===Ye,decodeVideoTextureEmissive:$e&&E.emissiveMap.isVideoTexture===!0&&we.getTransfer(E.emissiveMap.colorSpace)===Ye,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===La,flipSided:E.side===ai,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:ae&&E.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ae&&E.extensions.multiDraw===!0||$t)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return de.vertexUv1s=m.has(1),de.vertexUv2s=m.has(2),de.vertexUv3s=m.has(3),m.clear(),de}function N(E){const D=[];if(E.shaderID?D.push(E.shaderID):(D.push(E.customVertexShaderID),D.push(E.customFragmentShaderID)),E.defines!==void 0)for(const J in E.defines)D.push(J),D.push(E.defines[J]);return E.isRawShaderMaterial===!1&&(x(D,E),y(D,E),D.push(s.outputColorSpace)),D.push(E.customProgramCacheKey),D.join()}function x(E,D){E.push(D.precision),E.push(D.outputColorSpace),E.push(D.envMapMode),E.push(D.envMapPMREM),E.push(D.envMapMaxLod),E.push(D.envMapSize),E.push(D.mapUv),E.push(D.alphaMapUv),E.push(D.lightMapUv),E.push(D.aoMapUv),E.push(D.bumpMapUv),E.push(D.normalMapUv),E.push(D.displacementMapUv),E.push(D.emissiveMapUv),E.push(D.metalnessMapUv),E.push(D.roughnessMapUv),E.push(D.anisotropyMapUv),E.push(D.clearcoatMapUv),E.push(D.clearcoatNormalMapUv),E.push(D.clearcoatRoughnessMapUv),E.push(D.diffuseRoughnessMapUv),E.push(D.iridescenceMapUv),E.push(D.iridescenceThicknessMapUv),E.push(D.sheenColorMapUv),E.push(D.sheenRoughnessMapUv),E.push(D.specularMapUv),E.push(D.specularColorMapUv),E.push(D.specularIntensityMapUv),E.push(D.transmissionMapUv),E.push(D.thicknessMapUv),E.push(D.combine),E.push(D.fogExp2),E.push(D.sizeAttenuation),E.push(D.morphTargetsCount),E.push(D.numSunLights),E.push(D.numDirLights),E.push(D.numPointLights),E.push(D.numSpotLights),E.push(D.numSpotLightMaps),E.push(D.numHemiLights),E.push(D.numRectAreaLights),E.push(D.numSunLightShadows),E.push(D.numDirLightShadows),E.push(D.numPointLightShadows),E.push(D.numSpotLightShadows),E.push(D.numSpotLightShadowsWithMaps),E.push(D.numLightProbes),E.push(D.numLightProbeGrids),E.push(D.shadowMapType),E.push(D.toneMapping),E.push(D.numClippingPlanes),E.push(D.numClipIntersection),E.push(D.depthPacking)}function y(E,D){h.disableAll(),D.instancing&&h.enable(0),D.instancingColor&&h.enable(1),D.instancingMorph&&h.enable(2),D.matcap&&h.enable(3),D.envMap&&h.enable(4),D.normalMapObjectSpace&&h.enable(5),D.normalMapTangentSpace&&h.enable(6),D.clearcoat&&h.enable(7),D.iridescence&&h.enable(8),D.alphaTest&&h.enable(9),D.vertexColors&&h.enable(10),D.vertexAlphas&&h.enable(11),D.vertexUv1s&&h.enable(12),D.vertexUv2s&&h.enable(13),D.vertexUv3s&&h.enable(14),D.vertexTangents&&h.enable(15),D.anisotropy&&h.enable(16),D.alphaHash&&h.enable(17),D.batching&&h.enable(18),D.dispersion&&h.enable(19),D.retroreflection&&h.enable(24),D.diffuseRoughness&&h.enable(25),D.batchingColor&&h.enable(20),D.gradientMap&&h.enable(21),D.packedNormalMap&&h.enable(22),D.vertexNormals&&h.enable(23),E.push(h.mask),h.disableAll(),D.fog&&h.enable(0),D.useFog&&h.enable(1),D.flatShading&&h.enable(2),D.logarithmicDepthBuffer&&h.enable(3),D.reversedDepthBuffer&&h.enable(4),D.skinning&&h.enable(5),D.morphTargets&&h.enable(6),D.morphNormals&&h.enable(7),D.morphColors&&h.enable(8),D.premultipliedAlpha&&h.enable(9),D.shadowMapEnabled&&h.enable(10),D.doubleSided&&h.enable(11),D.flipSided&&h.enable(12),D.useDepthPacking&&h.enable(13),D.dithering&&h.enable(14),D.transmission&&h.enable(15),D.sheen&&h.enable(16),D.opaque&&h.enable(17),D.pointsUvs&&h.enable(18),D.decodeVideoTexture&&h.enable(19),D.decodeVideoTextureEmissive&&h.enable(20),D.alphaToCoverage&&h.enable(21),D.numLightProbeGrids>0&&h.enable(22),D.hasPositionAttribute&&h.enable(23),E.push(h.mask)}function w(E){const D=v[E.type];let J;if(D){const F=ra[D];J=H1.clone(F.uniforms)}else J=E.uniforms;return J}function P(E,D){let J=S.get(D);return J!==void 0?++J.usedTimes:(J=new lN(s,D,E,l),p.push(J),S.set(D,J)),J}function U(E){if(--E.usedTimes===0){const D=p.indexOf(E);p[D]=p[p.length-1],p.pop(),S.delete(E.cacheKey),E.destroy()}}function z(E){d.remove(E)}function I(){d.dispose()}return{getParameters:b,getProgramCacheKey:N,getUniforms:w,acquireProgram:P,releaseProgram:U,releaseShaderCache:z,programs:p,dispose:I}}function pN(){let s=new WeakMap;function e(h){return s.has(h)}function i(h){let d=s.get(h);return d===void 0&&(d={},s.set(h,d)),d}function r(h){s.delete(h)}function l(h,d,m){s.get(h)[d]=m}function c(){s=new WeakMap}return{has:e,get:i,remove:r,update:l,dispose:c}}function mN(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.materialVariant!==e.materialVariant?s.materialVariant-e.materialVariant:s.z!==e.z?s.z-e.z:s.id-e.id}function kx(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function Xx(){const s=[];let e=0;const i=[],r=[],l=[];function c(){e=0,i.length=0,r.length=0,l.length=0}function h(v){let M=0;return v.isInstancedMesh&&(M+=2),v.isSkinnedMesh&&(M+=1),M}function d(v,M,b,N,x,y){let w=s[e];return w===void 0?(w={id:v.id,object:v,geometry:M,material:b,materialVariant:h(v),groupOrder:N,renderOrder:v.renderOrder,z:x,group:y},s[e]=w):(w.id=v.id,w.object=v,w.geometry=M,w.material=b,w.materialVariant=h(v),w.groupOrder=N,w.renderOrder=v.renderOrder,w.z=x,w.group=y),e++,w}function m(v,M,b,N,x,y,w){w.reversedDepth===!0&&(x=-x);const P=d(v,M,b,N,x,y);b.transmission>0?r.push(P):b.transparent===!0?l.push(P):i.push(P)}function p(v,M,b,N,x,y){const w=d(v,M,b,N,x,y);b.transmission>0?r.unshift(w):b.transparent===!0?l.unshift(w):i.unshift(w)}function S(v,M){i.length>1&&i.sort(v||mN),r.length>1&&r.sort(M||kx),l.length>1&&l.sort(M||kx)}function g(){for(let v=e,M=s.length;v<M;v++){const b=s[v];if(b.id===null)break;b.id=null,b.object=null,b.geometry=null,b.material=null,b.group=null}}return{opaque:i,transmissive:r,transparent:l,init:c,push:m,unshift:p,finish:g,sort:S}}function gN(){let s=new WeakMap;function e(r,l){const c=s.get(r);let h;return c===void 0?(h=new Xx,s.set(r,[h])):l>=c.length?(h=new Xx,c.push(h)):h=c[l],h}function i(){s=new WeakMap}return{get:e,dispose:i}}function _N(){const s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let i;switch(e.type){case"SunLight":case"DirectionalLight":i={direction:new ft,color:new Ve};break;case"SpotLight":i={position:new ft,direction:new ft,color:new Ve,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":i={position:new ft,color:new Ve,distance:0,decay:0};break;case"HemisphereLight":i={direction:new ft,skyColor:new Ve,groundColor:new Ve};break;case"RectAreaLight":i={color:new Ve,position:new ft,halfWidth:new ft,halfHeight:new ft};break}return s[e.id]=i,i}}}function vN(){const s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let i;switch(e.type){case"SunLight":case"DirectionalLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe};break;case"SpotLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe};break;case"PointLight":i={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=i,i}}}let xN=0;function SN(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function yN(s){const e=new _N,i=vN(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let p=0;p<9;p++)r.probe.push(new ft);const l=new ft,c=new vn,h=new vn;function d(p){let S=0,g=0,v=0;for(let $=0;$<9;$++)r.probe[$].set(0,0,0);let M=0,b=0,N=0,x=0,y=0,w=0,P=0,U=0,z=0,I=0,E=0,D=0,J=0,F=0;p.sort(SN);for(let $=0,lt=p.length;$<lt;$++){const G=p[$],et=G.color,Y=G.intensity,q=G.distance;let ct=null;if(G.shadow&&G.shadow.map&&(G.shadow.map.texture.format===ns?ct=G.shadow.map.texture:ct=G.shadow.map.depthTexture||G.shadow.map.texture),G.isAmbientLight)S+=et.r*Y,g+=et.g*Y,v+=et.b*Y;else if(G.isLightProbe){for(let at=0;at<9;at++)r.probe[at].addScaledVector(G.sh.coefficients[at],Y);F++}else if(G.isSunLight){const at=e.get(G);if(at.color.copy(G.color).multiplyScalar(G.intensity),G.castShadow){const ht=G.shadow,yt=i.get(G);yt.shadowIntensity=ht.intensity,yt.shadowBias=ht.bias,yt.shadowNormalBias=ht.normalBias,yt.shadowRadius=ht.radius,yt.shadowMapSize.copy(ht.mapSize).multiply(ht.getFrameExtents()),r.sunShadow[b]=yt,r.sunShadowMap[b]=ct;const qt=ht.getViewportCount();for(let ee=0;ee<qt;ee++)r.sunShadowMatrix[N+ee]=ht.getMatrix(ee),r.sunShadowCascade[N+ee]=ht._cascadeData[ee];N+=qt,b++}r.sun[M]=at,M++}else if(G.isDirectionalLight){const at=e.get(G);if(at.color.copy(G.color).multiplyScalar(G.intensity),G.castShadow){const ht=G.shadow,yt=i.get(G);yt.shadowIntensity=ht.intensity,yt.shadowBias=ht.bias,yt.shadowNormalBias=ht.normalBias,yt.shadowRadius=ht.radius,yt.shadowMapSize=ht.mapSize,r.directionalShadow[x]=yt,r.directionalShadowMap[x]=ct,r.directionalShadowMatrix[x]=G.shadow.matrix,z++}r.directional[x]=at,x++}else if(G.isSpotLight){const at=e.get(G);at.position.setFromMatrixPosition(G.matrixWorld),at.color.copy(et).multiplyScalar(Y),at.distance=q,at.coneCos=Math.cos(G.angle),at.penumbraCos=Math.cos(G.angle*(1-G.penumbra)),at.decay=G.decay,r.spot[w]=at;const ht=G.shadow;if(G.map&&(r.spotLightMap[D]=G.map,D++,ht.updateMatrices(G),G.castShadow&&J++),r.spotLightMatrix[w]=ht.matrix,G.castShadow){const yt=i.get(G);yt.shadowIntensity=ht.intensity,yt.shadowBias=ht.bias,yt.shadowNormalBias=ht.normalBias,yt.shadowRadius=ht.radius,yt.shadowMapSize=ht.mapSize,r.spotShadow[w]=yt,r.spotShadowMap[w]=ct,E++}w++}else if(G.isRectAreaLight){const at=e.get(G);at.color.copy(et).multiplyScalar(Y),at.halfWidth.set(G.width*.5,0,0),at.halfHeight.set(0,G.height*.5,0),r.rectArea[P]=at,P++}else if(G.isPointLight){const at=e.get(G);if(at.color.copy(G.color).multiplyScalar(G.intensity),at.distance=G.distance,at.decay=G.decay,G.castShadow){const ht=G.shadow,yt=i.get(G);yt.shadowIntensity=ht.intensity,yt.shadowBias=ht.bias,yt.shadowNormalBias=ht.normalBias,yt.shadowRadius=ht.radius,yt.shadowMapSize=ht.mapSize,yt.shadowCameraNear=ht.camera.near,yt.shadowCameraFar=ht.camera.far,r.pointShadow[y]=yt,r.pointShadowMap[y]=ct,r.pointShadowMatrix[y]=G.shadow.matrix,I++}r.point[y]=at,y++}else if(G.isHemisphereLight){const at=e.get(G);at.skyColor.copy(G.color).multiplyScalar(Y),at.groundColor.copy(G.groundColor).multiplyScalar(Y),r.hemi[U]=at,U++}}P>0&&(s.has("OES_texture_float_linear")===!0?(r.rectAreaLTC1=Xt.LTC_FLOAT_1,r.rectAreaLTC2=Xt.LTC_FLOAT_2):(r.rectAreaLTC1=Xt.LTC_HALF_1,r.rectAreaLTC2=Xt.LTC_HALF_2)),r.ambient[0]=S,r.ambient[1]=g,r.ambient[2]=v;const X=r.hash;(X.sunLength!==M||X.directionalLength!==x||X.pointLength!==y||X.spotLength!==w||X.rectAreaLength!==P||X.hemiLength!==U||X.numSunShadows!==b||X.numDirectionalShadows!==z||X.numPointShadows!==I||X.numSpotShadows!==E||X.numSpotMaps!==D||X.numLightProbes!==F)&&(r.sun.length=M,r.directional.length=x,r.spot.length=w,r.rectArea.length=P,r.point.length=y,r.hemi.length=U,r.sunShadow.length=b,r.sunShadowMap.length=b,r.sunShadowMatrix.length=N,r.sunShadowCascade.length=N,r.directionalShadow.length=z,r.directionalShadowMap.length=z,r.directionalShadowMatrix.length=z,r.pointShadow.length=I,r.pointShadowMap.length=I,r.pointShadowMatrix.length=I,r.spotShadow.length=E,r.spotShadowMap.length=E,r.spotLightMatrix.length=E+D-J,r.spotLightMap.length=D,r.numSpotLightShadowsWithMaps=J,r.numLightProbes=F,X.sunLength=M,X.directionalLength=x,X.pointLength=y,X.spotLength=w,X.rectAreaLength=P,X.hemiLength=U,X.numSunShadows=b,X.numDirectionalShadows=z,X.numPointShadows=I,X.numSpotShadows=E,X.numSpotMaps=D,X.numLightProbes=F,r.version=xN++)}function m(p,S){let g=0,v=0,M=0,b=0,N=0,x=0;const y=S.matrixWorldInverse;for(let w=0,P=p.length;w<P;w++){const U=p[w];if(U.isSunLight){const z=r.sun[g];z.direction.setFromMatrixPosition(U.matrixWorld),z.direction.transformDirection(y),g++}else if(U.isDirectionalLight){const z=r.directional[v];z.direction.setFromMatrixPosition(U.matrixWorld),l.setFromMatrixPosition(U.target.matrixWorld),z.direction.sub(l),z.direction.transformDirection(y),v++}else if(U.isSpotLight){const z=r.spot[b];z.position.setFromMatrixPosition(U.matrixWorld),z.position.applyMatrix4(y),z.direction.setFromMatrixPosition(U.matrixWorld),l.setFromMatrixPosition(U.target.matrixWorld),z.direction.sub(l),z.direction.transformDirection(y),b++}else if(U.isRectAreaLight){const z=r.rectArea[N];z.position.setFromMatrixPosition(U.matrixWorld),z.position.applyMatrix4(y),h.identity(),c.copy(U.matrixWorld),c.premultiply(y),h.extractRotation(c),z.halfWidth.set(U.width*.5,0,0),z.halfHeight.set(0,U.height*.5,0),z.halfWidth.applyMatrix4(h),z.halfHeight.applyMatrix4(h),N++}else if(U.isPointLight){const z=r.point[M];z.position.setFromMatrixPosition(U.matrixWorld),z.position.applyMatrix4(y),M++}else if(U.isHemisphereLight){const z=r.hemi[x];z.direction.setFromMatrixPosition(U.matrixWorld),z.direction.transformDirection(y),x++}}}return{setup:d,setupView:m,state:r}}function qx(s){const e=new yN(s),i=[],r=[],l=[];function c(g){S.camera=g,i.length=0,r.length=0,l.length=0}function h(g){g.isLightProbeGrid?l.push(g):i.push(g)}function d(g){r.push(g)}function m(){e.setup(i),l.sort((g,v)=>g.priority-v.priority||g.id-v.id)}function p(g){e.setupView(i,g)}const S={lightsArray:i,shadowsArray:r,lightProbeGridArray:l,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:c,state:S,setupLights:m,setupLightsView:p,pushLight:h,pushShadow:d}}function MN(s){let e=new WeakMap;function i(l,c=0){const h=e.get(l);let d;return h===void 0?(d=new qx(s),e.set(l,[d])):c>=h.length?(d=new qx(s),h.push(d)):d=h[c],d}function r(){e=new WeakMap}return{get:i,dispose:r}}const EN=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,TN=`uniform sampler2D shadow_pass;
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
}`,bN=[new ft(1,0,0),new ft(-1,0,0),new ft(0,1,0),new ft(0,-1,0),new ft(0,0,1),new ft(0,0,-1)],AN=[new ft(0,-1,0),new ft(0,-1,0),new ft(0,0,1),new ft(0,0,-1),new ft(0,-1,0),new ft(0,-1,0)],Wx=new vn,Ml=new ft,up=new ft;function RN(s,e,i){let r=new qc;const l=new Pe,c=new Pe,h=new hn,d=new X1,m=new q1,p={},S=i.maxTextureSize,g={[es]:ai,[ai]:es,[La]:La},v=new br({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Pe},radius:{value:4}},vertexShader:EN,fragmentShader:TN}),M=v.clone();M.defines.HORIZONTAL_PASS=1;const b=new rs;b.setAttribute("position",new ts(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const N=new Tr(b,v),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Rc;let y=this.type;this.render=function(I,E,D){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||I.length===0)return;this.type===Nb&&(fe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Rc);const J=s.getRenderTarget(),F=s.getActiveCubeFace(),X=s.getActiveMipmapLevel(),$=s.state;$.setBlending(fo),$.buffers.depth.getReversed()===!0?$.buffers.color.setClear(0,0,0,0):$.buffers.color.setClear(1,1,1,1),$.buffers.depth.setTest(!0),$.setScissorTest(!1);const lt=y!==this.type;lt&&E.traverse(function(G){G.material&&(Array.isArray(G.material)?G.material.forEach(et=>et.needsUpdate=!0):G.material.needsUpdate=!0)});for(let G=0,et=I.length;G<et;G++){const Y=I[G],q=Y.shadow;if(q===void 0){fe("WebGLShadowMap:",Y,"has no shadow.");continue}if(q.autoUpdate===!1&&q.needsUpdate===!1)continue;l.copy(q.mapSize);const ct=q.getFrameExtents();l.multiply(ct),c.copy(q.mapSize),(l.x>S||l.y>S)&&(l.x>S&&(c.x=Math.floor(S/ct.x),l.x=c.x*ct.x,q.mapSize.x=c.x),l.y>S&&(c.y=Math.floor(S/ct.y),l.y=c.y*ct.y,q.mapSize.y=c.y));const at=s.state.buffers.depth.getReversed();if(q.camera._reversedDepth=at,q.map===null||lt===!0){if(q.map!==null&&(q.map.depthTexture!==null&&(q.map.depthTexture.dispose(),q.map.depthTexture=null),q.map.dispose()),this.type===El){if(Y.isPointLight){fe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}q.map=new la(l.x,l.y,{format:ns,type:ca,minFilter:ii,magFilter:ii,generateMipmaps:!1}),q.map.texture.name=Y.name+".shadowMap",q.map.depthTexture=new vo(l.x,l.y,sa),q.map.depthTexture.name=Y.name+".shadowMapDepth",q.map.depthTexture.format=Er,q.map.depthTexture.compareFunction=null,q.map.depthTexture.minFilter=Hn,q.map.depthTexture.magFilter=Hn}else Y.isPointLight?(q.map=new Am(l.x),q.map.depthTexture=new ry(l.x,ua)):(q.map=new la(l.x,l.y),q.map.depthTexture=new vo(l.x,l.y,ua)),q.map.depthTexture.name=Y.name+".shadowMap",q.map.depthTexture.format=Er,this.type===Rc?(q.map.depthTexture.compareFunction=at?ZS:KS,q.map.depthTexture.minFilter=ii,q.map.depthTexture.magFilter=ii):(q.map.depthTexture.compareFunction=null,q.map.depthTexture.minFilter=Hn,q.map.depthTexture.magFilter=Hn);q.camera.updateProjectionMatrix()}q.map.isWebGLCubeRenderTarget!==!0&&(q.map.width!==l.x||q.map.height!==l.y)&&q.map.setSize(l.x,l.y);const ht=q.map.isWebGLCubeRenderTarget?6:q.getViewportCount();Y.isPointLight!==!0&&q.updateMatrices(Y,D);const yt=(q.camera.layers.mask&4294967294)!==0?q.camera.layers:D.layers;for(let qt=0;qt<ht;qt++){const ee=q.getCamera(qt);if(Y.isPointLight){const L=q.camera,Q=q.matrix,xt=Y.distance||L.far;xt!==L.far&&(L.far=xt,L.updateProjectionMatrix()),Ml.setFromMatrixPosition(Y.matrixWorld),L.position.copy(Ml),up.copy(L.position),up.add(bN[qt]),L.up.copy(AN[qt]),L.lookAt(up),L.updateMatrixWorld(),Q.makeTranslation(-Ml.x,-Ml.y,-Ml.z),Wx.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),q._frustum.setFromProjectionMatrix(Wx,L.coordinateSystem,L.reversedDepth)}if(q.map.isWebGLCubeRenderTarget)s.setRenderTarget(q.map,qt),s.clear();else{qt===0&&(s.setRenderTarget(q.map),s.clear());const L=q.getViewport(qt);h.set(c.x*L.x,c.y*L.y,c.x*L.z,c.y*L.w),$.viewport(h)}r=q.getFrustum(qt),U(E,D,ee,Y,yt,this.type)}q.isPointLightShadow!==!0&&this.type===El&&w(q,D),q.needsUpdate=!1}y=this.type,x.needsUpdate=!1,s.setRenderTarget(J,F,X)};function w(I,E){const D=e.update(N);v.defines.VSM_SAMPLES!==I.blurSamples&&(v.defines.VSM_SAMPLES=I.blurSamples,M.defines.VSM_SAMPLES=I.blurSamples,v.needsUpdate=!0,M.needsUpdate=!0),I.mapPass===null?I.mapPass=new la(l.x,l.y,{format:ns,type:ca}):(I.mapPass.width!==I.map.width||I.mapPass.height!==I.map.height)&&I.mapPass.setSize(I.map.width,I.map.height),v.uniforms.shadow_pass.value=I.map.depthTexture,v.uniforms.resolution.value.set(I.map.width,I.map.height),v.uniforms.radius.value=I.radius,s.setRenderTarget(I.mapPass),s.clear(),s.renderBufferDirect(E,null,D,v,N,null),M.uniforms.shadow_pass.value=I.mapPass.texture,M.uniforms.resolution.value.set(I.map.width,I.map.height),M.uniforms.radius.value=I.radius,s.setRenderTarget(I.map),s.clear(),s.renderBufferDirect(E,null,D,M,N,null)}function P(I,E,D,J){let F=null;const X=D.isPointLight===!0?I.customDistanceMaterial:I.customDepthMaterial;if(X!==void 0)F=X;else if(F=D.isPointLight===!0?m:d,s.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){const $=F.uuid,lt=E.uuid;let G=p[$];G===void 0&&(G={},p[$]=G);let et=G[lt];et===void 0&&(et=F.clone(),G[lt]=et,E.addEventListener("dispose",z)),F=et}if(F.visible=E.visible,F.wireframe=E.wireframe,J===El?F.side=E.shadowSide!==null?E.shadowSide:E.side:F.side=E.shadowSide!==null?E.shadowSide:g[E.side],F.alphaMap=E.alphaMap,F.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,F.map=E.map,F.clipShadows=E.clipShadows,F.clippingPlanes=E.clippingPlanes,F.clipIntersection=E.clipIntersection,F.displacementMap=E.displacementMap,F.displacementScale=E.displacementScale,F.displacementBias=E.displacementBias,F.wireframeLinewidth=E.wireframeLinewidth,F.linewidth=E.linewidth,D.isPointLight===!0&&F.isMeshDistanceMaterial===!0){const $=s.properties.get(F);$.light=D}return F}function U(I,E,D,J,F,X){if(I.visible===!1)return;if(I.layers.test(F)&&(I.isMesh||I.isLine||I.isPoints)&&(I.castShadow||I.receiveShadow&&X===El)&&(!I.frustumCulled||I.intersectsFrustum(r))){I.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,I.matrixWorld);const G=e.update(I),et=I.material;if(Array.isArray(et)){const Y=G.groups;for(let q=0,ct=Y.length;q<ct;q++){const at=Y[q],ht=et[at.materialIndex];if(ht&&ht.visible){const yt=P(I,ht,J,X);I.onBeforeShadow(s,I,E,D,G,yt,at),s.renderBufferDirect(D,null,G,yt,I,at),I.onAfterShadow(s,I,E,D,G,yt,at)}}}else if(et.visible){const Y=P(I,et,J,X);I.onBeforeShadow(s,I,E,D,G,Y,null),s.renderBufferDirect(D,null,G,Y,I,null),I.onAfterShadow(s,I,E,D,G,Y,null)}}const lt=I.children;for(let G=0,et=lt.length;G<et;G++)U(lt[G],E,D,J,F,X)}function z(I){I.target.removeEventListener("dispose",z);for(const D in p){const J=p[D],F=I.target.uuid;F in J&&(J[F].dispose(),delete J[F])}}}function CN(s,e){function i(){let H=!1;const mt=new hn;let pt=null;const Ot=new hn(0,0,0,0);return{setMask:function(Ct){pt!==Ct&&!H&&(s.colorMask(Ct,Ct,Ct,Ct),pt=Ct)},setLocked:function(Ct){H=Ct},setClear:function(Ct,Pt,Jt,ae,At){At===!0&&(Ct*=ae,Pt*=ae,Jt*=ae),mt.set(Ct,Pt,Jt,ae),Ot.equals(mt)===!1&&(s.clearColor(Ct,Pt,Jt,ae),Ot.copy(mt))},reset:function(){H=!1,pt=null,Ot.set(-1,0,0,0)}}}function r(){let H=!1,mt=!1,pt=null,Ot=null,Ct=null;return{setReversed:function(Pt){if(mt!==Pt){const Jt=e.get("EXT_clip_control");Pt?Jt.clipControlEXT(Jt.LOWER_LEFT_EXT,Jt.ZERO_TO_ONE_EXT):Jt.clipControlEXT(Jt.LOWER_LEFT_EXT,Jt.NEGATIVE_ONE_TO_ONE_EXT),mt=Pt;const ae=Ct;Ct=null,this.setClear(ae)}},getReversed:function(){return mt},setTest:function(Pt){Pt?Tt(s.DEPTH_TEST):Gt(s.DEPTH_TEST)},setMask:function(Pt){pt!==Pt&&!H&&(s.depthMask(Pt),pt=Pt)},setFunc:function(Pt){if(mt&&(Pt=u1[Pt]),Ot!==Pt){switch(Pt){case xp:s.depthFunc(s.NEVER);break;case Sp:s.depthFunc(s.ALWAYS);break;case yp:s.depthFunc(s.LESS);break;case Nl:s.depthFunc(s.LEQUAL);break;case Mp:s.depthFunc(s.EQUAL);break;case Ep:s.depthFunc(s.GEQUAL);break;case Tp:s.depthFunc(s.GREATER);break;case bp:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}Ot=Pt}},setLocked:function(Pt){H=Pt},setClear:function(Pt){Ct!==Pt&&(Ct=Pt,mt&&(Pt=1-Pt),s.clearDepth(Pt))},reset:function(){H=!1,pt=null,Ot=null,Ct=null,mt=!1}}}function l(){let H=!1,mt=null,pt=null,Ot=null,Ct=null,Pt=null,Jt=null,ae=null,At=null;return{setTest:function(Yt){H||(Yt?Tt(s.STENCIL_TEST):Gt(s.STENCIL_TEST))},setMask:function(Yt){mt!==Yt&&!H&&(s.stencilMask(Yt),mt=Yt)},setFunc:function(Yt,de,Vt){(pt!==Yt||Ot!==de||Ct!==Vt)&&(s.stencilFunc(Yt,de,Vt),pt=Yt,Ot=de,Ct=Vt)},setOp:function(Yt,de,Vt){(Pt!==Yt||Jt!==de||ae!==Vt)&&(s.stencilOp(Yt,de,Vt),Pt=Yt,Jt=de,ae=Vt)},setLocked:function(Yt){H=Yt},setClear:function(Yt){At!==Yt&&(s.clearStencil(Yt),At=Yt)},reset:function(){H=!1,mt=null,pt=null,Ot=null,Ct=null,Pt=null,Jt=null,ae=null,At=null}}}const c=new i,h=new r,d=new l;let m={};const p=new WeakMap;let S={},g={},v={},M=new WeakMap,b=[],N=null,x=!1,y=null,w=null,P=null,U=null,z=null,I=null,E=null,D=new Ve(0,0,0),J=0,F=!1,X=null,$=null,lt=null,G=null,et=null;const Y=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let q=!1,ct=0;const at=s.getParameter(s.VERSION);at.indexOf("WebGL")!==-1?(ct=parseFloat(/^WebGL (\d)/.exec(at)[1]),q=ct>=1):at.indexOf("OpenGL ES")!==-1&&(ct=parseFloat(/^OpenGL ES (\d)/.exec(at)[1]),q=ct>=2);let ht=null,yt={};const qt=s.getParameter(s.SCISSOR_BOX),ee=s.getParameter(s.VIEWPORT),L=new hn().fromArray(qt),Q=new hn().fromArray(ee);function xt(H,mt,pt,Ot){const Ct=new Uint8Array(4),Pt=s.createTexture();s.bindTexture(H,Pt),s.texParameteri(H,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(H,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Jt=0;Jt<pt;Jt++)H===s.TEXTURE_3D||H===s.TEXTURE_2D_ARRAY?s.texImage3D(mt,0,s.RGBA,1,1,Ot,0,s.RGBA,s.UNSIGNED_BYTE,Ct):s.texImage2D(mt+Jt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,Ct);return Pt}const Et={};Et[s.TEXTURE_2D]=xt(s.TEXTURE_2D,s.TEXTURE_2D,1),Et[s.TEXTURE_CUBE_MAP]=xt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Et[s.TEXTURE_2D_ARRAY]=xt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Et[s.TEXTURE_3D]=xt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),c.setClear(0,0,0,1),h.setClear(1),d.setClear(0),Tt(s.DEPTH_TEST),h.setFunc(Nl),Ce(!1),re($v),Tt(s.CULL_FACE),Je(fo);function Tt(H){S[H]!==!0&&(s.enable(H),S[H]=!0)}function Gt(H){S[H]!==!1&&(s.disable(H),S[H]=!1)}function $t(H,mt){return v[H]!==mt?(s.bindFramebuffer(H,mt),v[H]=mt,H===s.DRAW_FRAMEBUFFER&&(v[s.FRAMEBUFFER]=mt),H===s.FRAMEBUFFER&&(v[s.DRAW_FRAMEBUFFER]=mt),!0):!1}function Mt(H,mt){let pt=b,Ot=!1;if(H){pt=M.get(mt),pt===void 0&&(pt=[],M.set(mt,pt));const Ct=H.textures;if(pt.length!==Ct.length||pt[0]!==s.COLOR_ATTACHMENT0){for(let Pt=0,Jt=Ct.length;Pt<Jt;Pt++)pt[Pt]=s.COLOR_ATTACHMENT0+Pt;pt.length=Ct.length,Ot=!0}}else pt[0]!==s.BACK&&(pt[0]=s.BACK,Ot=!0);Ot&&s.drawBuffers(pt)}function Nt(H){return N!==H?(s.useProgram(H),N=H,!0):!1}const xe={[lo]:s.FUNC_ADD,[Db]:s.FUNC_SUBTRACT,[Lb]:s.FUNC_REVERSE_SUBTRACT};xe[Ub]=s.MIN,xe[Ob]=s.MAX;const ge={[Pb]:s.ZERO,[Ib]:s.ONE,[zb]:s.SRC_COLOR,[DS]:s.SRC_ALPHA,[kb]:s.SRC_ALPHA_SATURATE,[Gb]:s.DST_COLOR,[Fb]:s.DST_ALPHA,[Bb]:s.ONE_MINUS_SRC_COLOR,[LS]:s.ONE_MINUS_SRC_ALPHA,[Vb]:s.ONE_MINUS_DST_COLOR,[Hb]:s.ONE_MINUS_DST_ALPHA,[Xb]:s.CONSTANT_COLOR,[qb]:s.ONE_MINUS_CONSTANT_COLOR,[Wb]:s.CONSTANT_ALPHA,[Yb]:s.ONE_MINUS_CONSTANT_ALPHA};function Je(H,mt,pt,Ot,Ct,Pt,Jt,ae,At,Yt){if(H===fo){x===!0&&(Gt(s.BLEND),x=!1);return}if(x===!1&&(Tt(s.BLEND),x=!0),H!==wb){if(H!==y||Yt!==F){if((w!==lo||z!==lo)&&(s.blendEquation(s.FUNC_ADD),w=lo,z=lo),Yt)switch(H){case Al:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case tx:s.blendFunc(s.ONE,s.ONE);break;case ex:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case nx:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Fe("WebGLState: Invalid blending: ",H);break}else switch(H){case Al:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case tx:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case ex:Fe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case nx:Fe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Fe("WebGLState: Invalid blending: ",H);break}P=null,U=null,I=null,E=null,D.set(0,0,0),J=0,y=H,F=Yt}return}Ct=Ct||mt,Pt=Pt||pt,Jt=Jt||Ot,(mt!==w||Ct!==z)&&(s.blendEquationSeparate(xe[mt],xe[Ct]),w=mt,z=Ct),(pt!==P||Ot!==U||Pt!==I||Jt!==E)&&(s.blendFuncSeparate(ge[pt],ge[Ot],ge[Pt],ge[Jt]),P=pt,U=Ot,I=Pt,E=Jt),(ae.equals(D)===!1||At!==J)&&(s.blendColor(ae.r,ae.g,ae.b,At),D.copy(ae),J=At),y=H,F=!1}function Oe(H,mt){H.side===La?Gt(s.CULL_FACE):Tt(s.CULL_FACE);let pt=H.side===ai;mt&&(pt=!pt),Ce(pt),H.blending===Al&&H.transparent===!1?Je(fo):Je(H.blending,H.blendEquation,H.blendSrc,H.blendDst,H.blendEquationAlpha,H.blendSrcAlpha,H.blendDstAlpha,H.blendColor,H.blendAlpha,H.premultipliedAlpha),h.setFunc(H.depthFunc),h.setTest(H.depthTest),h.setMask(H.depthWrite),c.setMask(H.colorWrite);const Ot=H.stencilWrite;d.setTest(Ot),Ot&&(d.setMask(H.stencilWriteMask),d.setFunc(H.stencilFunc,H.stencilRef,H.stencilFuncMask),d.setOp(H.stencilFail,H.stencilZFail,H.stencilZPass)),$e(H.polygonOffset,H.polygonOffsetFactor,H.polygonOffsetUnits),H.alphaToCoverage===!0?Tt(s.SAMPLE_ALPHA_TO_COVERAGE):Gt(s.SAMPLE_ALPHA_TO_COVERAGE)}function Ce(H){X!==H&&(H?s.frontFace(s.CW):s.frontFace(s.CCW),X=H)}function re(H){H!==Rb?(Tt(s.CULL_FACE),H!==$&&(H===$v?s.cullFace(s.BACK):H===Cb?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Gt(s.CULL_FACE),$=H}function sn(H){H!==lt&&(q&&s.lineWidth(H),lt=H)}function $e(H,mt,pt){H?(Tt(s.POLYGON_OFFSET_FILL),(G!==mt||et!==pt)&&(G=mt,et=pt,h.getReversed()&&(mt=-mt,pt=-pt),s.polygonOffset(mt,pt))):Gt(s.POLYGON_OFFSET_FILL)}function kt(H){H?Tt(s.SCISSOR_TEST):Gt(s.SCISSOR_TEST)}function ie(H){H===void 0&&(H=s.TEXTURE0+Y-1),ht!==H&&(s.activeTexture(H),ht=H)}function He(H,mt,pt){pt===void 0&&(ht===null?pt=s.TEXTURE0+Y-1:pt=ht);let Ot=yt[pt];Ot===void 0&&(Ot={type:void 0,texture:void 0},yt[pt]=Ot),(Ot.type!==H||Ot.texture!==mt)&&(ht!==pt&&(s.activeTexture(pt),ht=pt),s.bindTexture(H,mt||Et[H]),Ot.type=H,Ot.texture=mt)}function W(){const H=yt[ht];H!==void 0&&H.type!==void 0&&(s.bindTexture(H.type,null),H.type=void 0,H.texture=void 0)}function dn(){try{s.compressedTexImage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function Ee(){try{s.compressedTexImage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function je(){try{s.texSubImage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function Bt(){try{s.texSubImage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function Ke(){try{s.compressedTexSubImage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function ne(){try{s.compressedTexSubImage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function le(){try{s.texStorage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function O(){try{s.texStorage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function A(){try{s.texImage2D(...arguments)}catch(H){Fe("WebGLState:",H)}}function nt(){try{s.texImage3D(...arguments)}catch(H){Fe("WebGLState:",H)}}function Rt(H){return g[H]!==void 0?g[H]:s.getParameter(H)}function St(H,mt){g[H]!==mt&&(s.pixelStorei(H,mt),g[H]=mt)}function Lt(H){L.equals(H)===!1&&(s.scissor(H.x,H.y,H.z,H.w),L.copy(H))}function It(H){Q.equals(H)===!1&&(s.viewport(H.x,H.y,H.z,H.w),Q.copy(H))}function dt(H,mt){let pt=p.get(mt);pt===void 0&&(pt=new WeakMap,p.set(mt,pt));let Ot=pt.get(H);Ot===void 0&&(Ot=s.getUniformBlockIndex(mt,H.name),s.uniformBlockBinding(mt,Ot,Ot),pt.set(H,Ot))}function gt(H,mt,pt){const Ct=p.get(mt).get(H);m[Ct]!==pt&&(s.bindBufferBase(s.UNIFORM_BUFFER,Ct,pt),m[Ct]=pt)}function Ut(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),h.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),S={},g={},ht=null,yt={},v={},m={},M=new WeakMap,b=[],N=null,x=!1,y=null,w=null,P=null,U=null,z=null,I=null,E=null,D=new Ve(0,0,0),J=0,F=!1,X=null,$=null,lt=null,G=null,et=null,L.set(0,0,s.canvas.width,s.canvas.height),Q.set(0,0,s.canvas.width,s.canvas.height),c.reset(),h.reset(),d.reset()}return{buffers:{color:c,depth:h,stencil:d},enable:Tt,disable:Gt,bindFramebuffer:$t,drawBuffers:Mt,useProgram:Nt,setBlending:Je,setMaterial:Oe,setFlipSided:Ce,setCullFace:re,setLineWidth:sn,setPolygonOffset:$e,setScissorTest:kt,activeTexture:ie,bindTexture:He,unbindTexture:W,compressedTexImage2D:dn,compressedTexImage3D:Ee,texImage2D:A,texImage3D:nt,pixelStorei:St,getParameter:Rt,updateUBOMapping:dt,uniformBlockBinding:gt,texStorage2D:le,texStorage3D:O,texSubImage2D:je,texSubImage3D:Bt,compressedTexSubImage2D:Ke,compressedTexSubImage3D:ne,scissor:Lt,viewport:It,reset:Ut}}function NN(s,e,i,r,l,c,h){const d=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,m=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),p=new Pe,S=new WeakMap,g=new Set;let v;const M=new WeakMap,b=new Set,N=new FinalizationRegistry(O=>b.delete(O));let x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(O,A){return x?new OffscreenCanvas(O,A):Xc("canvas")}function w(O,A,nt){let Rt=1;const St=le(O);if((St.width>nt||St.height>nt)&&(Rt=nt/Math.max(St.width,St.height)),Rt<1)if(typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&O instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&O instanceof ImageBitmap||typeof VideoFrame<"u"&&O instanceof VideoFrame){const Lt=Math.floor(Rt*St.width),It=Math.floor(Rt*St.height);v===void 0&&(v=y(Lt,It));const dt=A?y(Lt,It):v;return dt.width=Lt,dt.height=It,dt.getContext("2d").drawImage(O,0,0,Lt,It),fe("WebGLRenderer: Texture has been resized from ("+St.width+"x"+St.height+") to ("+Lt+"x"+It+")."),dt}else return"data"in O&&fe("WebGLRenderer: Image in DataTexture is too big ("+St.width+"x"+St.height+")."),O;return O}function P(O){return O.generateMipmaps}function U(O){s.generateMipmap(O)}function z(O){return O.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:O.isWebGL3DRenderTarget?s.TEXTURE_3D:O.isWebGLArrayRenderTarget||O.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function I(O,A,nt,Rt,St,Lt=!1){if(O!==null){if(s[O]!==void 0)return s[O];fe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+O+"'")}let It;Rt&&(It=e.get("EXT_texture_norm16"),It||fe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let dt=A;if(A===s.RED&&(nt===s.FLOAT&&(dt=s.R32F),nt===s.HALF_FLOAT&&(dt=s.R16F),nt===s.UNSIGNED_BYTE&&(dt=s.R8),nt===s.UNSIGNED_SHORT&&It&&(dt=It.R16_EXT),nt===s.SHORT&&It&&(dt=It.R16_SNORM_EXT)),A===s.RED_INTEGER&&(nt===s.UNSIGNED_BYTE&&(dt=s.R8UI),nt===s.UNSIGNED_SHORT&&(dt=s.R16UI),nt===s.UNSIGNED_INT&&(dt=s.R32UI),nt===s.BYTE&&(dt=s.R8I),nt===s.SHORT&&(dt=s.R16I),nt===s.INT&&(dt=s.R32I)),A===s.RG&&(nt===s.FLOAT&&(dt=s.RG32F),nt===s.HALF_FLOAT&&(dt=s.RG16F),nt===s.UNSIGNED_BYTE&&(dt=s.RG8),nt===s.UNSIGNED_SHORT&&It&&(dt=It.RG16_EXT),nt===s.SHORT&&It&&(dt=It.RG16_SNORM_EXT)),A===s.RG_INTEGER&&(nt===s.UNSIGNED_BYTE&&(dt=s.RG8UI),nt===s.UNSIGNED_SHORT&&(dt=s.RG16UI),nt===s.UNSIGNED_INT&&(dt=s.RG32UI),nt===s.BYTE&&(dt=s.RG8I),nt===s.SHORT&&(dt=s.RG16I),nt===s.INT&&(dt=s.RG32I)),A===s.RGB_INTEGER&&(nt===s.UNSIGNED_BYTE&&(dt=s.RGB8UI),nt===s.UNSIGNED_SHORT&&(dt=s.RGB16UI),nt===s.UNSIGNED_INT&&(dt=s.RGB32UI),nt===s.BYTE&&(dt=s.RGB8I),nt===s.SHORT&&(dt=s.RGB16I),nt===s.INT&&(dt=s.RGB32I)),A===s.RGBA_INTEGER&&(nt===s.UNSIGNED_BYTE&&(dt=s.RGBA8UI),nt===s.UNSIGNED_SHORT&&(dt=s.RGBA16UI),nt===s.UNSIGNED_INT&&(dt=s.RGBA32UI),nt===s.BYTE&&(dt=s.RGBA8I),nt===s.SHORT&&(dt=s.RGBA16I),nt===s.INT&&(dt=s.RGBA32I)),A===s.RGB&&(nt===s.UNSIGNED_SHORT&&It&&(dt=It.RGB16_EXT),nt===s.SHORT&&It&&(dt=It.RGB16_SNORM_EXT),nt===s.UNSIGNED_INT_5_9_9_9_REV&&(dt=s.RGB9_E5),nt===s.UNSIGNED_INT_10F_11F_11F_REV&&(dt=s.R11F_G11F_B10F)),A===s.RGBA){const gt=Lt?Vc:we.getTransfer(St);nt===s.FLOAT&&(dt=s.RGBA32F),nt===s.HALF_FLOAT&&(dt=s.RGBA16F),nt===s.UNSIGNED_BYTE&&(dt=gt===Ye?s.SRGB8_ALPHA8:s.RGBA8),nt===s.UNSIGNED_SHORT&&It&&(dt=It.RGBA16_EXT),nt===s.SHORT&&It&&(dt=It.RGBA16_SNORM_EXT),nt===s.UNSIGNED_SHORT_4_4_4_4&&(dt=s.RGBA4),nt===s.UNSIGNED_SHORT_5_5_5_1&&(dt=s.RGB5_A1)}return(dt===s.R16F||dt===s.R32F||dt===s.RG16F||dt===s.RG32F||dt===s.RGBA16F||dt===s.RGBA32F)&&e.get("EXT_color_buffer_float"),dt}function E(O,A){let nt;return O?A===null||A===ua||A===_o?nt=s.DEPTH24_STENCIL8:A===sa?nt=s.DEPTH32F_STENCIL8:A===Dl&&(nt=s.DEPTH24_STENCIL8,fe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===ua||A===_o?nt=s.DEPTH_COMPONENT24:A===sa?nt=s.DEPTH_COMPONENT32F:A===Dl&&(nt=s.DEPTH_COMPONENT16),nt}function D(O,A){return P(O)===!0||O.isFramebufferTexture&&O.minFilter!==Hn&&O.minFilter!==ii?Math.log2(Math.max(A.width,A.height))+1:O.mipmaps.length>0?O.mipmaps.length:O.isCompressedTexture&&Array.isArray(O.image)?A.mipmaps.length:1}function J(O){const A=new WeakRef(O);r.get(O).__ref=A,b.add(A),N.register(O,A,A)}function F(O){const A=r.get(O).__ref;A!==void 0&&(b.delete(A),N.unregister(A))}function X(O){lt(O.target)}function $(O){G(O.target)}function lt(O){O.removeEventListener("dispose",X),F(O),Y(O),O.isVideoTexture&&S.delete(O),O.isHTMLTexture&&g.delete(O)}function G(O){O.removeEventListener("dispose",$),F(O),ct(O)}function et(){for(const O of b){const A=O.deref();A!==void 0&&(A.isRenderTarget===!0?G(A):lt(A))}b.clear(),g.clear()}function Y(O){const A=r.get(O);if(A.__webglInit===void 0)return;const nt=O.source,Rt=M.get(nt);if(Rt){const St=Rt[A.__cacheKey];St.usedTimes--,St.usedTimes===0&&q(O),Object.keys(Rt).length===0&&M.delete(nt)}r.remove(O)}function q(O){const A=r.get(O);s.deleteTexture(A.__webglTexture);const nt=O.source,Rt=M.get(nt);delete Rt[A.__cacheKey],h.memory.textures--}function ct(O){const A=r.get(O);A.__depthDisposeCallback&&A.__depthDisposeCallback();const nt=O.depthTexture;if(nt&&nt.renderTarget===O&&lt(nt),O.isWebGLCubeRenderTarget)for(let St=0;St<6;St++){if(Array.isArray(A.__webglFramebuffer[St]))for(let Lt=0;Lt<A.__webglFramebuffer[St].length;Lt++)s.deleteFramebuffer(A.__webglFramebuffer[St][Lt]);else s.deleteFramebuffer(A.__webglFramebuffer[St]);A.__webglDepthbuffer&&s.deleteRenderbuffer(A.__webglDepthbuffer[St])}else{if(Array.isArray(A.__webglFramebuffer))for(let St=0;St<A.__webglFramebuffer.length;St++)s.deleteFramebuffer(A.__webglFramebuffer[St]);else s.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&s.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&s.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let St=0;St<A.__webglColorRenderbuffer.length;St++)A.__webglColorRenderbuffer[St]&&s.deleteRenderbuffer(A.__webglColorRenderbuffer[St]);A.__webglDepthRenderbuffer&&s.deleteRenderbuffer(A.__webglDepthRenderbuffer)}const Rt=O.textures;for(let St=0,Lt=Rt.length;St<Lt;St++){const It=r.get(Rt[St]);It.__webglTexture&&(s.deleteTexture(It.__webglTexture),h.memory.textures--),r.remove(Rt[St])}r.remove(O)}let at=0;function ht(){at=0}function yt(){return at}function qt(O){at=O}function ee(){const O=at;return O>=l.maxTextures&&fe("WebGLTextures: Trying to use "+(O+1)+" texture units while this GPU supports only "+l.maxTextures),at+=1,O}function L(O){const A=[];return A.push(O.wrapS),A.push(O.wrapT),A.push(O.wrapR||0),A.push(O.magFilter),A.push(O.minFilter),A.push(O.anisotropy),A.push(O.internalFormat),A.push(O.format),A.push(O.type),A.push(O.generateMipmaps),A.push(O.mipmapsAutoUpdate),A.push(O.premultiplyAlpha),A.push(O.flipY),A.push(O.unpackAlignment),A.push(O.colorSpace),A.join()}function Q(O,A){const nt=r.get(O);if(O.isVideoTexture&&Ke(O),O.isRenderTargetTexture===!1&&O.isExternalTexture!==!0&&O.version>0&&nt.__version!==O.version){const Rt=O.image;if(Rt===null)fe("WebGLRenderer: Texture marked for update but no image data found.");else if(Rt.complete===!1)fe("WebGLRenderer: Texture marked for update but image is incomplete");else{Oe(nt,O,A);return}}else O.isExternalTexture&&(nt.__webglTexture=O.sourceTexture?O.sourceTexture:null);i.bindTexture(s.TEXTURE_2D,nt.__webglTexture,s.TEXTURE0+A)}function xt(O,A){const nt=r.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&nt.__version!==O.version){Oe(nt,O,A);return}else O.isExternalTexture&&(nt.__webglTexture=O.sourceTexture?O.sourceTexture:null);i.bindTexture(s.TEXTURE_2D_ARRAY,nt.__webglTexture,s.TEXTURE0+A)}function Et(O,A){const nt=r.get(O);if(O.isRenderTargetTexture===!1&&O.version>0&&nt.__version!==O.version){Oe(nt,O,A);return}i.bindTexture(s.TEXTURE_3D,nt.__webglTexture,s.TEXTURE0+A)}function Tt(O,A){const nt=r.get(O);if(O.version>0&&nt.__version!==O.version){Ce(nt,O,A);return}i.bindTexture(s.TEXTURE_CUBE_MAP,nt.__webglTexture,s.TEXTURE0+A)}const Gt={[Ap]:s.REPEAT,[Ua]:s.CLAMP_TO_EDGE,[Rp]:s.MIRRORED_REPEAT},$t={[Hn]:s.NEAREST,[Zb]:s.NEAREST_MIPMAP_NEAREST,[ac]:s.NEAREST_MIPMAP_LINEAR,[ii]:s.LINEAR,[Bd]:s.LINEAR_MIPMAP_NEAREST,[yr]:s.LINEAR_MIPMAP_LINEAR},Mt={[t1]:s.NEVER,[QS]:s.ALWAYS,[e1]:s.LESS,[KS]:s.LEQUAL,[n1]:s.EQUAL,[ZS]:s.GEQUAL,[i1]:s.GREATER,[a1]:s.NOTEQUAL};function Nt(O,A){if(A.type===sa&&e.has("OES_texture_float_linear")===!1&&(A.magFilter===ii||A.magFilter===Bd||A.magFilter===ac||A.magFilter===yr||A.minFilter===ii||A.minFilter===Bd||A.minFilter===ac||A.minFilter===yr)&&fe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(O,s.TEXTURE_WRAP_S,Gt[A.wrapS]),s.texParameteri(O,s.TEXTURE_WRAP_T,Gt[A.wrapT]),(O===s.TEXTURE_3D||O===s.TEXTURE_2D_ARRAY)&&s.texParameteri(O,s.TEXTURE_WRAP_R,Gt[A.wrapR]),s.texParameteri(O,s.TEXTURE_MAG_FILTER,$t[A.magFilter]),s.texParameteri(O,s.TEXTURE_MIN_FILTER,$t[A.minFilter]),A.compareFunction&&(s.texParameteri(O,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(O,s.TEXTURE_COMPARE_FUNC,Mt[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===Hn||A.minFilter!==ac&&A.minFilter!==yr||A.type===sa&&e.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||r.get(A).__currentAnisotropy){const nt=e.get("EXT_texture_filter_anisotropic");s.texParameterf(O,nt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,l.getMaxAnisotropy())),r.get(A).__currentAnisotropy=A.anisotropy}}}function xe(O,A){let nt=!1;O.__webglInit===void 0&&(O.__webglInit=!0,A.addEventListener("dispose",X),J(A));const Rt=A.source;let St=M.get(Rt);St===void 0&&(St={},M.set(Rt,St));const Lt=L(A);if(Lt!==O.__cacheKey){St[Lt]===void 0&&(St[Lt]={texture:s.createTexture(),usedTimes:0},h.memory.textures++,nt=!0),St[Lt].usedTimes++;const It=St[O.__cacheKey];It!==void 0&&(St[O.__cacheKey].usedTimes--,It.usedTimes===0&&q(A)),O.__cacheKey=Lt,O.__webglTexture=St[Lt].texture}return nt}function ge(O,A,nt){return Math.floor(Math.floor(O/nt)/A)}function Je(O,A,nt,Rt){const Lt=O.updateRanges;if(Lt.length===0)i.texSubImage2D(s.TEXTURE_2D,0,0,0,A.width,A.height,nt,Rt,A.data);else{Lt.sort((H,mt)=>H.start-mt.start);let It=0;for(let H=1;H<Lt.length;H++){const mt=Lt[It],pt=Lt[H],Ot=mt.start+mt.count,Ct=ge(pt.start,A.width,4),Pt=ge(mt.start,A.width,4);pt.start<=Ot+1&&Ct===Pt&&ge(pt.start+pt.count-1,A.width,4)===Ct?mt.count=Math.max(mt.count,pt.start+pt.count-mt.start):(++It,Lt[It]=pt)}Lt.length=It+1;const dt=i.getParameter(s.UNPACK_ROW_LENGTH),gt=i.getParameter(s.UNPACK_SKIP_PIXELS),Ut=i.getParameter(s.UNPACK_SKIP_ROWS);i.pixelStorei(s.UNPACK_ROW_LENGTH,A.width);for(let H=0,mt=Lt.length;H<mt;H++){const pt=Lt[H],Ot=Math.floor(pt.start/4),Ct=Math.ceil(pt.count/4),Pt=Ot%A.width,Jt=Math.floor(Ot/A.width),ae=Ct,At=1;i.pixelStorei(s.UNPACK_SKIP_PIXELS,Pt),i.pixelStorei(s.UNPACK_SKIP_ROWS,Jt),i.texSubImage2D(s.TEXTURE_2D,0,Pt,Jt,ae,At,nt,Rt,A.data)}O.clearUpdateRanges(),i.pixelStorei(s.UNPACK_ROW_LENGTH,dt),i.pixelStorei(s.UNPACK_SKIP_PIXELS,gt),i.pixelStorei(s.UNPACK_SKIP_ROWS,Ut)}}function Oe(O,A,nt){let Rt=s.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(Rt=s.TEXTURE_2D_ARRAY),A.isData3DTexture&&(Rt=s.TEXTURE_3D);const St=xe(O,A),Lt=A.source;i.bindTexture(Rt,O.__webglTexture,s.TEXTURE0+nt);const It=r.get(Lt);if(Lt.version!==It.__version||St===!0){if(i.activeTexture(s.TEXTURE0+nt),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){const At=we.getPrimaries(we.workingColorSpace),Yt=A.colorSpace===xr?null:we.getPrimaries(A.colorSpace),de=A.colorSpace===xr||At===Yt?s.NONE:s.BROWSER_DEFAULT_WEBGL;i.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,A.flipY),i.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),i.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,de)}i.pixelStorei(s.UNPACK_ALIGNMENT,A.unpackAlignment);let gt=w(A.image,!1,l.maxTextureSize);gt=ne(A,gt);const Ut=c.convert(A.format,A.colorSpace),H=c.convert(A.type);let mt=I(A.internalFormat,Ut,H,A.normalized,A.colorSpace,A.isVideoTexture);Nt(Rt,A);let pt;const Ot=A.mipmaps,Ct=A.isVideoTexture!==!0,Pt=It.__version===void 0||St===!0,Jt=Lt.dataReady,ae=D(A,gt);if(A.isDepthTexture)mt=E(A.format===Mr,A.type),Pt&&(Ct?i.texStorage2D(s.TEXTURE_2D,1,mt,gt.width,gt.height):i.texImage2D(s.TEXTURE_2D,0,mt,gt.width,gt.height,0,Ut,H,null));else if(A.isDataTexture)if(Ot.length>0){Ct&&Pt&&i.texStorage2D(s.TEXTURE_2D,ae,mt,Ot[0].width,Ot[0].height);for(let At=0,Yt=Ot.length;At<Yt;At++)pt=Ot[At],Ct?Jt&&i.texSubImage2D(s.TEXTURE_2D,At,0,0,pt.width,pt.height,Ut,H,pt.data):i.texImage2D(s.TEXTURE_2D,At,mt,pt.width,pt.height,0,Ut,H,pt.data);A.generateMipmaps=!1}else Ct?(Pt&&i.texStorage2D(s.TEXTURE_2D,ae,mt,gt.width,gt.height),Jt&&Je(A,gt,Ut,H)):i.texImage2D(s.TEXTURE_2D,0,mt,gt.width,gt.height,0,Ut,H,gt.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){Ct&&Pt&&i.texStorage3D(s.TEXTURE_2D_ARRAY,ae,mt,Ot[0].width,Ot[0].height,gt.depth);for(let At=0,Yt=Ot.length;At<Yt;At++)if(pt=Ot[At],A.format!==oa)if(Ut!==null)if(Ct){if(Jt)if(A.layerUpdates.size>0){const de=bx(pt.width,pt.height,A.format,A.type);for(const Vt of A.layerUpdates){const Ie=pt.data.subarray(Vt*de/pt.data.BYTES_PER_ELEMENT,(Vt+1)*de/pt.data.BYTES_PER_ELEMENT);i.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,At,0,0,Vt,pt.width,pt.height,1,Ut,Ie)}}else i.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,At,0,0,0,pt.width,pt.height,gt.depth,Ut,pt.data)}else i.compressedTexImage3D(s.TEXTURE_2D_ARRAY,At,mt,pt.width,pt.height,gt.depth,0,pt.data,0,0);else fe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ct?Jt&&i.texSubImage3D(s.TEXTURE_2D_ARRAY,At,0,0,0,pt.width,pt.height,gt.depth,Ut,H,pt.data):i.texImage3D(s.TEXTURE_2D_ARRAY,At,mt,pt.width,pt.height,gt.depth,0,Ut,H,pt.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{Ct&&Pt&&i.texStorage2D(s.TEXTURE_2D,ae,mt,Ot[0].width,Ot[0].height);for(let At=0,Yt=Ot.length;At<Yt;At++)pt=Ot[At],A.format!==oa?Ut!==null?Ct?Jt&&i.compressedTexSubImage2D(s.TEXTURE_2D,At,0,0,pt.width,pt.height,Ut,pt.data):i.compressedTexImage2D(s.TEXTURE_2D,At,mt,pt.width,pt.height,0,pt.data):fe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ct?Jt&&i.texSubImage2D(s.TEXTURE_2D,At,0,0,pt.width,pt.height,Ut,H,pt.data):i.texImage2D(s.TEXTURE_2D,At,mt,pt.width,pt.height,0,Ut,H,pt.data)}else if(A.isDataArrayTexture)if(Ct){if(Pt&&i.texStorage3D(s.TEXTURE_2D_ARRAY,ae,mt,gt.width,gt.height,gt.depth),Jt)if(A.layerUpdates.size>0){const At=bx(gt.width,gt.height,A.format,A.type);for(const Yt of A.layerUpdates){const de=gt.data.subarray(Yt*At/gt.data.BYTES_PER_ELEMENT,(Yt+1)*At/gt.data.BYTES_PER_ELEMENT);i.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Yt,gt.width,gt.height,1,Ut,H,de)}A.clearLayerUpdates()}else i.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,gt.width,gt.height,gt.depth,Ut,H,gt.data)}else i.texImage3D(s.TEXTURE_2D_ARRAY,0,mt,gt.width,gt.height,gt.depth,0,Ut,H,gt.data);else if(A.isData3DTexture)Ct?(Pt&&i.texStorage3D(s.TEXTURE_3D,ae,mt,gt.width,gt.height,gt.depth),Jt&&i.texSubImage3D(s.TEXTURE_3D,0,0,0,0,gt.width,gt.height,gt.depth,Ut,H,gt.data)):i.texImage3D(s.TEXTURE_3D,0,mt,gt.width,gt.height,gt.depth,0,Ut,H,gt.data);else if(A.isFramebufferTexture){if(Pt)if(Ct)i.texStorage2D(s.TEXTURE_2D,ae,mt,gt.width,gt.height);else{let At=gt.width,Yt=gt.height;for(let de=0;de<ae;de++)i.texImage2D(s.TEXTURE_2D,de,mt,At,Yt,0,Ut,H,null),At>>=1,Yt>>=1}}else if(A.isHTMLTexture){if("texElementImage2D"in s){const At=s.canvas;if(At.hasAttribute("layoutsubtree")||At.setAttribute("layoutsubtree","true"),gt.parentNode!==At){At.appendChild(gt),g.add(A),At.onpaint=Yt=>{const de=Yt.changedElements;for(const Vt of g)de.includes(Vt.image)&&(Vt.needsUpdate=!0)},At.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,gt);else{const de=s.RGBA,Vt=s.RGBA,Ie=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,de,Vt,Ie,gt)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(Ot.length>0){if(Ct&&Pt){const At=le(Ot[0]);i.texStorage2D(s.TEXTURE_2D,ae,mt,At.width,At.height)}for(let At=0,Yt=Ot.length;At<Yt;At++)pt=Ot[At],Ct?Jt&&i.texSubImage2D(s.TEXTURE_2D,At,0,0,Ut,H,pt):i.texImage2D(s.TEXTURE_2D,At,mt,Ut,H,pt);A.generateMipmaps=!1}else if(Ct){if(Pt){const At=le(gt);i.texStorage2D(s.TEXTURE_2D,ae,mt,At.width,At.height)}Jt&&i.texSubImage2D(s.TEXTURE_2D,0,0,0,Ut,H,gt)}else i.texImage2D(s.TEXTURE_2D,0,mt,Ut,H,gt);P(A)&&A.mipmapsAutoUpdate===!0&&U(Rt),It.__version=Lt.version,A.onUpdate&&A.onUpdate(A)}O.__version=A.version}function Ce(O,A,nt){if(A.image.length!==6)return;const Rt=xe(O,A),St=A.source;i.bindTexture(s.TEXTURE_CUBE_MAP,O.__webglTexture,s.TEXTURE0+nt);const Lt=r.get(St);if(St.version!==Lt.__version||Rt===!0){i.activeTexture(s.TEXTURE0+nt);const It=we.getPrimaries(we.workingColorSpace),dt=A.colorSpace===xr?null:we.getPrimaries(A.colorSpace),gt=A.colorSpace===xr||It===dt?s.NONE:s.BROWSER_DEFAULT_WEBGL;i.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,A.flipY),i.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),i.pixelStorei(s.UNPACK_ALIGNMENT,A.unpackAlignment),i.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,gt);const Ut=A.isCompressedTexture||A.image[0].isCompressedTexture,H=A.image[0]&&A.image[0].isDataTexture,mt=[];for(let Vt=0;Vt<6;Vt++)!Ut&&!H?mt[Vt]=w(A.image[Vt],!0,l.maxCubemapSize):mt[Vt]=H?A.image[Vt].image:A.image[Vt],mt[Vt]=ne(A,mt[Vt]);const pt=mt[0],Ot=c.convert(A.format,A.colorSpace),Ct=c.convert(A.type);let Pt=I(A.internalFormat,Ot,Ct,A.normalized,A.colorSpace);const Jt=A.isVideoTexture!==!0,ae=Lt.__version===void 0||Rt===!0,At=St.dataReady;let Yt=D(A,pt);Nt(s.TEXTURE_CUBE_MAP,A);let de;if(A.isDepthTexture){if(Pt=E(A.format===Mr,A.type),ae)if(Jt)i.texStorage2D(s.TEXTURE_CUBE_MAP,1,Pt,pt.width,pt.height);else for(let Vt=0;Vt<6;Vt++)i.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,Pt,pt.width,pt.height,0,Ot,Ct,null)}else if(Ut){Jt&&ae&&i.texStorage2D(s.TEXTURE_CUBE_MAP,Yt,Pt,pt.width,pt.height);for(let Vt=0;Vt<6;Vt++){de=mt[Vt].mipmaps;for(let Ie=0;Ie<de.length;Ie++){const on=de[Ie];A.format!==oa?Ot!==null?Jt?At&&i.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie,0,0,on.width,on.height,Ot,on.data):i.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie,Pt,on.width,on.height,0,on.data):fe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Jt?At&&i.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie,0,0,on.width,on.height,Ot,Ct,on.data):i.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie,Pt,on.width,on.height,0,Ot,Ct,on.data)}}}else{if(de=A.mipmaps,Jt&&ae){de.length>0&&Yt++;const Vt=le(mt[0]);i.texStorage2D(s.TEXTURE_CUBE_MAP,Yt,Pt,Vt.width,Vt.height)}for(let Vt=0;Vt<6;Vt++)if(H){Jt?At&&i.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,0,0,mt[Vt].width,mt[Vt].height,Ot,Ct,mt[Vt].data):i.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,Pt,mt[Vt].width,mt[Vt].height,0,Ot,Ct,mt[Vt].data);for(let Ie=0;Ie<de.length;Ie++){const ri=de[Ie].image[Vt].image;Jt?At&&i.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie+1,0,0,ri.width,ri.height,Ot,Ct,ri.data):i.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie+1,Pt,ri.width,ri.height,0,Ot,Ct,ri.data)}}else{Jt?At&&i.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,0,0,Ot,Ct,mt[Vt]):i.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,0,Pt,Ot,Ct,mt[Vt]);for(let Ie=0;Ie<de.length;Ie++){const on=de[Ie];Jt?At&&i.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie+1,0,0,Ot,Ct,on.image[Vt]):i.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Vt,Ie+1,Pt,Ot,Ct,on.image[Vt])}}}P(A)&&A.mipmapsAutoUpdate===!0&&U(s.TEXTURE_CUBE_MAP),Lt.__version=St.version,A.onUpdate&&A.onUpdate(A)}O.__version=A.version}function re(O,A,nt,Rt,St,Lt){const It=c.convert(nt.format,nt.colorSpace),dt=c.convert(nt.type),gt=I(nt.internalFormat,It,dt,nt.normalized,nt.colorSpace),Ut=r.get(A),H=r.get(nt);if(H.__renderTarget=A,!Ut.__hasExternalTextures){const mt=Math.max(1,A.width>>Lt),pt=Math.max(1,A.height>>Lt);St===s.TEXTURE_3D||St===s.TEXTURE_2D_ARRAY?i.texImage3D(St,Lt,gt,mt,pt,A.depth,0,It,dt,null):i.texImage2D(St,Lt,gt,mt,pt,0,It,dt,null)}i.bindFramebuffer(s.FRAMEBUFFER,O),Bt(A)?d.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Rt,St,H.__webglTexture,0,je(A)):(St===s.TEXTURE_2D||St>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&St<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,Rt,St,H.__webglTexture,Lt),i.bindFramebuffer(s.FRAMEBUFFER,null)}function sn(O,A,nt){if(s.bindRenderbuffer(s.RENDERBUFFER,O),A.depthBuffer){const Rt=A.depthTexture,St=Rt&&Rt.isDepthTexture?Rt.type:null,Lt=E(A.stencilBuffer,St),It=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;Bt(A)?d.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,je(A),Lt,A.width,A.height):nt?s.renderbufferStorageMultisample(s.RENDERBUFFER,je(A),Lt,A.width,A.height):s.renderbufferStorage(s.RENDERBUFFER,Lt,A.width,A.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,It,s.RENDERBUFFER,O)}else{const Rt=A.textures;for(let St=0;St<Rt.length;St++){const Lt=Rt[St],It=c.convert(Lt.format,Lt.colorSpace),dt=c.convert(Lt.type),gt=I(Lt.internalFormat,It,dt,Lt.normalized,Lt.colorSpace);Bt(A)?d.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,je(A),gt,A.width,A.height):nt?s.renderbufferStorageMultisample(s.RENDERBUFFER,je(A),gt,A.width,A.height):s.renderbufferStorage(s.RENDERBUFFER,gt,A.width,A.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function $e(O,A,nt){const Rt=A.isWebGLCubeRenderTarget===!0;if(i.bindFramebuffer(s.FRAMEBUFFER,O),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const St=r.get(A.depthTexture);St.__renderTarget=A;const Lt=Rt?A.depthTexture.image[0]:A.depthTexture.image;(!St.__webglTexture||Lt.width!==A.width||Lt.height!==A.height)&&(Lt.width=A.width,Lt.height=A.height,A.depthTexture.needsUpdate=!0),Rt?Tt(A.depthTexture,0):Q(A.depthTexture,0);const It=St.__webglTexture,dt=je(A),gt=Rt?s.TEXTURE_CUBE_MAP_POSITIVE_X+nt:s.TEXTURE_2D,Ut=A.depthTexture.format===Mr?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(A.depthTexture.format===Er)Bt(A)?d.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Ut,gt,It,0,dt):s.framebufferTexture2D(s.FRAMEBUFFER,Ut,gt,It,0);else if(A.depthTexture.format===Mr)Bt(A)?d.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Ut,gt,It,0,dt):s.framebufferTexture2D(s.FRAMEBUFFER,Ut,gt,It,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function kt(O){const A=r.get(O),nt=O.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==O.depthTexture){const Rt=O.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),Rt){const St=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,Rt.removeEventListener("dispose",St)};Rt.addEventListener("dispose",St),A.__depthDisposeCallback=St}A.__boundDepthTexture=Rt}if(O.depthTexture&&!A.__autoAllocateDepthBuffer)if(nt)for(let Rt=0;Rt<6;Rt++)$e(A.__webglFramebuffer[Rt],O,Rt);else O.texture.mipmaps.length>0?$e(A.__webglFramebuffer[0],O,0):$e(A.__webglFramebuffer,O,0);else if(nt){A.__webglDepthbuffer=[];for(let Rt=0;Rt<6;Rt++)if(i.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer[Rt]),A.__webglDepthbuffer[Rt]===void 0)A.__webglDepthbuffer[Rt]=s.createRenderbuffer(),sn(A.__webglDepthbuffer[Rt],O,!1);else{const St=O.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Lt=A.__webglDepthbuffer[Rt];s.bindRenderbuffer(s.RENDERBUFFER,Lt),s.framebufferRenderbuffer(s.FRAMEBUFFER,St,s.RENDERBUFFER,Lt)}}else if(O.texture.mipmaps.length>0?i.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer[0]):i.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=s.createRenderbuffer(),sn(A.__webglDepthbuffer,O,!1);else{const St=O.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Lt=A.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,Lt),s.framebufferRenderbuffer(s.FRAMEBUFFER,St,s.RENDERBUFFER,Lt)}i.bindFramebuffer(s.FRAMEBUFFER,null)}function ie(O,A,nt){const Rt=r.get(O);A!==void 0&&re(Rt.__webglFramebuffer,O,O.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),nt!==void 0&&kt(O)}function He(O){const A=O.texture,nt=r.get(O),Rt=r.get(A);O.addEventListener("dispose",$),J(O);const St=O.textures,Lt=O.isWebGLCubeRenderTarget===!0,It=St.length>1;if(It||(Rt.__webglTexture===void 0&&(Rt.__webglTexture=s.createTexture()),Rt.__version=A.version,h.memory.textures++),Lt){nt.__webglFramebuffer=[];for(let dt=0;dt<6;dt++)if(A.mipmaps.length>0){nt.__webglFramebuffer[dt]=[];for(let gt=0;gt<A.mipmaps.length;gt++)nt.__webglFramebuffer[dt][gt]=s.createFramebuffer()}else nt.__webglFramebuffer[dt]=s.createFramebuffer()}else{if(A.mipmaps.length>0){nt.__webglFramebuffer=[];for(let dt=0;dt<A.mipmaps.length;dt++)nt.__webglFramebuffer[dt]=s.createFramebuffer()}else nt.__webglFramebuffer=s.createFramebuffer();if(It)for(let dt=0,gt=St.length;dt<gt;dt++){const Ut=r.get(St[dt]);Ut.__webglTexture===void 0&&(Ut.__webglTexture=s.createTexture(),h.memory.textures++)}if(O.samples>0&&Bt(O)===!1){nt.__webglMultisampledFramebuffer=s.createFramebuffer(),nt.__webglColorRenderbuffer=[],i.bindFramebuffer(s.FRAMEBUFFER,nt.__webglMultisampledFramebuffer);for(let dt=0;dt<St.length;dt++){const gt=St[dt];nt.__webglColorRenderbuffer[dt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,nt.__webglColorRenderbuffer[dt]);const Ut=c.convert(gt.format,gt.colorSpace),H=c.convert(gt.type),mt=I(gt.internalFormat,Ut,H,gt.normalized,gt.colorSpace,O.isXRRenderTarget===!0),pt=je(O);s.renderbufferStorageMultisample(s.RENDERBUFFER,pt,mt,O.width,O.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.RENDERBUFFER,nt.__webglColorRenderbuffer[dt])}s.bindRenderbuffer(s.RENDERBUFFER,null),O.depthBuffer&&(nt.__webglDepthRenderbuffer=s.createRenderbuffer(),sn(nt.__webglDepthRenderbuffer,O,!0)),i.bindFramebuffer(s.FRAMEBUFFER,null)}}if(Lt){i.bindTexture(s.TEXTURE_CUBE_MAP,Rt.__webglTexture),Nt(s.TEXTURE_CUBE_MAP,A);for(let dt=0;dt<6;dt++)if(A.mipmaps.length>0)for(let gt=0;gt<A.mipmaps.length;gt++)re(nt.__webglFramebuffer[dt][gt],O,A,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,gt);else re(nt.__webglFramebuffer[dt],O,A,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0);P(A)?U(s.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),i.unbindTexture()}else if(It){for(let dt=0,gt=St.length;dt<gt;dt++){const Ut=St[dt],H=r.get(Ut);let mt=s.TEXTURE_2D;(O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(mt=O.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),i.bindTexture(mt,H.__webglTexture),Nt(mt,Ut),re(nt.__webglFramebuffer,O,Ut,s.COLOR_ATTACHMENT0+dt,mt,0),P(Ut)&&U(mt)}i.unbindTexture()}else{let dt=s.TEXTURE_2D;if((O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(dt=O.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),i.bindTexture(dt,Rt.__webglTexture),Nt(dt,A),A.mipmaps.length>0)for(let gt=0;gt<A.mipmaps.length;gt++)re(nt.__webglFramebuffer[gt],O,A,s.COLOR_ATTACHMENT0,dt,gt);else re(nt.__webglFramebuffer,O,A,s.COLOR_ATTACHMENT0,dt,0);P(A)?U(dt):A.mipmaps.length>0&&s.texParameteri(dt,s.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),i.unbindTexture()}O.depthBuffer&&kt(O)}function W(O){const A=O.textures;for(let nt=0,Rt=A.length;nt<Rt;nt++){const St=A[nt];if(P(St)&&St.mipmapsAutoUpdate===!0){const Lt=z(O),It=r.get(St).__webglTexture;i.bindTexture(Lt,It),U(Lt),i.unbindTexture()}}}const dn=[];function Ee(O){if(O.samples>0){if(Bt(O)===!1){const A=O.textures,nt=O.width,Rt=O.height;let St=s.COLOR_BUFFER_BIT;const Lt=O.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,It=r.get(O),dt=A.length>1;if(dt)for(let Ut=0;Ut<A.length;Ut++)i.bindFramebuffer(s.FRAMEBUFFER,It.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Ut,s.RENDERBUFFER,null),i.bindFramebuffer(s.FRAMEBUFFER,It.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Ut,s.TEXTURE_2D,null,0);i.bindFramebuffer(s.READ_FRAMEBUFFER,It.__webglMultisampledFramebuffer),O.texture.mipmaps.length>0?i.bindFramebuffer(s.DRAW_FRAMEBUFFER,It.__webglFramebuffer[0]):i.bindFramebuffer(s.DRAW_FRAMEBUFFER,It.__webglFramebuffer);for(let Ut=0;Ut<A.length;Ut++){if(O.resolveDepthBuffer&&(O.depthBuffer&&(St|=s.DEPTH_BUFFER_BIT),O.stencilBuffer&&O.resolveStencilBuffer&&(St|=s.STENCIL_BUFFER_BIT)),dt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,It.__webglColorRenderbuffer[Ut]);const H=r.get(A[Ut]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,H,0)}s.blitFramebuffer(0,0,nt,Rt,0,0,nt,Rt,St,s.NEAREST),m===!0&&(dn.length=0,dn.push(s.COLOR_ATTACHMENT0+Ut),O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&dn.push(Lt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,dn))}if(i.bindFramebuffer(s.READ_FRAMEBUFFER,null),i.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),dt)for(let Ut=0;Ut<A.length;Ut++){i.bindFramebuffer(s.FRAMEBUFFER,It.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Ut,s.RENDERBUFFER,It.__webglColorRenderbuffer[Ut]);const H=r.get(A[Ut]).__webglTexture;i.bindFramebuffer(s.FRAMEBUFFER,It.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Ut,s.TEXTURE_2D,H,0)}i.bindFramebuffer(s.DRAW_FRAMEBUFFER,It.__webglMultisampledFramebuffer)}else if(O.depthBuffer&&O.storeMultisampledDepthBuffer===!1&&m){const A=O.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[A])}}}function je(O){return Math.min(l.maxSamples,O.samples)}function Bt(O){const A=r.get(O);return O.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Ke(O){const A=h.render.frame;S.get(O)!==A&&(S.set(O,A),O.update())}function ne(O,A){const nt=O.colorSpace,Rt=O.format,St=O.type;return O.isCompressedTexture===!0||O.isVideoTexture===!0||nt!==Gc&&nt!==xr&&(we.getTransfer(nt)===Ye?(Rt!==oa||St!==Di)&&fe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Fe("WebGLTextures: Unsupported texture color space:",nt)),A}function le(O){return typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement?(p.width=O.naturalWidth||O.width,p.height=O.naturalHeight||O.height):typeof VideoFrame<"u"&&O instanceof VideoFrame?(p.width=O.displayWidth,p.height=O.displayHeight):(p.width=O.width,p.height=O.height),p}this.allocateTextureUnit=ee,this.resetTextureUnits=ht,this.getTextureUnits=yt,this.setTextureUnits=qt,this.setTexture2D=Q,this.setTexture2DArray=xt,this.setTexture3D=Et,this.setTextureCube=Tt,this.rebindTextures=ie,this.setupRenderTarget=He,this.updateRenderTargetMipmap=W,this.updateMultisampleRenderTarget=Ee,this.setupDepthRenderbuffer=kt,this.setupFrameBufferTexture=re,this.useMultisampledRTT=Bt,this.dispose=et}function wN(s,e){function i(r,l=xr){let c;const h=we.getTransfer(l);if(r===Di)return s.UNSIGNED_BYTE;if(r===_m)return s.UNSIGNED_SHORT_4_4_4_4;if(r===vm)return s.UNSIGNED_SHORT_5_5_5_1;if(r===XS)return s.UNSIGNED_INT_5_9_9_9_REV;if(r===qS)return s.UNSIGNED_INT_10F_11F_11F_REV;if(r===VS)return s.BYTE;if(r===kS)return s.SHORT;if(r===Dl)return s.UNSIGNED_SHORT;if(r===gm)return s.INT;if(r===ua)return s.UNSIGNED_INT;if(r===sa)return s.FLOAT;if(r===ca)return s.HALF_FLOAT;if(r===WS)return s.ALPHA;if(r===YS)return s.RGB;if(r===oa)return s.RGBA;if(r===Er)return s.DEPTH_COMPONENT;if(r===Mr)return s.DEPTH_STENCIL;if(r===jS)return s.RED;if(r===xm)return s.RED_INTEGER;if(r===ns)return s.RG;if(r===Sm)return s.RG_INTEGER;if(r===ym)return s.RGBA_INTEGER;if(r===Cc||r===Nc||r===wc||r===Dc)if(h===Ye)if(c=e.get("WEBGL_compressed_texture_s3tc_srgb"),c!==null){if(r===Cc)return c.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Nc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===wc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===Dc)return c.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(c=e.get("WEBGL_compressed_texture_s3tc"),c!==null){if(r===Cc)return c.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Nc)return c.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===wc)return c.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===Dc)return c.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===Cp||r===Np||r===wp||r===Dp)if(c=e.get("WEBGL_compressed_texture_pvrtc"),c!==null){if(r===Cp)return c.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===Np)return c.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===wp)return c.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===Dp)return c.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===Lp||r===Up||r===Op||r===Pp||r===Ip||r===Fc||r===zp)if(c=e.get("WEBGL_compressed_texture_etc"),c!==null){if(r===Lp||r===Up)return h===Ye?c.COMPRESSED_SRGB8_ETC2:c.COMPRESSED_RGB8_ETC2;if(r===Op)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:c.COMPRESSED_RGBA8_ETC2_EAC;if(r===Pp)return c.COMPRESSED_R11_EAC;if(r===Ip)return c.COMPRESSED_SIGNED_R11_EAC;if(r===Fc)return c.COMPRESSED_RG11_EAC;if(r===zp)return c.COMPRESSED_SIGNED_RG11_EAC}else return null;if(r===Bp||r===Fp||r===Hp||r===Gp||r===Vp||r===kp||r===Xp||r===qp||r===Wp||r===Yp||r===jp||r===Kp||r===Zp||r===Qp)if(c=e.get("WEBGL_compressed_texture_astc"),c!==null){if(r===Bp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:c.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===Fp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:c.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===Hp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:c.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===Gp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:c.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===Vp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:c.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===kp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:c.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===Xp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:c.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===qp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:c.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===Wp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:c.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===Yp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:c.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===jp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:c.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===Kp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:c.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===Zp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:c.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Qp)return h===Ye?c.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:c.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===Jp||r===$p||r===tm)if(c=e.get("EXT_texture_compression_bptc"),c!==null){if(r===Jp)return h===Ye?c.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:c.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===$p)return c.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===tm)return c.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===em||r===nm||r===Hc||r===im)if(c=e.get("EXT_texture_compression_rgtc"),c!==null){if(r===em)return c.COMPRESSED_RED_RGTC1_EXT;if(r===nm)return c.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Hc)return c.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===im)return c.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===_o?s.UNSIGNED_INT_24_8:s[r]!==void 0?s[r]:null}return{convert:i}}const DN=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,LN=`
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

}`;class UN{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,i){if(this.texture===null){const r=new sy(e.texture);(e.depthNear!==i.depthNear||e.depthFar!==i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){const i=e.cameras[0].viewport,r=new br({vertexShader:DN,fragmentShader:LN,uniforms:{depthColor:{value:this.texture},depthWidth:{value:i.z},depthHeight:{value:i.w}}});this.mesh=new Tr(new Pl(20,20),r)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class ON extends as{constructor(e,i){super();const r=this;let l=null,c=1,h=null,d="local-floor",m=1,p=null,S=null,g=null,v=null,M=null,b=null;const N=typeof XRWebGLBinding<"u",x=new UN,y={},w=i.getContextAttributes();let P=null,U=null;const z=[],I=[],E=new Pe;let D=null,J=null;const F=new aa;F.viewport=new hn;const X=new aa;X.viewport=new hn;const $=[F,X],lt=new W1;let G=null,et=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(L){let Q=z[L];return Q===void 0&&(Q=new Yd,z[L]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(L){let Q=z[L];return Q===void 0&&(Q=new Yd,z[L]=Q),Q.getGripSpace()},this.getHand=function(L){let Q=z[L];return Q===void 0&&(Q=new Yd,z[L]=Q),Q.getHandSpace()};function Y(L){const Q=I.indexOf(L.inputSource);if(Q===-1)return;const xt=z[Q];xt!==void 0&&(xt.update(L.inputSource,L.frame,p||h),xt.dispatchEvent({type:L.type,data:L.inputSource}))}function q(){l.removeEventListener("select",Y),l.removeEventListener("selectstart",Y),l.removeEventListener("selectend",Y),l.removeEventListener("squeeze",Y),l.removeEventListener("squeezestart",Y),l.removeEventListener("squeezeend",Y),l.removeEventListener("end",q),l.removeEventListener("inputsourceschange",ct);for(let L=0;L<z.length;L++){const Q=I[L];Q!==null&&(I[L]=null,z[L].disconnect(Q))}G=null,et=null,x.reset();for(const L in y)delete y[L];if(e.setRenderTarget(P),M=null,v=null,g=null,l=null,U=null,ee.stop(),r.isPresenting=!1,e.setPixelRatio(D),e.setSize(E.width,E.height,!1),J!==null){const L=J.camera;L.fov=J.fov,L.zoom=J.zoom,L.updateProjectionMatrix(),J=null}r.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(L){c=L,r.isPresenting===!0&&fe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(L){d=L,r.isPresenting===!0&&fe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return p||h},this.setReferenceSpace=function(L){p=L},this.getBaseLayer=function(){return v!==null?v:M},this.getBinding=function(){return g===null&&N&&(g=new XRWebGLBinding(l,i)),g},this.getFrame=function(){return b},this.getSession=function(){return l},this.setSession=async function(L){if(l=L,l!==null){if(P=e.getRenderTarget(),l.addEventListener("select",Y),l.addEventListener("selectstart",Y),l.addEventListener("selectend",Y),l.addEventListener("squeeze",Y),l.addEventListener("squeezestart",Y),l.addEventListener("squeezeend",Y),l.addEventListener("end",q),l.addEventListener("inputsourceschange",ct),w.xrCompatible!==!0&&await i.makeXRCompatible(),D=e.getPixelRatio(),e.getSize(E),N&&"createProjectionLayer"in XRWebGLBinding.prototype){let xt=null,Et=null,Tt=null;w.depth&&(Tt=w.stencil?i.DEPTH24_STENCIL8:i.DEPTH_COMPONENT24,xt=w.stencil?Mr:Er,Et=w.stencil?_o:ua);const Gt={colorFormat:i.RGBA8,depthFormat:Tt,scaleFactor:c};g=this.getBinding(),v=g.createProjectionLayer(Gt),l.updateRenderState({layers:[v]}),e.setPixelRatio(1),e.setSize(v.textureWidth,v.textureHeight,!1),U=new la(v.textureWidth,v.textureHeight,{format:oa,type:Di,depthTexture:new vo(v.textureWidth,v.textureHeight,Et,void 0,void 0,void 0,void 0,void 0,void 0,xt),stencilBuffer:w.stencil,colorSpace:e.outputColorSpace,samples:w.antialias?4:0,resolveDepthBuffer:v.ignoreDepthValues===!1,resolveStencilBuffer:v.ignoreDepthValues===!1,storeMultisampledDepthBuffer:v.ignoreDepthValues===!1,storeMultisampledStencilBuffer:v.ignoreDepthValues===!1})}else{const xt={antialias:w.antialias,alpha:!0,depth:w.depth,stencil:w.stencil,framebufferScaleFactor:c};M=new XRWebGLLayer(l,i,xt),l.updateRenderState({baseLayer:M}),e.setPixelRatio(1),e.setSize(M.framebufferWidth,M.framebufferHeight,!1),U=new la(M.framebufferWidth,M.framebufferHeight,{format:oa,type:Di,colorSpace:e.outputColorSpace,stencilBuffer:w.stencil,resolveDepthBuffer:M.ignoreDepthValues===!1,resolveStencilBuffer:M.ignoreDepthValues===!1,storeMultisampledDepthBuffer:M.ignoreDepthValues===!1,storeMultisampledStencilBuffer:M.ignoreDepthValues===!1})}U.isXRRenderTarget=!0,this.setFoveation(m),p=null,h=await l.requestReferenceSpace(d),ee.setContext(l),ee.start(),r.isPresenting=!0,r.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(l!==null)return l.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function ct(L){for(let Q=0;Q<L.removed.length;Q++){const xt=L.removed[Q],Et=I.indexOf(xt);Et>=0&&(I[Et]=null,z[Et].disconnect(xt))}for(let Q=0;Q<L.added.length;Q++){const xt=L.added[Q];let Et=I.indexOf(xt);if(Et===-1){for(let Gt=0;Gt<z.length;Gt++)if(Gt>=I.length){I.push(xt),Et=Gt;break}else if(I[Gt]===null){I[Gt]=xt,Et=Gt;break}if(Et===-1)break}const Tt=z[Et];Tt&&Tt.connect(xt)}}function at(L,Q){Q===null?L.matrixWorld.copy(L.matrix):L.matrixWorld.multiplyMatrices(Q.matrixWorld,L.matrix),L.matrixWorldInverse.copy(L.matrixWorld).invert()}this.updateCamera=function(L){if(l===null)return;let Q=L.near,xt=L.far;x.texture!==null&&(x.depthNear>0&&(Q=x.depthNear),x.depthFar>0&&(xt=x.depthFar)),lt.near=X.near=F.near=Q,lt.far=X.far=F.far=xt,(G!==lt.near||et!==lt.far)&&(l.updateRenderState({depthNear:lt.near,depthFar:lt.far}),G=lt.near,et=lt.far),lt.layers.mask=L.layers.mask|6,F.layers.mask=lt.layers.mask&-5,X.layers.mask=lt.layers.mask&-3;const Et=L.parent,Tt=lt.cameras;at(lt,Et);for(let Gt=0;Gt<Tt.length;Gt++)at(Tt[Gt],Et);lt.projectionMatrix.copy(F.projectionMatrix),lt.projectionMatrixInverse.copy(F.projectionMatrixInverse),J===null&&L.isPerspectiveCamera&&(J={camera:L,fov:L.fov,zoom:L.zoom}),ht(L,lt,Et)};function ht(L,Q,xt){xt===null?L.matrix.copy(Q.matrixWorld):(L.matrix.copy(xt.matrixWorld),L.matrix.invert(),L.matrix.multiply(Q.matrixWorld)),L.matrix.decompose(L.position,L.quaternion,L.scale),L.updateMatrixWorld(!0),L.projectionMatrix.copy(Q.projectionMatrix),L.projectionMatrixInverse.copy(Q.projectionMatrixInverse),L.isPerspectiveCamera&&(L.fov=am*2*Math.atan(1/L.projectionMatrix.elements[5]),L.zoom=1)}this.getCamera=function(){return lt},this.getFoveation=function(){if(!(v===null&&M===null))return m},this.setFoveation=function(L){m=L,v!==null&&(v.fixedFoveation=L),M!==null&&M.fixedFoveation!==void 0&&(M.fixedFoveation=L)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(lt)},this.getCameraTexture=function(L){return y[L]};let yt=null;function qt(L,Q){if(S=Q.getViewerPose(p||h),b=Q,S!==null){const xt=S.views;M!==null&&(e.setRenderTargetFramebuffer(U,M.framebuffer),e.setRenderTarget(U));let Et=!1;xt.length!==lt.cameras.length&&(lt.cameras.length=0,Et=!0);for(let Mt=0;Mt<xt.length;Mt++){const Nt=xt[Mt];let xe=null;if(M!==null)xe=M.getViewport(Nt);else{const Je=g.getViewSubImage(v,Nt);xe=Je.viewport,Mt===0&&(e.setRenderTargetTextures(U,Je.colorTexture,Je.depthStencilTexture),e.setRenderTarget(U))}let ge=$[Mt];ge===void 0&&(ge=new aa,ge.layers.enable(Mt),ge.viewport=new hn,$[Mt]=ge),ge.matrix.fromArray(Nt.transform.matrix),ge.matrix.decompose(ge.position,ge.quaternion,ge.scale),ge.projectionMatrix.fromArray(Nt.projectionMatrix),ge.projectionMatrixInverse.copy(ge.projectionMatrix).invert(),ge.viewport.set(xe.x,xe.y,xe.width,xe.height),Mt===0&&(lt.matrix.copy(ge.matrix),lt.matrix.decompose(lt.position,lt.quaternion,lt.scale)),Et===!0&&lt.cameras.push(ge)}const Tt=l.enabledFeatures;if(Tt&&Tt.includes("depth-sensing")&&l.depthUsage=="gpu-optimized"&&N){g=r.getBinding();const Mt=g.getDepthInformation(xt[0]);Mt&&Mt.isValid&&Mt.texture&&x.init(Mt,l.renderState)}if(Tt&&Tt.includes("camera-access")&&N){e.state.unbindTexture(),g=r.getBinding();for(let Mt=0;Mt<xt.length;Mt++){const Nt=xt[Mt].camera;if(Nt){let xe=y[Nt];xe||(xe=new sy,y[Nt]=xe);const ge=g.getCameraImage(Nt);xe.sourceTexture=ge}}}}for(let xt=0;xt<z.length;xt++){const Et=I[xt],Tt=z[xt];Et!==null&&Tt!==void 0&&Tt.update(Et,Q,p||h)}yt&&yt(L,Q),Q.detectedPlanes&&r.dispatchEvent({type:"planesdetected",data:Q}),b=null}const ee=new cy;ee.setAnimationLoop(qt),this.setAnimationLoop=function(L){yt=L},this.dispose=function(){}}}const PN=new vn,Sy=new he;Sy.set(-1,0,0,0,1,0,0,0,1);function IN(s,e){function i(x,y){x.matrixAutoUpdate===!0&&x.updateMatrix(),y.value.copy(x.matrix)}function r(x,y){y.color.getRGB(x.fogColor.value,oy(s)),y.isFog?(x.fogNear.value=y.near,x.fogFar.value=y.far):y.isFogExp2&&(x.fogDensity.value=y.density)}function l(x,y,w,P,U){y.isNodeMaterial?y.uniformsNeedUpdate=!1:y.isMeshBasicMaterial?c(x,y):y.isMeshLambertMaterial?(c(x,y),y.envMap&&(x.envMapIntensity.value=y.envMapIntensity)):y.isMeshToonMaterial?(c(x,y),g(x,y)):y.isMeshPhongMaterial?(c(x,y),S(x,y),y.envMap&&(x.envMapIntensity.value=y.envMapIntensity)):y.isMeshStandardMaterial?(c(x,y),v(x,y),y.isMeshPhysicalMaterial&&M(x,y,U)):y.isMeshMatcapMaterial?(c(x,y),b(x,y)):y.isMeshDepthMaterial?c(x,y):y.isMeshDistanceMaterial?(c(x,y),N(x,y)):y.isMeshNormalMaterial?c(x,y):y.isLineBasicMaterial?(h(x,y),y.isLineDashedMaterial&&d(x,y)):y.isPointsMaterial?m(x,y,w,P):y.isSpriteMaterial?p(x,y):y.isShadowMaterial?(x.color.value.copy(y.color),x.opacity.value=y.opacity):y.isShaderMaterial&&(y.uniformsNeedUpdate=!1)}function c(x,y){x.opacity.value=y.opacity,y.color&&x.diffuse.value.copy(y.color),y.emissive&&x.emissive.value.copy(y.emissive).multiplyScalar(y.emissiveIntensity),y.map&&(x.map.value=y.map,i(y.map,x.mapTransform)),y.alphaMap&&(x.alphaMap.value=y.alphaMap,i(y.alphaMap,x.alphaMapTransform)),y.bumpMap&&(x.bumpMap.value=y.bumpMap,i(y.bumpMap,x.bumpMapTransform),x.bumpScale.value=y.bumpScale,y.side===ai&&(x.bumpScale.value*=-1)),y.normalMap&&(x.normalMap.value=y.normalMap,i(y.normalMap,x.normalMapTransform),x.normalScale.value.copy(y.normalScale),y.side===ai&&x.normalScale.value.negate()),y.displacementMap&&(x.displacementMap.value=y.displacementMap,i(y.displacementMap,x.displacementMapTransform),x.displacementScale.value=y.displacementScale,x.displacementBias.value=y.displacementBias),y.emissiveMap&&(x.emissiveMap.value=y.emissiveMap,i(y.emissiveMap,x.emissiveMapTransform)),y.specularMap&&(x.specularMap.value=y.specularMap,i(y.specularMap,x.specularMapTransform)),y.alphaTest>0&&(x.alphaTest.value=y.alphaTest);const w=e.get(y),P=w.envMap,U=w.envMapRotation;P&&(x.envMap.value=P,x.envMapRotation.value.setFromMatrix4(PN.makeRotationFromEuler(U)).transpose(),P.isCubeTexture&&P.isRenderTargetTexture===!1&&x.envMapRotation.value.premultiply(Sy),x.reflectivity.value=y.reflectivity,x.ior.value=y.ior,x.refractionRatio.value=y.refractionRatio),y.lightMap&&(x.lightMap.value=y.lightMap,x.lightMapIntensity.value=y.lightMapIntensity,i(y.lightMap,x.lightMapTransform)),y.aoMap&&(x.aoMap.value=y.aoMap,x.aoMapIntensity.value=y.aoMapIntensity,i(y.aoMap,x.aoMapTransform))}function h(x,y){x.diffuse.value.copy(y.color),x.opacity.value=y.opacity,y.map&&(x.map.value=y.map,i(y.map,x.mapTransform))}function d(x,y){x.dashSize.value=y.dashSize,x.totalSize.value=y.dashSize+y.gapSize,x.scale.value=y.scale}function m(x,y,w,P){x.diffuse.value.copy(y.color),x.opacity.value=y.opacity,x.size.value=y.size*w,x.scale.value=P*.5,y.map&&(x.map.value=y.map,i(y.map,x.uvTransform)),y.alphaMap&&(x.alphaMap.value=y.alphaMap,i(y.alphaMap,x.alphaMapTransform)),y.alphaTest>0&&(x.alphaTest.value=y.alphaTest)}function p(x,y){x.diffuse.value.copy(y.color),x.opacity.value=y.opacity,x.rotation.value=y.rotation,y.map&&(x.map.value=y.map,i(y.map,x.mapTransform)),y.alphaMap&&(x.alphaMap.value=y.alphaMap,i(y.alphaMap,x.alphaMapTransform)),y.alphaTest>0&&(x.alphaTest.value=y.alphaTest)}function S(x,y){x.specular.value.copy(y.specular),x.shininess.value=Math.max(y.shininess,1e-4)}function g(x,y){y.gradientMap&&(x.gradientMap.value=y.gradientMap)}function v(x,y){x.metalness.value=y.metalness,y.metalnessMap&&(x.metalnessMap.value=y.metalnessMap,i(y.metalnessMap,x.metalnessMapTransform)),x.roughness.value=y.roughness,y.roughnessMap&&(x.roughnessMap.value=y.roughnessMap,i(y.roughnessMap,x.roughnessMapTransform)),y.envMap&&(x.envMapIntensity.value=y.envMapIntensity)}function M(x,y,w){x.ior.value=y.ior,y.diffuseRoughness>0&&(x.diffuseRoughness.value=y.diffuseRoughness,y.diffuseRoughnessMap&&(x.diffuseRoughnessMap.value=y.diffuseRoughnessMap,i(y.diffuseRoughnessMap,x.diffuseRoughnessMapTransform))),y.sheen>0&&(x.sheenColor.value.copy(y.sheenColor).multiplyScalar(y.sheen),x.sheenRoughness.value=y.sheenRoughness,y.sheenColorMap&&(x.sheenColorMap.value=y.sheenColorMap,i(y.sheenColorMap,x.sheenColorMapTransform)),y.sheenRoughnessMap&&(x.sheenRoughnessMap.value=y.sheenRoughnessMap,i(y.sheenRoughnessMap,x.sheenRoughnessMapTransform))),y.clearcoat>0&&(x.clearcoat.value=y.clearcoat,x.clearcoatRoughness.value=y.clearcoatRoughness,y.clearcoatMap&&(x.clearcoatMap.value=y.clearcoatMap,i(y.clearcoatMap,x.clearcoatMapTransform)),y.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=y.clearcoatRoughnessMap,i(y.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),y.clearcoatNormalMap&&(x.clearcoatNormalMap.value=y.clearcoatNormalMap,i(y.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(y.clearcoatNormalScale),y.side===ai&&x.clearcoatNormalScale.value.negate())),y.dispersion>0&&(x.dispersion.value=y.dispersion),y.retroreflectivity>0&&(x.retroreflectivity.value=y.retroreflectivity),y.iridescence>0&&(x.iridescence.value=y.iridescence,x.iridescenceIOR.value=y.iridescenceIOR,x.iridescenceThicknessMinimum.value=y.iridescenceThicknessMinimum,x.iridescenceThicknessMaximum.value=y.iridescenceThicknessMaximum,y.iridescenceMap&&(x.iridescenceMap.value=y.iridescenceMap,i(y.iridescenceMap,x.iridescenceMapTransform)),y.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=y.iridescenceThicknessMap,i(y.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),y.transmission>0&&(x.transmission.value=y.transmission,x.transmissionSamplerMap.value=w.texture,x.transmissionSamplerSize.value.set(w.width,w.height),y.transmissionMap&&(x.transmissionMap.value=y.transmissionMap,i(y.transmissionMap,x.transmissionMapTransform)),x.thickness.value=y.thickness,y.thicknessMap&&(x.thicknessMap.value=y.thicknessMap,i(y.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=y.attenuationDistance,x.attenuationColor.value.copy(y.attenuationColor)),y.anisotropy>0&&(x.anisotropyVector.value.set(y.anisotropy*Math.cos(y.anisotropyRotation),y.anisotropy*Math.sin(y.anisotropyRotation)),y.anisotropyMap&&(x.anisotropyMap.value=y.anisotropyMap,i(y.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=y.specularIntensity,x.specularColor.value.copy(y.specularColor),y.specularColorMap&&(x.specularColorMap.value=y.specularColorMap,i(y.specularColorMap,x.specularColorMapTransform)),y.specularIntensityMap&&(x.specularIntensityMap.value=y.specularIntensityMap,i(y.specularIntensityMap,x.specularIntensityMapTransform))}function b(x,y){y.matcap&&(x.matcap.value=y.matcap)}function N(x,y){const w=e.get(y).light;x.referencePosition.value.setFromMatrixPosition(w.matrixWorld),x.nearDistance.value=w.shadow.camera.near,x.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:l}}function zN(s,e,i,r){let l={},c={};function h(w,P){const U=P.program;r.uniformBlockBinding(w,U,l[w.id])}function d(w,P){let U=l[w.id];U===void 0&&(b(w),U=m(w),l[w.id]=U,w.addEventListener("dispose",x));const z=P.program;r.updateUBOMapping(w,z);const I=e.render.frame;c[w.id]!==I&&(p(w),c[w.id]=I)}function m(w){const P=s.createBuffer(),U=w.__size,z=w.usage;return s.bindBuffer(s.UNIFORM_BUFFER,P),s.bufferData(s.UNIFORM_BUFFER,U,z),s.bindBuffer(s.UNIFORM_BUFFER,null),P}function p(w){const P=l[w.id],U=w.uniforms,z=w.__cache;s.bindBuffer(s.UNIFORM_BUFFER,P);for(let I=0,E=U.length;I<E;I++){const D=U[I];if(Array.isArray(D))for(let J=0,F=D.length;J<F;J++)S(D[J],I,J,z);else S(D,I,0,z)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function S(w,P,U,z){if(v(w,P,U,z)===!0){const I=w.__offset,E=w.value;if(Array.isArray(E)){let D=0;for(let J=0;J<E.length;J++){const F=E[J],X=N(F,!0);g(F,w.__data,D),D+=X.storage/Float32Array.BYTES_PER_ELEMENT}}else g(E,w.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,I,w.__data)}}function g(w,P,U){typeof w=="number"||typeof w=="boolean"?P[U]=w:w.isMatrix3?(P[U]=w.elements[0],P[U+1]=w.elements[1],P[U+2]=w.elements[2],P[U+3]=0,P[U+4]=w.elements[3],P[U+5]=w.elements[4],P[U+6]=w.elements[5],P[U+7]=0,P[U+8]=w.elements[6],P[U+9]=w.elements[7],P[U+10]=w.elements[8],P[U+11]=0):ArrayBuffer.isView(w)?P.set(w.subarray(0,P.length-U),U):w.toArray(P,U)}function v(w,P,U,z){const I=w.value,E=P+"_"+U;if(Array.isArray(I)){z[E]===void 0&&(z[E]=[]);const D=z[E];let J=!1;for(let F=0;F<I.length;F++)M(I[F],D,F)===!0&&(J=!0);return J}return M(I,z,E)}function M(w,P,U){if(P[U]===void 0)return typeof w=="number"||typeof w=="boolean"?P[U]=w:ArrayBuffer.isView(w)?P[U]=w.slice():P[U]=w.clone(),!0;{const z=P[U];if(typeof w=="number"||typeof w=="boolean"){if(z!==w)return P[U]=w,!0}else{if(ArrayBuffer.isView(w))return!0;if(z.equals(w)===!1)return z.copy(w),!0}}return!1}function b(w){const P=w.uniforms;let U=0;const z=16;for(let E=0,D=P.length;E<D;E++){const J=Array.isArray(P[E])?P[E]:[P[E]];for(let F=0,X=J.length;F<X;F++){const $=J[F],lt=Array.isArray($.value)?$.value:[$.value],G=Array.isArray(P[E])||Array.isArray($.value);let et=U;for(let q=0,ct=lt.length;q<ct;q++){const at=lt[q],ht=N(at,G),yt=U%z,qt=yt%ht.boundary,ee=yt+qt;U+=qt,ee!==0&&z-ee<ht.storage&&(U+=z-ee),q===0&&(et=U),U+=ht.storage}const Y=$.type==="int"?Int32Array:$.type==="uint"?Uint32Array:Float32Array;$.__data=new Y((U-et)/Float32Array.BYTES_PER_ELEMENT),$.__offset=et}}const I=U%z;return I>0&&(U+=z-I),w.__size=U,w.__cache={},this}function N(w,P){const U={boundary:0,storage:0};return typeof w=="number"||typeof w=="boolean"?(U.boundary=4,U.storage=4):w.isVector2?(U.boundary=8,U.storage=8):w.isVector3||w.isColor?(U.boundary=16,U.storage=12):w.isVector4?(U.boundary=16,U.storage=16):w.isMatrix3?(U.boundary=16,U.storage=48):w.isMatrix4?(U.boundary=16,U.storage=64):w.isTexture?fe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(w)?(U.boundary=16,U.storage=w.byteLength):fe("WebGLRenderer: Unsupported uniform value type.",w),P===!0&&(U.boundary=16,U.storage=Math.ceil(U.storage/16)*16),U}function x(w){const P=w.target;P.removeEventListener("dispose",x),s.deleteBuffer(l[P.id]),delete l[P.id],delete c[P.id]}function y(){for(const w in l)s.deleteBuffer(l[w]);l={},c={}}return{bind:h,update:d,dispose:y}}const BN=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let ia=null;function FN(){return ia===null&&(ia=new z1(BN,16,16,ns,ca),ia.name="DFG_LUT",ia.minFilter=ii,ia.magFilter=ii,ia.wrapS=Ua,ia.wrapT=Ua,ia.generateMipmaps=!1,ia.needsUpdate=!0),ia}class HN{constructor(e={}){const{canvas:i=o1(),context:r=null,depth:l=!0,stencil:c=!1,alpha:h=!1,antialias:d=!1,premultipliedAlpha:m=!0,preserveDrawingBuffer:p=!1,powerPreference:S="default",failIfMajorPerformanceCaveat:g=!1,reversedDepthBuffer:v=!1,outputBufferType:M=Di}=e;this.isWebGLRenderer=!0;let b;if(r!==null){if(typeof WebGLRenderingContext<"u"&&r instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");b=r.getContextAttributes().alpha}else b=h;const N=M,x=new Set([ym,Sm,xm]),y=new Set([Di,ua,Dl,_o,_m,vm]),w=new Uint32Array(4),P=new Int32Array(4),U={textures:[],min:[],max:[],resolution:[]};let z=null,I=null;const E=[],D=[];let J=null;this.domElement=i,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Oa,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const F=this;let X=!1,$=null,lt=null,G=null,et=null;this._outputColorSpace=Ni;let Y=0,q=0,ct=null,at=-1,ht=null;const yt=new hn,qt=new hn;let ee=null;const L=new Ve(0);let Q=0,xt=i.width,Et=i.height,Tt=1,Gt=null,$t=null;const Mt=new hn(0,0,xt,Et),Nt=new hn(0,0,xt,Et);let xe=!1;const ge=new qc,Je=new bm;let Oe=!1,Ce=!1;const re=new vn,sn=new ft,$e=new hn,kt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ie=!1;function He(){return ct===null?Tt:1}let W=r;function dn(C,V){return i.getContext(C,V)}let Ee,je,Bt,Ke,ne,le,O,A,nt,Rt,St,Lt,It,dt,gt,Ut,H,mt,pt,Ot,Ct,Pt,Jt;try{const C={alpha:!0,depth:l,stencil:c,antialias:d,premultipliedAlpha:m,preserveDrawingBuffer:p,powerPreference:S,failIfMajorPerformanceCaveat:g};if("setAttribute"in i&&i.setAttribute("data-engine",`three.js r${mm}`),i.addEventListener("webglcontextlost",Yt,!1),i.addEventListener("webglcontextrestored",de,!1),i.addEventListener("webglcontextcreationerror",Vt,!1),W===null){const V="webgl2";if(W=dn(V,C),W===null)throw dn(V)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ae()}catch(C){throw i.removeEventListener("webglcontextlost",Yt,!1),i.removeEventListener("webglcontextrestored",de,!1),i.removeEventListener("webglcontextcreationerror",Vt,!1),Fe("WebGLRenderer: "+C.message),C}function ae(){Ee=new kC(W),Ee.init(),Ct=new wN(W,Ee),je=new LC(W,Ee,e,Ct),Bt=new CN(W,Ee),je.reversedDepthBuffer&&v&&Bt.buffers.depth.setReversed(!0),lt=W.createFramebuffer(),G=W.createFramebuffer(),et=W.createFramebuffer(),Ke=new WC(W),ne=new pN,le=new NN(W,Ee,Bt,ne,je,Ct,Ke),O=new VC(F),A=new j1(W),Pt=new wC(W,A),nt=new XC(W,A,Ke,Pt),Rt=new jC(W,nt,A,Pt,Ke),mt=new YC(W,je,le),gt=new UC(ne),St=new dN(F,O,Ee,je,Pt,gt),Lt=new IN(F,ne),It=new gN,dt=new MN(Ee),H=new NC(F,O,Bt,Rt,b,m),Ut=new RN(F,Rt,je),Jt=new zN(W,Ke,je,Bt),pt=new DC(W,Ee,Ke),Ot=new qC(W,Ee,Ke),Ke.programs=St.programs,F.capabilities=je,F.extensions=Ee,F.properties=ne,F.renderLists=It,F.shadowMap=Ut,F.state=Bt,F.info=Ke}N!==Di&&(J=new ZC(N,i.width,i.height,d,l,c));const At=new ON(F,W);this.xr=At,this.getContext=function(){return W},this.getContextAttributes=function(){return W.getContextAttributes()},this.forceContextLoss=function(){const C=Ee.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){const C=Ee.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return Tt},this.setPixelRatio=function(C){C!==void 0&&(Tt=C,this.setSize(xt,Et,!1))},this.getSize=function(C){return C.set(xt,Et)},this.setSize=function(C,V,ut=!0){if(At.isPresenting){fe("WebGLRenderer: Can't change size while VR device is presenting.");return}xt=C,Et=V,i.width=Math.floor(C*Tt),i.height=Math.floor(V*Tt),ut===!0&&(i.style.width=C+"px",i.style.height=V+"px"),J!==null&&J.setSize(i.width,i.height),this.setViewport(0,0,C,V)},this.getDrawingBufferSize=function(C){return C.set(xt*Tt,Et*Tt).floor()},this.setDrawingBufferSize=function(C,V,ut){xt=C,Et=V,Tt=ut,i.width=Math.floor(C*ut),i.height=Math.floor(V*ut),this.setViewport(0,0,C,V)},this.setEffects=function(C){if(N===Di){Fe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(C){for(let V=0;V<C.length;V++)if(C[V].isOutputPass===!0){fe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}J.setEffects(C||[])},this.getCurrentViewport=function(C){return C.copy(yt)},this.getViewport=function(C){return C.copy(Mt)},this.setViewport=function(C,V,ut,it){C.isVector4?Mt.set(C.x,C.y,C.z,C.w):Mt.set(C,V,ut,it),Bt.viewport(yt.copy(Mt).multiplyScalar(He()).round())},this.getScissor=function(C){return C.copy(Nt)},this.setScissor=function(C,V,ut,it){C.isVector4?Nt.set(C.x,C.y,C.z,C.w):Nt.set(C,V,ut,it),Bt.scissor(qt.copy(Nt).multiplyScalar(He()).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(C){Bt.setScissorTest(xe=C)},this.setOpaqueSort=function(C){Gt=C},this.setTransparentSort=function(C){$t=C},this.getClearColor=function(C){return C.copy(H.getClearColor())},this.setClearColor=function(){H.setClearColor(...arguments)},this.getClearAlpha=function(){return H.getClearAlpha()},this.setClearAlpha=function(){H.setClearAlpha(...arguments)},this.clear=function(C=!0,V=!0,ut=!0){let it=0;if(C){let rt=!1;if(ct!==null){const wt=ct.texture.format;rt=x.has(wt)}if(rt){const wt=ct.texture.type,Wt=y.has(wt),Dt=H.getClearColor(),Ft=H.getClearAlpha(),Kt=Dt.r,se=Dt.g,pe=Dt.b;Wt?(w[0]=Kt,w[1]=se,w[2]=pe,w[3]=Ft,W.clearBufferuiv(W.COLOR,0,w)):(P[0]=Kt,P[1]=se,P[2]=pe,P[3]=Ft,W.clearBufferiv(W.COLOR,0,P))}else it|=W.COLOR_BUFFER_BIT}V&&(it|=W.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ut&&(it|=W.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),it!==0&&W.clear(it)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(C){C.setRenderer(this),$=C},this.dispose=function(){i.removeEventListener("webglcontextlost",Yt,!1),i.removeEventListener("webglcontextrestored",de,!1),i.removeEventListener("webglcontextcreationerror",Vt,!1),H.dispose(),It.dispose(),dt.dispose(),le.dispose(),ne.dispose(),O.dispose(),Rt.dispose(),nt.dispose(),Pt.dispose(),Jt.dispose(),St.dispose(),At.dispose(),At.removeEventListener("sessionstart",Ba),At.removeEventListener("sessionend",Mo),fa.stop()};function Yt(C){C.preventDefault(),sx("WebGLRenderer: Context Lost."),X=!0}function de(){sx("WebGLRenderer: Context Restored."),X=!1;const C=Ke.autoReset,V=Ut.enabled,ut=Ut.autoUpdate,it=Ut.needsUpdate,rt=Ut.type;ae(),Ke.autoReset=C,Ut.enabled=V,Ut.autoUpdate=ut,Ut.needsUpdate=it,Ut.type=rt}function Vt(C){Fe("WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function Ie(C){const V=C.target;V.removeEventListener("dispose",Ie),on(V)}function on(C){ri(C),ne.remove(C)}function ri(C){const V=ne.get(C).programs;V!==void 0&&(V.forEach(function(ut){St.releaseProgram(ut)}),C.isShaderMaterial&&St.releaseShaderCache(C))}this.renderBufferDirect=function(C,V,ut,it,rt,wt){V===null&&(V=kt);const Wt=rt.isMesh&&rt.matrixWorld.determinantAffine()<0,Dt=zl(C,V,ut,it,rt);Bt.setMaterial(it,Wt);let Ft=ut.index,Kt=1;if(it.wireframe===!0){if(Ft=nt.getWireframeAttribute(ut),Ft===void 0)return;Kt=2}const se=ut.drawRange,pe=ut.attributes.position;let zt=se.start*Kt,ye=(se.start+se.count)*Kt;wt!==null&&(zt=Math.max(zt,wt.start*Kt),ye=Math.min(ye,(wt.start+wt.count)*Kt)),Ft!==null?(zt=Math.max(zt,0),ye=Math.min(ye,Ft.count)):pe!=null&&(zt=Math.max(zt,0),ye=Math.min(ye,pe.count));const ln=ye-zt;if(ln<0||ln===1/0)return;Pt.setup(rt,it,Dt,ut,Ft);let ke,Ne=pt;if(Ft!==null&&(ke=A.get(Ft),Ne=Ot,Ne.setIndex(ke)),rt.isMesh)it.wireframe===!0?(Bt.setLineWidth(it.wireframeLinewidth*He()),Ne.setMode(W.LINES)):Ne.setMode(W.TRIANGLES);else if(rt.isLine){let un=it.linewidth;un===void 0&&(un=1),Bt.setLineWidth(un*He()),rt.isLineSegments?Ne.setMode(W.LINES):rt.isLineLoop?Ne.setMode(W.LINE_LOOP):Ne.setMode(W.LINE_STRIP)}else rt.isPoints?Ne.setMode(W.POINTS):rt.isSprite&&Ne.setMode(W.TRIANGLES);if(rt.isBatchedMesh)if(Ee.get("WEBGL_multi_draw"))Ne.renderMultiDraw(rt._multiDrawStarts,rt._multiDrawCounts,rt._multiDrawCount);else{const un=rt._multiDrawStarts,Zt=rt._multiDrawCounts,Cn=rt._multiDrawCount,Le=Ft?A.get(Ft).bytesPerElement:1,ha=ne.get(it).currentProgram.getUniforms();for(let ue=0;ue<Cn;ue++)ha.setValue(W,"_gl_DrawID",ue),Ne.render(un[ue]/Le,Zt[ue])}else if(rt.isInstancedMesh)Ne.renderInstances(zt,ln,rt.count);else if(ut.isInstancedBufferGeometry){const un=ut._maxInstanceCount!==void 0?ut._maxInstanceCount:1/0,Zt=Math.min(ut.instanceCount,un);Ne.renderInstances(zt,ln,Zt)}else Ne.render(zt,ln)};function Ar(C,V,ut,it){$!==null&&C.isNodeMaterial&&$.setObject(it,C),Oe===!0&&gt.setState(C,ut,!1),C.transparent===!0&&C.side===La&&C.forceSinglePass===!1?(C.side=ai,C.needsUpdate=!0,Ha(C,V,it),C.side=es,C.needsUpdate=!0,Ha(C,V,it),C.side=La):Ha(C,V,it)}this.compile=function(C,V,ut=null){ut===null&&(ut=C),$!==null&&$.renderStart(C,V,ut),I=dt.get(ut),I.init(V),D.push(I),ut.traverseVisible(function(rt){rt.isLight&&rt.layers.test(V.layers)&&(I.pushLight(rt),rt.castShadow&&I.pushShadow(rt))}),C!==ut&&C.traverseVisible(function(rt){rt.isLight&&rt.layers.test(V.layers)&&(I.pushLight(rt),rt.castShadow&&I.pushShadow(rt))}),I.setupLights(),$!==null&&$.updateLights(I.state.lightsArray),Ce=this.localClippingEnabled,Oe=gt.init(this.clippingPlanes,Ce),Oe===!0&&gt.setGlobalState(this.clippingPlanes,V),$!==null&&Ut.render(I.state.shadowsArray,ut,V);const it=new Set;return C.traverse(function(rt){if(!(rt.isMesh||rt.isPoints||rt.isLine||rt.isSprite))return;const wt=rt.material;if(wt)if(Array.isArray(wt))for(let Wt=0;Wt<wt.length;Wt++){const Dt=wt[Wt];Ar(Dt,ut,V,rt),it.add(Dt)}else Ar(wt,ut,V,rt),it.add(wt)}),I=D.pop(),$!==null&&$.renderEnd(),it},this.compileAsync=function(C,V,ut=null){const it=this.compile(C,V,ut);return new Promise(rt=>{function wt(){if(it.forEach(function(Wt){const Ft=ne.get(Wt).currentProgram;(Ft===void 0||Ft.isReady())&&it.delete(Wt)}),it.size===0){rt(C);return}setTimeout(wt,10)}Ee.get("KHR_parallel_shader_compile")!==null?wt():setTimeout(wt,10)})};let Li=null;function ss(C){Li&&Li(C)}function Ba(){fa.stop()}function Mo(){fa.start()}const fa=new cy;fa.setAnimationLoop(ss),typeof self<"u"&&fa.setContext(self),this.setAnimationLoop=function(C){Li=C,At.setAnimationLoop(C),C===null?fa.stop():fa.start()},At.addEventListener("sessionstart",Ba),At.addEventListener("sessionend",Mo),this.render=function(C,V){if(V!==void 0&&V.isCamera!==!0){Fe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(X===!0)return;$!==null&&$.renderStart(C,V);const ut=At.enabled===!0&&At.isPresenting===!0,it=J!==null&&(ct===null||ut)&&J.begin(F,ct);if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),V.parent===null&&V.matrixWorldAutoUpdate===!0&&V.updateMatrixWorld(),At.enabled===!0&&At.isPresenting===!0&&(J===null||J.isCompositing()===!1)&&(At.cameraAutoUpdate===!0&&At.updateCamera(V),V=At.getCamera()),C.isScene===!0&&C.onBeforeRender(F,C,V,ct),I=dt.get(C,D.length),I.init(V),I.state.textureUnits=le.getTextureUnits(),D.push(I),re.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),V.isArrayCamera?Je.setFromArrayCamera(V):ge.setFromProjectionMatrix(re,Xi,V.reversedDepth),Ce=this.localClippingEnabled,Oe=gt.init(this.clippingPlanes,Ce),z=It.get(C,E.length),z.init(),E.push(z),this.info.render.frame++,At.enabled===!0&&At.isPresenting===!0){const Wt=F.xr.getDepthSensingMesh();Wt!==null&&os(Wt,V,-1/0,F.sortObjects)}os(C,V,0,F.sortObjects),z.finish(),$!==null&&$.updateLights(I.state.lightsArray),F.sortObjects===!0&&z.sort(Gt,$t),ie=At.enabled===!1||At.isPresenting===!1||At.hasDepthSensing()===!1,ie&&H.addToRenderList(z,C),this.info.autoReset===!0&&this.info.reset(),Oe===!0&&gt.beginShadows();const rt=I.state.shadowsArray;if(Ut.render(rt,C,V),Oe===!0&&gt.endShadows(),(it&&J.hasRenderPass())===!1){const Wt=z.opaque,Dt=z.transmissive;if(I.setupLights(),V.isArrayCamera){const Ft=V.cameras;if(Dt.length>0)for(let Kt=0,se=Ft.length;Kt<se;Kt++){const pe=Ft[Kt];Fa(Wt,Dt,C,pe)}ie&&H.render(C);for(let Kt=0,se=Ft.length;Kt<se;Kt++){const pe=Ft[Kt];ls(z,C,pe,pe.viewport)}}else Dt.length>0&&Fa(Wt,Dt,C,V),ie&&H.render(C),ls(z,C,V)}ct!==null&&q===0&&(le.updateMultisampleRenderTarget(ct),le.updateRenderTargetMipmap(ct)),it&&J.end(F),C.isScene===!0&&C.onAfterRender(F,C,V),Pt.resetDefaultState(),at=-1,ht=null,D.pop(),D.length>0?(I=D[D.length-1],le.setTextureUnits(I.state.textureUnits),Oe===!0&&gt.setGlobalState(F.clippingPlanes,I.state.camera)):I=null,E.pop(),E.length>0?z=E[E.length-1]:z=null,$!==null&&$.renderEnd()};function os(C,V,ut,it){if(C.visible===!1)return;if(C.layers.test(V.layers)){if(C.isGroup)ut=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(V);else if(C.isLight)I.pushLight(C),C.castShadow&&I.pushShadow(C);else if(C.isSprite){const Wt=V.isArrayCamera?Je:ge;if(!C.frustumCulled||C.intersectsFrustum(Wt)){it&&$e.setFromMatrixPosition(C.matrixWorld).applyMatrix4(re);const Dt=Rt.update(C),Ft=C.material;Ft.visible&&z.push(C,Dt,Ft,ut,$e.z,null,V)}}else if(C.isMesh||C.isLine||C.isPoints){const Wt=V.isArrayCamera?Je:ge;if(!C.frustumCulled||C.intersectsFrustum(Wt)){const Dt=Rt.update(C),Ft=C.material;if(it&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),$e.copy(C.boundingSphere.center)):(Dt.boundingSphere===null&&Dt.computeBoundingSphere(),$e.copy(Dt.boundingSphere.center)),$e.applyMatrix4(C.matrixWorld).applyMatrix4(re)),Array.isArray(Ft)){const Kt=Dt.groups;for(let se=0,pe=Kt.length;se<pe;se++){const zt=Kt[se],ye=Ft[zt.materialIndex];ye&&ye.visible&&z.push(C,Dt,ye,ut,$e.z,zt,V)}}else Ft.visible&&z.push(C,Dt,Ft,ut,$e.z,null,V)}}}const wt=C.children;for(let Wt=0,Dt=wt.length;Wt<Dt;Wt++)os(wt[Wt],V,ut,it)}function ls(C,V,ut,it){const{opaque:rt,transmissive:wt,transparent:Wt}=C;I.setupLightsView(ut),Oe===!0&&gt.setGlobalState(F.clippingPlanes,ut),it&&Bt.viewport(yt.copy(it)),rt.length>0&&us(rt,V,ut),wt.length>0&&us(wt,V,ut),Wt.length>0&&us(Wt,V,ut),Bt.buffers.depth.setTest(!0),Bt.buffers.depth.setMask(!0),Bt.buffers.color.setMask(!0),Bt.setPolygonOffset(!1)}function Fa(C,V,ut,it){if((ut.isScene===!0?ut.overrideMaterial:null)!==null)return;if(I.state.transmissionRenderTarget[it.id]===void 0){const zt=Ee.has("EXT_color_buffer_half_float")||Ee.has("EXT_color_buffer_float");I.state.transmissionRenderTarget[it.id]=new la(1,1,{generateMipmaps:!0,type:zt?ca:Di,minFilter:yr,samples:Math.max(4,je.samples),stencilBuffer:c,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:we.workingColorSpace})}const wt=I.state.transmissionRenderTarget[it.id],Wt=it.viewport||yt;wt.setSize(Wt.z*F.transmissionResolutionScale,Wt.w*F.transmissionResolutionScale);const Dt=F.getRenderTarget(),Ft=F.getActiveCubeFace(),Kt=F.getActiveMipmapLevel();F.setRenderTarget(wt),F.getClearColor(L),Q=F.getClearAlpha(),Q<1&&F.setClearColor(16777215,.5),F.clear(),ie&&H.render(ut);const se=F.toneMapping;F.toneMapping=Oa;const pe=it.viewport;if(it.viewport!==void 0&&(it.viewport=void 0),I.setupLightsView(it),Oe===!0&&gt.setGlobalState(F.clippingPlanes,it),us(C,ut,it),le.updateMultisampleRenderTarget(wt),le.updateRenderTargetMipmap(wt),Ee.has("WEBGL_multisampled_render_to_texture")===!1){let zt=!1;for(let ye=0,ln=V.length;ye<ln;ye++){const ke=V[ye],{object:Ne,geometry:un,material:Zt,group:Cn}=ke;if(Zt.side===La&&Ne.layers.test(it.layers)){const Le=Zt.side;Zt.side=ai,Zt.needsUpdate=!0,Eo(Ne,ut,it,un,Zt,Cn),Zt.side=Le,Zt.needsUpdate=!0,zt=!0}}zt===!0&&(le.updateMultisampleRenderTarget(wt),le.updateRenderTargetMipmap(wt))}F.setRenderTarget(Dt,Ft,Kt),F.setClearColor(L,Q),pe!==void 0&&(it.viewport=pe),F.toneMapping=se}function us(C,V,ut){const it=V.isScene===!0?V.overrideMaterial:null;for(let rt=0,wt=C.length;rt<wt;rt++){const Wt=C[rt],{object:Dt,geometry:Ft,group:Kt}=Wt;let se=Wt.material;se.allowOverride===!0&&it!==null&&(se=it),Dt.layers.test(ut.layers)&&Eo(Dt,V,ut,Ft,se,Kt)}}function Eo(C,V,ut,it,rt,wt){$!==null&&rt.isNodeMaterial&&$.setObject(C,rt),C.onBeforeRender(F,V,ut,it,rt,wt),C.modelViewMatrix.multiplyMatrices(ut.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),rt.onBeforeRender(F,V,ut,it,C,wt),rt.transparent===!0&&rt.side===La&&rt.forceSinglePass===!1?(rt.side=ai,rt.needsUpdate=!0,F.renderBufferDirect(ut,V,it,rt,C,wt),rt.side=es,rt.needsUpdate=!0,F.renderBufferDirect(ut,V,it,rt,C,wt),rt.side=La):F.renderBufferDirect(ut,V,it,rt,C,wt),C.onAfterRender(F,V,ut,it,rt,wt)}function To(C){let V=0;for(const ut of C)ut.texture!==null&&V++;return V}function Ha(C,V,ut){V.isScene!==!0&&(V=kt);const it=ne.get(C),rt=I.state.lights,wt=I.state.shadowsArray,Wt=rt.state.version,Dt=St.getParameters(C,rt.state,wt,V,ut,I.state.lightProbeGridArray),Ft=St.getProgramCacheKey(Dt);let Kt=it.programs;it.environment=C.isMeshStandardMaterial||C.isMeshLambertMaterial||C.isMeshPhongMaterial?V.environment:null,it.fog=V.fog;const se=C.isMeshStandardMaterial||C.isMeshLambertMaterial&&!C.envMap||C.isMeshPhongMaterial&&!C.envMap;it.envMap=O.get(C.envMap||it.environment,se),it.envMapRotation=it.environment!==null&&C.envMap===null?V.environmentRotation:C.envMapRotation,Kt===void 0&&(C.addEventListener("dispose",Ie),Kt=new Map,it.programs=Kt,it.programVariants=new Map);let pe=Kt.get(Ft);if(pe!==void 0){if(it.currentProgram===pe&&it.lightsStateVersion===Wt)return Ao(C,Dt),pe}else Dt.uniforms=St.getUniforms(C),$!==null&&C.isNodeMaterial&&$.build(C,ut,Dt),C.onBeforeCompile(Dt,F),pe=St.acquireProgram(Dt,Ft),Kt.set(Ft,pe),it.uniforms=Dt.uniforms;const zt=it.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(zt.clippingPlanes=gt.uniform),Ao(C,Dt),it.needsLights=Tn(C),it.lightsStateVersion=Wt,it.needsLights&&(zt.ambientLightColor.value=rt.state.ambient,zt.lightProbe.value=rt.state.probe,zt.sunLights.value=rt.state.sun,zt.sunLightShadows.value=rt.state.sunShadow,zt.directionalLights.value=rt.state.directional,zt.directionalLightShadows.value=rt.state.directionalShadow,zt.spotLights.value=rt.state.spot,zt.spotLightShadows.value=rt.state.spotShadow,zt.rectAreaLights.value=rt.state.rectArea,zt.ltc_1.value=rt.state.rectAreaLTC1,zt.ltc_2.value=rt.state.rectAreaLTC2,zt.pointLights.value=rt.state.point,zt.pointLightShadows.value=rt.state.pointShadow,zt.hemisphereLights.value=rt.state.hemi,zt.sunShadowMatrix.value=rt.state.sunShadowMatrix,zt.sunShadowCascade.value=rt.state.sunShadowCascade,zt.directionalShadowMatrix.value=rt.state.directionalShadowMatrix,zt.spotLightMatrix.value=rt.state.spotLightMatrix,zt.spotLightMap.value=rt.state.spotLightMap,zt.pointShadowMatrix.value=rt.state.pointShadowMatrix),it.numLightProbeGrids=To(I.state.lightProbeGridArray),it.currentProgram=pe,it.uniformsList=null,pe}function bo(C,V,ut,it,rt){const wt=ne.get(C),Wt=wt.currentProgram.id+","+it+","+rt;let Dt=wt.programVariants.get(Wt);return Dt===void 0?(Dt=Ha(C,V,ut),wt.programVariants.set(Wt,Dt)):(wt.currentProgram=Dt,wt.uniformsList=null,wt.outputColorSpace=it,wt.toneMapping=rt),Dt}function cs(C){if(C.uniformsList===null){const V=C.currentProgram.getUniforms();C.uniformsList=Uc.seqWithValue(V.seq,C.uniforms)}return C.uniformsList}function Ao(C,V){const ut=ne.get(C);ut.outputColorSpace=V.outputColorSpace,ut.batching=V.batching,ut.batchingColor=V.batchingColor,ut.instancing=V.instancing,ut.instancingColor=V.instancingColor,ut.instancingMorph=V.instancingMorph,ut.skinning=V.skinning,ut.morphTargets=V.morphTargets,ut.morphNormals=V.morphNormals,ut.morphColors=V.morphColors,ut.morphTargetsCount=V.morphTargetsCount,ut.numClippingPlanes=V.numClippingPlanes,ut.numIntersection=V.numClipIntersection,ut.vertexAlphas=V.vertexAlphas,ut.vertexTangents=V.vertexTangents,ut.toneMapping=V.toneMapping}function zl(C,V,ut,it,rt){V.isScene!==!0&&(V=kt),le.resetTextureUnits();const wt=V.fog,Wt=it.isMeshStandardMaterial||it.isMeshLambertMaterial||it.isMeshPhongMaterial?V.environment:null,Dt=ct===null?F.outputColorSpace:ct.isXRRenderTarget===!0?ct.texture.colorSpace:we.workingColorSpace,Ft=it.isMeshStandardMaterial||it.isMeshLambertMaterial&&!it.envMap||it.isMeshPhongMaterial&&!it.envMap,Kt=O.get(it.envMap||Wt,Ft),se=it.vertexColors===!0&&!!ut.attributes.color&&ut.attributes.color.itemSize===4,pe=!!ut.attributes.tangent&&(!!it.normalMap||it.anisotropy>0),zt=!!ut.morphAttributes.position,ye=!!ut.morphAttributes.normal,ln=!!ut.morphAttributes.color;let ke=Oa;it.toneMapped&&(ct===null||ct.isXRRenderTarget===!0)&&(ke=F.toneMapping);const Ne=ut.morphAttributes.position||ut.morphAttributes.normal||ut.morphAttributes.color,un=Ne!==void 0?Ne.length:0,Zt=ne.get(it),Cn=I.state.lights;if(Oe===!0&&(Ce===!0||C!==ht)){const nn=C===ht&&it.id===at;gt.setState(it,C,nn)}let Le=!1,ha=!1;it.version===Zt.__version?Zt.needsLights&&Zt.lightsStateVersion!==Cn.state.version||rt.isBatchedMesh&&Zt.batching===!1||!rt.isBatchedMesh&&Zt.batching===!0||rt.isBatchedMesh&&Zt.batchingColor===!0&&rt._colorsTexture===null||rt.isBatchedMesh&&Zt.batchingColor===!1&&rt._colorsTexture!==null||rt.isInstancedMesh&&Zt.instancing===!1||!rt.isInstancedMesh&&Zt.instancing===!0||rt.isSkinnedMesh&&Zt.skinning===!1||!rt.isSkinnedMesh&&Zt.skinning===!0||rt.isInstancedMesh&&Zt.instancingColor===!0&&rt.instanceColor===null||rt.isInstancedMesh&&Zt.instancingColor===!1&&rt.instanceColor!==null||rt.isInstancedMesh&&Zt.instancingMorph===!0&&rt.morphTexture===null||rt.isInstancedMesh&&Zt.instancingMorph===!1&&rt.morphTexture!==null||Zt.envMap!==Kt||it.fog===!0&&Zt.fog!==wt||Zt.numClippingPlanes!==void 0&&(Zt.numClippingPlanes!==gt.numPlanes||Zt.numIntersection!==gt.numIntersection)||Zt.vertexAlphas!==se||Zt.vertexTangents!==pe||Zt.morphTargets!==zt||Zt.morphNormals!==ye||Zt.morphColors!==ln||Zt.morphTargetsCount!==un||Zt.numLightProbeGrids!==To(I.state.lightProbeGridArray)?Le=!0:(Zt.outputColorSpace!==Dt||Zt.toneMapping!==ke)&&(ha=!0):(Le=!0,Zt.__version=it.version);let ue=Zt.currentProgram;(Le===!0||ha===!0)&&(ue=ha===!0?bo(it,V,rt,Dt,ke):Ha(it,V,rt),$&&it.isNodeMaterial&&$.onUpdateProgram(it,ue,Zt));let Rr=!1,si=!1,_i=!1;const me=ue.getUniforms(),ze=Zt.uniforms;if(Bt.useProgram(ue.program)&&(Rr=!0,si=!0,_i=!0),it.id!==at&&(at=it.id,si=!0),Rr||ht!==C){Bt.buffers.depth.getReversed()&&C.reversedDepth!==!0&&(C._reversedDepth=!0,C.updateProjectionMatrix()),me.setValue(W,"projectionMatrix",C.projectionMatrix),me.setValue(W,"viewMatrix",C.matrixWorldInverse);const pn=me.map.cameraPosition;pn!==void 0&&pn.setValue(W,sn.setFromMatrixPosition(C.matrixWorld)),je.logarithmicDepthBuffer&&me.setValue(W,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(it.isMeshPhongMaterial||it.isMeshToonMaterial||it.isMeshLambertMaterial||it.isMeshBasicMaterial||it.isMeshStandardMaterial||it.isShaderMaterial)&&me.setValue(W,"isOrthographic",C.isOrthographicCamera===!0),ht!==C&&(ht=C,si=!0,_i=!0)}if(Zt.needsLights&&(Cn.state.sunShadowMap.length>0&&me.setValue(W,"sunShadowMap",Cn.state.sunShadowMap,le),Cn.state.directionalShadowMap.length>0&&me.setValue(W,"directionalShadowMap",Cn.state.directionalShadowMap,le),Cn.state.spotShadowMap.length>0&&me.setValue(W,"spotShadowMap",Cn.state.spotShadowMap,le),Cn.state.pointShadowMap.length>0&&me.setValue(W,"pointShadowMap",Cn.state.pointShadowMap,le)),rt.isSkinnedMesh){me.setOptional(W,rt,"bindMatrix"),me.setOptional(W,rt,"bindMatrixInverse");const nn=rt.skeleton;nn&&(nn.boneTexture===null&&nn.computeBoneTexture(),me.setValue(W,"boneTexture",nn.boneTexture,le))}rt.isBatchedMesh&&(me.setOptional(W,rt,"batchingTexture"),me.setValue(W,"batchingTexture",rt._matricesTexture,le),me.setOptional(W,rt,"batchingIdTexture"),me.setValue(W,"batchingIdTexture",rt._indirectTexture,le),me.setOptional(W,rt,"batchingColorTexture"),rt._colorsTexture!==null&&me.setValue(W,"batchingColorTexture",rt._colorsTexture,le));const Zn=ut.morphAttributes;if((Zn.position!==void 0||Zn.normal!==void 0||Zn.color!==void 0)&&mt.update(rt,ut,ue),(si||Zt.receiveShadow!==rt.receiveShadow)&&(Zt.receiveShadow=rt.receiveShadow,me.setValue(W,"receiveShadow",rt.receiveShadow)),(it.isMeshStandardMaterial||it.isMeshLambertMaterial||it.isMeshPhongMaterial)&&it.envMap===null&&V.environment!==null&&(ze.envMapIntensity.value=V.environmentIntensity),ze.dfgLUT!==void 0&&(ze.dfgLUT.value=FN()),si){if(me.setValue(W,"toneMappingExposure",F.toneMappingExposure),Zt.needsLights&&Ui(ze,_i),wt&&it.fog===!0&&Lt.refreshFogUniforms(ze,wt),Lt.refreshMaterialUniforms(ze,it,Tt,Et,I.state.transmissionRenderTarget[C.id]),Zt.needsLights&&Zt.numLightProbeGrids>0){const nn=U;let pn=0;for(const vi of I.state.lightProbeGridArray)vi.texture!==null&&(nn.textures[pn]=vi.texture,nn.min[pn]=vi.boundingBox.min,nn.max[pn]=vi.boundingBox.max,nn.resolution[pn]=vi.resolution,pn++);for(const vi in nn)nn[vi].length=pn;ze.probesSH.value=nn.textures,ze.probesMin.value=nn.min,ze.probesMax.value=nn.max,ze.probesResolution.value=nn.resolution}Uc.upload(W,cs(Zt),ze,le)}if(it.isShaderMaterial&&it.uniformsNeedUpdate===!0&&(Uc.upload(W,cs(Zt),ze,le),it.uniformsNeedUpdate=!1),it.isSpriteMaterial&&me.setValue(W,"center",rt.center),me.setValue(W,"modelViewMatrix",rt.modelViewMatrix),me.setValue(W,"normalMatrix",rt.normalMatrix),me.setValue(W,"modelMatrix",rt.matrixWorld),it.uniformsGroups!==void 0){const nn=it.uniformsGroups;for(let pn=0,vi=nn.length;pn<vi;pn++){const Bl=nn[pn];Jt.update(Bl,ue),Jt.bind(Bl,ue)}}return ue}function Ui(C,V){C.ambientLightColor.needsUpdate=V,C.lightProbe.needsUpdate=V,C.sunLights.needsUpdate=V,C.sunLightShadows.needsUpdate=V,C.directionalLights.needsUpdate=V,C.directionalLightShadows.needsUpdate=V,C.pointLights.needsUpdate=V,C.pointLightShadows.needsUpdate=V,C.spotLights.needsUpdate=V,C.spotLightShadows.needsUpdate=V,C.rectAreaLights.needsUpdate=V,C.hemisphereLights.needsUpdate=V}function Tn(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return q},this.getRenderTarget=function(){return ct},this.setRenderTargetTextures=function(C,V,ut){const it=ne.get(C);it.__autoAllocateDepthBuffer=C.resolveDepthBuffer===!1,it.__autoAllocateDepthBuffer===!1&&(it.__useRenderToTexture=!1),ne.get(C.texture).__webglTexture=V,ne.get(C.depthTexture).__webglTexture=it.__autoAllocateDepthBuffer?void 0:ut,it.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(C,V){const ut=ne.get(C);ut.__webglFramebuffer=V,ut.__useDefaultFramebuffer=V===void 0},this.setRenderTarget=function(C,V=0,ut=0){ct=C,Y=V,q=ut;let it=null,rt=!1,wt=!1;if(C){const Dt=ne.get(C);if(Dt.__useDefaultFramebuffer!==void 0){Bt.bindFramebuffer(W.FRAMEBUFFER,Dt.__webglFramebuffer),yt.copy(C.viewport),qt.copy(C.scissor),ee=C.scissorTest,Bt.viewport(yt),Bt.scissor(qt),Bt.setScissorTest(ee),at=-1;return}else if(Dt.__webglFramebuffer===void 0)le.setupRenderTarget(C);else if(Dt.__hasExternalTextures)le.rebindTextures(C,ne.get(C.texture).__webglTexture,ne.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){const se=C.depthTexture;if(Dt.__boundDepthTexture!==se){if(se!==null&&ne.has(se)&&(C.width!==se.image.width||C.height!==se.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");le.setupDepthRenderbuffer(C)}}const Ft=C.texture;(Ft.isData3DTexture||Ft.isDataArrayTexture||Ft.isCompressedArrayTexture)&&(wt=!0);const Kt=ne.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(Kt[V])?it=Kt[V][ut]:it=Kt[V],rt=!0):C.samples>0&&le.useMultisampledRTT(C)===!1?it=ne.get(C).__webglMultisampledFramebuffer:Array.isArray(Kt)?it=Kt[ut]:it=Kt,yt.copy(C.viewport),qt.copy(C.scissor),ee=C.scissorTest}else yt.copy(Mt).multiplyScalar(Tt).floor(),qt.copy(Nt).multiplyScalar(Tt).floor(),ee=xe;if(ut!==0&&(it=lt),Bt.bindFramebuffer(W.FRAMEBUFFER,it)&&Bt.drawBuffers(C,it),Bt.viewport(yt),Bt.scissor(qt),Bt.setScissorTest(ee),rt){const Dt=ne.get(C.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_CUBE_MAP_POSITIVE_X+V,Dt.__webglTexture,ut)}else if(wt){const Dt=V;for(let Ft=0;Ft<C.textures.length;Ft++){const Kt=ne.get(C.textures[Ft]);W.framebufferTextureLayer(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0+Ft,Kt.__webglTexture,ut,Dt)}}else if(C!==null&&ut!==0){const Dt=ne.get(C.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,Dt.__webglTexture,ut)}at=-1};function Un(C){const V=ne.get(C);return(V.__readFormat!==C.format||V.__readType!==C.type)&&(V.__readFormat=C.format,V.__readType=C.type,V.__formatReadable=je.textureFormatReadable(C.format),V.__typeReadable=je.textureTypeReadable(C.type)),V}this.readRenderTargetPixels=function(C,V,ut,it,rt,wt,Wt,Dt=0){if(!(C&&C.isWebGLRenderTarget)){Fe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ft=ne.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Wt!==void 0&&(Ft=Ft[Wt],Array.isArray(Ft)&&(Ft=Ft[0])),Ft){Bt.bindFramebuffer(W.FRAMEBUFFER,Ft);try{const Kt=C.textures[Dt],se=Kt.format,pe=Kt.type;C.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+Dt);const zt=Un(Kt);if(zt.__formatReadable===!1){Fe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(zt.__typeReadable===!1){Fe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}V>=0&&V<=C.width-it&&ut>=0&&ut<=C.height-rt&&W.readPixels(V,ut,it,rt,Ct.convert(se),Ct.convert(pe),wt)}finally{const Kt=ct!==null?ne.get(ct).__webglFramebuffer:null;Bt.bindFramebuffer(W.FRAMEBUFFER,Kt)}}},this.readRenderTargetPixelsAsync=async function(C,V,ut,it,rt,wt,Wt,Dt=0){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ft=ne.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Wt!==void 0&&(Ft=Ft[Wt],Array.isArray(Ft)&&(Ft=Ft[0])),Ft)if(V>=0&&V<=C.width-it&&ut>=0&&ut<=C.height-rt){Bt.bindFramebuffer(W.FRAMEBUFFER,Ft);const Kt=C.textures[Dt],se=Kt.format,pe=Kt.type;C.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+Dt);const zt=Un(Kt);if(zt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(zt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const ye=W.createBuffer();W.bindBuffer(W.PIXEL_PACK_BUFFER,ye),W.bufferData(W.PIXEL_PACK_BUFFER,wt.byteLength,W.STREAM_READ),W.readPixels(V,ut,it,rt,Ct.convert(se),Ct.convert(pe),0),W.bindBuffer(W.PIXEL_PACK_BUFFER,null);const ln=ct!==null?ne.get(ct).__webglFramebuffer:null;Bt.bindFramebuffer(W.FRAMEBUFFER,ln);const ke=W.fenceSync(W.SYNC_GPU_COMMANDS_COMPLETE,0);return W.flush(),await l1(W,ke,4),W.bindBuffer(W.PIXEL_PACK_BUFFER,ye),W.getBufferSubData(W.PIXEL_PACK_BUFFER,0,wt),W.bindBuffer(W.PIXEL_PACK_BUFFER,null),W.deleteBuffer(ye),W.deleteSync(ke),wt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(C,V=null,ut=0){const it=Math.pow(2,-ut),rt=Math.floor(C.image.width*it),wt=Math.floor(C.image.height*it),Wt=V!==null?V.x:0,Dt=V!==null?V.y:0;le.setTexture2D(C,0),W.copyTexSubImage2D(W.TEXTURE_2D,ut,0,0,Wt,Dt,rt,wt),Bt.unbindTexture()},this.copyTextureToTexture=function(C,V,ut=null,it=null,rt=0,wt=0){let Wt,Dt,Ft,Kt,se,pe,zt,ye,ln;const ke=C.isCompressedTexture?C.mipmaps[wt]:C.image;if(ut!==null)Wt=ut.max.x-ut.min.x,Dt=ut.max.y-ut.min.y,Ft=ut.isBox3?ut.max.z-ut.min.z:1,Kt=ut.min.x,se=ut.min.y,pe=ut.isBox3?ut.min.z:0;else{const me=Math.pow(2,-rt);Wt=Math.floor(ke.width*me),Dt=Math.floor(ke.height*me),C.isDataArrayTexture?Ft=ke.depth:C.isData3DTexture?Ft=Math.floor(ke.depth*me):Ft=1,Kt=0,se=0,pe=0}it!==null?(zt=it.x,ye=it.y,ln=it.z):(zt=0,ye=0,ln=0);const Ne=Ct.convert(V.format),un=Ct.convert(V.type);let Zt;V.isData3DTexture?(le.setTexture3D(V,0),Zt=W.TEXTURE_3D):V.isDataArrayTexture||V.isCompressedArrayTexture?(le.setTexture2DArray(V,0),Zt=W.TEXTURE_2D_ARRAY):(le.setTexture2D(V,0),Zt=W.TEXTURE_2D),Bt.activeTexture(W.TEXTURE0),Bt.pixelStorei(W.UNPACK_FLIP_Y_WEBGL,V.flipY),Bt.pixelStorei(W.UNPACK_PREMULTIPLY_ALPHA_WEBGL,V.premultiplyAlpha),Bt.pixelStorei(W.UNPACK_ALIGNMENT,V.unpackAlignment);const Cn=Bt.getParameter(W.UNPACK_ROW_LENGTH),Le=Bt.getParameter(W.UNPACK_IMAGE_HEIGHT),ha=Bt.getParameter(W.UNPACK_SKIP_PIXELS),ue=Bt.getParameter(W.UNPACK_SKIP_ROWS),Rr=Bt.getParameter(W.UNPACK_SKIP_IMAGES);Bt.pixelStorei(W.UNPACK_ROW_LENGTH,ke.width),Bt.pixelStorei(W.UNPACK_IMAGE_HEIGHT,ke.height),Bt.pixelStorei(W.UNPACK_SKIP_PIXELS,Kt),Bt.pixelStorei(W.UNPACK_SKIP_ROWS,se),Bt.pixelStorei(W.UNPACK_SKIP_IMAGES,pe);const si=C.isDataArrayTexture||C.isData3DTexture,_i=V.isDataArrayTexture||V.isData3DTexture;if(C.isDepthTexture){const me=ne.get(C),ze=ne.get(V),Zn=ne.get(me.__renderTarget),nn=ne.get(ze.__renderTarget);Bt.bindFramebuffer(W.READ_FRAMEBUFFER,Zn.__webglFramebuffer),Bt.bindFramebuffer(W.DRAW_FRAMEBUFFER,nn.__webglFramebuffer);for(let pn=0;pn<Ft;pn++)si&&(W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,ne.get(C).__webglTexture,rt,pe+pn),W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,ne.get(V).__webglTexture,wt,ln+pn)),W.blitFramebuffer(Kt,se,Kt+Wt,se+Dt,zt,ye,zt+Wt,ye+Dt,W.DEPTH_BUFFER_BIT,W.NEAREST);Bt.bindFramebuffer(W.READ_FRAMEBUFFER,null),Bt.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else if(rt!==0||C.isRenderTargetTexture||ne.has(C)){const me=ne.get(C),ze=ne.get(V);Bt.bindFramebuffer(W.READ_FRAMEBUFFER,G),Bt.bindFramebuffer(W.DRAW_FRAMEBUFFER,et);for(let Zn=0;Zn<Ft;Zn++)si?W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,me.__webglTexture,rt,pe+Zn):W.framebufferTexture2D(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,me.__webglTexture,rt),_i?W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,ze.__webglTexture,wt,ln+Zn):W.framebufferTexture2D(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,ze.__webglTexture,wt),rt!==0?W.blitFramebuffer(Kt,se,Kt+Wt,se+Dt,zt,ye,zt+Wt,ye+Dt,W.COLOR_BUFFER_BIT,W.NEAREST):_i?W.copyTexSubImage3D(Zt,wt,zt,ye,ln+Zn,Kt,se,Wt,Dt):W.copyTexSubImage2D(Zt,wt,zt,ye,Kt,se,Wt,Dt);Bt.bindFramebuffer(W.READ_FRAMEBUFFER,null),Bt.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else _i?C.isDataTexture||C.isData3DTexture?W.texSubImage3D(Zt,wt,zt,ye,ln,Wt,Dt,Ft,Ne,un,ke.data):V.isCompressedArrayTexture?W.compressedTexSubImage3D(Zt,wt,zt,ye,ln,Wt,Dt,Ft,Ne,ke.data):W.texSubImage3D(Zt,wt,zt,ye,ln,Wt,Dt,Ft,Ne,un,ke):C.isDataTexture?W.texSubImage2D(W.TEXTURE_2D,wt,zt,ye,Wt,Dt,Ne,un,ke.data):C.isCompressedTexture?W.compressedTexSubImage2D(W.TEXTURE_2D,wt,zt,ye,ke.width,ke.height,Ne,ke.data):W.texSubImage2D(W.TEXTURE_2D,wt,zt,ye,Wt,Dt,Ne,un,ke);Bt.pixelStorei(W.UNPACK_ROW_LENGTH,Cn),Bt.pixelStorei(W.UNPACK_IMAGE_HEIGHT,Le),Bt.pixelStorei(W.UNPACK_SKIP_PIXELS,ha),Bt.pixelStorei(W.UNPACK_SKIP_ROWS,ue),Bt.pixelStorei(W.UNPACK_SKIP_IMAGES,Rr),wt===0&&V.generateMipmaps===!0&&V.mipmapsAutoUpdate===!0&&W.generateMipmap(Zt),Bt.unbindTexture()},this.initRenderTarget=function(C){ne.get(C).__webglFramebuffer===void 0&&le.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?le.setTextureCube(C,0):C.isData3DTexture?le.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?le.setTexture2DArray(C,0):le.setTexture2D(C,0),Bt.unbindTexture()},this.resetState=function(){Y=0,q=0,ct=null,Bt.reset(),Pt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Xi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const i=this.getContext();i.drawingBufferColorSpace=we._getDrawingBufferColorSpace(e),i.unpackColorSpace=we._getUnpackColorSpace()}}const GN={alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!1,powerPreference:"low-power",failIfMajorPerformanceCaveat:!0},VN={nen:15,kim_loai:30};function kN(s,e,i,r){const l=1e3/e-1;let c=0,h=-1/0,d=!1,m=!0;const p=S=>{m&&(!d&&!r.an()&&S-h>=l&&(h=S,s()),c=r.raf(p))};return i?s():c=r.raf(p),{doiCo:()=>{i&&s()},tamDung:S=>{d=S},huy:()=>{m=!1,r.huyRaf(c)}}}const XN="void main(){gl_Position=vec4(position.xy,0.,1.);}",qN=`uniform vec2 uRes;uniform float uTime;uniform vec3 uMau0;uniform vec3 uMau1;uniform vec4 uVet[3];
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float b(vec2 p,vec2 c,float k){vec2 d=p-c;return exp(-dot(d,d)*k);}
void main(){vec2 uv=gl_FragCoord.xy/uRes;vec2 a=vec2(uRes.x/uRes.y,1.);vec2 p=uv*a;vec3 c=mix(uMau0,uMau1,uv.y);
 c=mix(c,uVet[0].rgb,uVet[0].a*b(p,vec2(.28+.1*sin(uTime*.11),.78+.06*cos(uTime*.13))*a,3.));
 c=mix(c,uVet[1].rgb,uVet[1].a*b(p,vec2(.82+.08*cos(uTime*.09),.32+.1*sin(uTime*.12))*a,2.6));
 c=mix(c,uVet[2].rgb,uVet[2].a*b(p,vec2(.55+.14*sin(uTime*.07),.08)*a,3.));
 c+=(h(gl_FragCoord.xy)-.5)*.014;gl_FragColor=vec4(c,1.);}`,WN=`uniform vec2 uRes;uniform float uTime;uniform float uDpr;uniform float uMuc;uniform float uGoc;uniform vec3 uTint;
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
 float al=max(band,sh+gw);gl_FragColor=vec4(rgb,al*uMuc);}`,YN={light:{nen:{mau0:[.858,.886,.862],mau1:[.925,.937,.918],vet:[[.97,.976,.962,.6],[.78,.835,.8,.45],[.85,.88,.925,.4]]},kimLoai:{goc:.7,tint:[.97,.99,1.02],quet:.38,bong:.22,mauBong:[.15,.19,.24],mauKinh:[1,1,1]}},dark:{nen:{mau0:[.055,.063,.075],mau1:[.105,.118,.137],vet:[[.16,.18,.22,.55],[.1,.15,.24,.5],[.14,.12,.2,.35]]},kimLoai:{goc:.34,tint:[.95,.98,1.04],quet:.3,bong:.45,mauBong:[0,0,0],mauKinh:[.75,.82,1]}}},jN=()=>typeof WebGL2RenderingContext<"u"||typeof WebGLRenderingContext<"u";function Yx({loai:s,nen:e,tamDung:i=!1}){const r=bt.useRef(null),[l,c]=bt.useState(!1),h=bt.useRef(null),d=bt.useRef(i);return bt.useEffect(()=>{d.current=i,h.current?.tamDung(i)},[i]),bt.useEffect(()=>{const m=r.current;if(!m)return;if(!jN()){c(!0);return}let p;try{p=new HN({canvas:m,...GN})}catch{c(!0);return}const S=YN[e],g={uRes:{value:new Pe},uTime:{value:0}};if(s==="nen")Object.assign(g,{uMau0:{value:new ft(...S.nen.mau0)},uMau1:{value:new ft(...S.nen.mau1)},uVet:{value:S.nen.vet.map(E=>new hn(...E))}});else{const E=S.kimLoai;Object.assign(g,{uDpr:{value:1},uMuc:{value:1},uGoc:{value:E.goc},uTint:{value:new ft(...E.tint)},uQuet:{value:E.quet},uBong:{value:E.bong},uMauBong:{value:new ft(...E.mauBong)},uMauKinh:{value:new ft(...E.mauKinh)}})}const v=new br({vertexShader:XN,fragmentShader:s==="nen"?qN:WN,uniforms:g,transparent:s==="kim_loai",depthTest:!1,depthWrite:!1}),M=new Pl(2,2),b=new R1;b.add(new Tr(M,v));const N=new uy(-1,1,1,-1,0,1),x=Math.min(window.devicePixelRatio||1,2);p.setPixelRatio(x);const y=()=>{p.setSize(m.clientWidth||window.innerWidth,m.clientHeight||window.innerHeight,!1),p.getDrawingBufferSize(g.uRes.value),g.uDpr&&(g.uDpr.value=x)};y();const w=performance.now(),P=()=>{g.uTime.value=(performance.now()-w)/1e3,p.render(b,N)},U=typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,z=kN(P,VN[s],U,{raf:E=>requestAnimationFrame(E),huyRaf:E=>cancelAnimationFrame(E),an:()=>document.hidden});z.tamDung(d.current),h.current=z;const I=typeof ResizeObserver<"u"?new ResizeObserver(()=>{y(),z.doiCo()}):null;return I?.observe(m),()=>{z.huy(),h.current=null,I?.disconnect(),M.dispose(),v.dispose(),p.dispose()}},[s,e]),l?null:T.jsx("canvas",{ref:r,className:s==="nen"?"lop-nen":"lop-kim-loai","aria-hidden":"true"})}function KN({nen:s,dungNen:e=!1,children:i}){return T.jsxs(T.Fragment,{children:[T.jsx(Yx,{loai:"nen",nen:s,tamDung:e}),T.jsx("div",{className:"noi-dung",children:i}),T.jsx(Yx,{loai:"kim_loai",nen:s})]})}function ZN({mo:s,moc:e,soFileLech:i,onDong:r,onCapNhat:l,children:c}){const h=bt.useRef(null);return bt.useEffect(()=>{s&&h.current?.focus()},[s]),T.jsx("div",{ref:h,className:"lop-phu-ham",role:"dialog","aria-label":"Hàm zca-js",hidden:!s,tabIndex:-1,onKeyDown:d=>{d.key==="Escape"&&!d.nativeEvent.isComposing&&(d.stopPropagation(),r())},children:T.jsxs("div",{className:"khung-ham noi",children:[T.jsxs("div",{className:"dau-lop-phu",children:[T.jsx("h2",{children:"Hàm zca-js"}),e&&T.jsxs("span",{className:"chip",title:`Mốc port zca-js: ${e.commit}`,children:["zca-js ",e.phien_ban]}),T.jsx("span",{className:"sp"}),T.jsx("button",{type:"button",className:"btn",onClick:l,children:i>0?`Cập nhật zca-js (${i})`:"Cập nhật zca-js"}),T.jsx("button",{type:"button",className:"btn",onClick:r,children:"Đóng"})]}),T.jsx("div",{className:"main",children:c})]})})}const QN={tat:"tắt",mat_chrome:"mất Chrome",chua_dang_nhap:"chưa đăng nhập",thieu_khoa:"chờ tải lại tab Zalo",dang_nghe:"đang nghe",bi_da:"Zalo Web mở ở nơi khác",dang_ket_noi:"đang kết nối Zalo Web",can_kich_hoat:"cần kích hoạt"};function JN(s,e){const i=(r,l,c=null)=>({nhan:r,hanhDong:l,dongPhu:c,dangNghe:!1});return e?i(e==="ngat"?"Đang ngắt…":"Đang kết nối…",null):s?.nghe==="dang_ket_noi"?i("Đang kết nối…",null):!s||!s.chrome||s.nghe==="mat_chrome"?i("Kết nối","ket_noi","Nối Chrome và mở tab Zalo"):s.tab?s.nghe==="bi_da"?i("Kết nối","ket_noi","Zalo Web đang mở ở nơi khác"):s.dang_nhap?s.nghe==="can_kich_hoat"?i("Kích hoạt","dang_nhap","Bấm Kích hoạt trong tab Zalo"):s.nghe==="thieu_khoa"?i("Bắt đầu nhận tin","bat_dau_nghe","Tải lại tab Zalo một lần để nhận tin"):s.nghe==="dang_nghe"?{nhan:"Đang nghe",hanhDong:"ngat",dongPhu:null,dangNghe:!0}:i("Kết nối","ket_noi","Chưa nhận tin — bấm để kết nối"):i("Đăng nhập","dang_nhap","Đưa tab Zalo lên để quét mã"):i("Kết nối","ket_noi","Tab Zalo đã đóng — bấm để mở lại")}function $N({tt:s,dangLam:e,loi:i,soDongSuKien:r,luuSuKien:l,onHanhDong:c}){const h=JN(s,e),d=!!s?.tab&&s.nghe!=="dang_nghe",m=!e&&(h.dangNghe||d),[p,S]=bt.useState(!1),g=bt.useRef(null),v=bt.useRef(null),M=bt.useRef(null),b=bt.useId();bt.useEffect(()=>{m||S(!1)},[m]),bt.useEffect(()=>{if(!p)return;v.current?.focus();const U=z=>{z.target instanceof Node&&!M.current?.contains(z.target)&&S(!1)};return document.addEventListener("pointerdown",U),()=>document.removeEventListener("pointerdown",U)},[p]);const N=U=>{g.current=U.currentTarget,S(!0)},x=()=>{S(!1),g.current?.focus()},y=U=>{h.hanhDong==="ngat"?N(U):h.hanhDong&&c(h.hanhDong)},w=h.dangNghe?r===null?"Đang ghi sự kiện vào autozalo.db":`Đã ghi ${r.toLocaleString("vi-VN")} sự kiện vào autozalo.db`:h.dongPhu,P=!!s&&s.chrome&&!s.tab;return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"khoi-nut",ref:M,children:[T.jsx("div",{className:"vong-ket-noi",children:T.jsx("button",{type:"button",className:`nut-ket-noi${h.dangNghe?" dang-nghe":""}`,disabled:!h.hanhDong,onClick:y,"data-vfx-khoi":"trong","data-vfx-tron":"","aria-label":h.dangNghe?"Đang nghe. Bấm để ngắt và đóng tab Zalo":void 0,title:h.dangNghe?"Ngắt và đóng tab Zalo":void 0,"aria-haspopup":h.dangNghe?"dialog":void 0,children:h.nhan})}),p&&m&&T.jsxs("div",{className:"hoi-ngat noi",role:"alertdialog","aria-labelledby":b,onKeyDown:U=>{U.key==="Escape"&&(U.stopPropagation(),x())},children:[T.jsx("p",{id:b,children:"Ngắt nghe và đóng tab Zalo?"}),T.jsxs("div",{className:"nut-hoi",children:[T.jsx("button",{type:"button",className:"btn nguy",onClick:()=>{S(!1),c("ngat")},children:"Ngắt"}),T.jsx("button",{type:"button",className:"btn",ref:v,onClick:x,children:"Huỷ"})]})]})]}),w&&T.jsx("p",{className:"ghi-chu",children:w}),i&&T.jsx("p",{className:"loi-nho",role:"alert",children:i}),d&&T.jsxs("div",{className:"nut-phu",children:[T.jsx("button",{type:"button",className:"nut-chu",disabled:!!e,onClick:()=>c("dang_nhap"),children:"Mở tab Zalo"}),T.jsx("button",{type:"button",className:"nut-chu",disabled:!!e,onClick:N,children:"Ngắt"})]}),T.jsx("div",{className:"tt-dong",role:"status","aria-live":"polite",children:s?T.jsxs(T.Fragment,{children:[T.jsxs("div",{children:[T.jsx("span",{className:`dot${s.chrome?"":" chua"}`}),T.jsxs("span",{children:["Chrome (cổng ",s.cong,")"]}),T.jsx("b",{children:s.chrome?"đã nối":"chưa nối"})]}),T.jsxs("div",{children:[T.jsx("span",{className:`dot${!P&&s.dang_nhap?"":" chua"}`}),T.jsx("span",{children:"Đăng nhập Zalo"}),T.jsx("b",{children:P?"tab đóng":s.dang_nhap?s.ten??`uid ${s.uid??"?"}`:"chưa"})]}),T.jsxs("div",{children:[T.jsx("span",{className:`dot${s.nghe==="dang_nghe"?"":" chua"}`}),T.jsx("span",{children:"Nhận tin"}),T.jsx("b",{children:P&&s.nghe==="chua_dang_nhap"?"tắt":QN[s.nghe]})]})]}):T.jsx("p",{className:"muted",children:"Đang đọc trạng thái…"})}),l===!1&&T.jsx("p",{className:"canh-bao",children:"Đang tắt lưu sự kiện — mở trong Cài đặt"})]})}function t2({tk:s,loi:e=""}){const i=s?s.tong.tu_ngay?`Tổng ${ni(s.tong.so_tin)} tin nhận từ ${co(s.tong.tu_ngay)}`:"Chưa có tin nhận":e?`Không đọc được thống kê: ${e}`:"Đang đọc…";return T.jsxs("div",{className:"hai-o-so","data-vfx-khoi":"1",children:[T.jsxs("section",{className:"o-the noi","aria-label":"Tin hôm nay",children:[T.jsx("h2",{children:s?`Tin hôm nay · ${co(s.hom_nay.ngay)}`:"Tin hôm nay"}),T.jsx("b",{className:"so-lon","data-vfx":"so","data-vfx-khoi":"trong",children:s?ni(s.hom_nay.so_tin):"—"}),T.jsx("small",{children:i})]}),T.jsxs("section",{className:"o-the noi","aria-label":"Hội thoại có tin",children:[T.jsx("h2",{children:"Hội thoại có tin"}),T.jsx("b",{className:"so-lon","data-vfx":"so","data-vfx-khoi":"trong",children:s?ni(s.tong.hoi_thoai_ca_nhan+s.tong.hoi_thoai_nhom):"—"}),s&&T.jsxs("small",{children:[ni(s.tong.hoi_thoai_ca_nhan)," cá nhân · ",ni(s.tong.hoi_thoai_nhom)," nhóm"]})]})]})}function e2({tk:s}){const e=s?.su_kien??[],i=e.slice(0,5),r=e.slice(5);return T.jsxs("section",{className:"o-ghi noi","aria-label":"Sự kiện đã ghi","data-vfx-khoi":"trong",children:[T.jsx("h2",{children:"Sự kiện đã ghi"}),s?e.length?T.jsxs("ul",{className:"o-loai","aria-label":"Sự kiện đã ghi theo loại",children:[i.map(l=>T.jsxs("li",{className:"lom",children:[T.jsx("b",{"data-vfx":"so",children:ni(l.so)}),T.jsx("span",{title:l.loai,children:l.loai}),l.loai==="message"&&T.jsx("small",{children:"gồm cả tin gửi đi"})]},l.loai)),r.length>0&&T.jsxs("li",{className:"lom",children:[T.jsx("b",{"data-vfx":"so",children:ni(r.reduce((l,c)=>l+c.so,0))}),T.jsxs("span",{children:["khác (",r.length," loại)"]})]})]}):T.jsx("p",{className:"muted",children:"Chưa có sự kiện"}):T.jsx("p",{className:"muted",children:"Đang đọc…"}),s&&T.jsxs("p",{className:"chan-o",children:[T.jsxs("span",{children:["autozalo.db · ",s.db.kich_thuoc===null?"—":ZT(s.db.kich_thuoc)]}),s.db.ghi_gan_nhat!==null&&T.jsxs("span",{children:["Ghi gần nhất ",QT(s.db.ghi_gan_nhat)]})]})]})}const n2=110;function i2({tk:s,tenNhom:e={}}){const i=s?.theo_ngay??[],r=Math.max(1,...i.map(p=>p.so_tin)),l=s?.nhom??[],c=l.slice(0,3),h=Math.max(1,c[0]?.so_tin??1),d=i[0],m=i[i.length-1];return T.jsxs("section",{className:"o-ngay noi","aria-label":"Tin theo ngày",children:[T.jsxs("div",{className:"dau-o",children:[T.jsx("h2",{children:"Tin theo ngày"}),d&&m&&T.jsxs("small",{children:["tin nhận theo giờ gửi · ",co(d.ngay),"–",co(m.ngay)]})]}),s?T.jsx("ol",{className:"bieu-do","aria-label":"Tin nhận theo ngày","data-vfx-khoi":"trong",children:i.map(p=>T.jsxs("li",{title:`${co(p.ngay)}: ${ni(p.so_tin)} tin`,children:[T.jsx("span",{className:"so-cot","aria-hidden":"true","data-vfx":"so",children:p.so_tin>0?ni(p.so_tin):""}),T.jsx("span",{className:"cot",style:{height:`${p.so_tin>0?Math.max(3,Math.round(p.so_tin/r*n2)):3}px`},"data-vfx-thanh":"y"}),T.jsx("span",{className:"ngay-cot","aria-hidden":"true",children:p.ngay.slice(8,10)}),T.jsxs("span",{className:"chi-doc",children:[co(p.ngay),": ",ni(p.so_tin)," tin"]})]},p.ngay))}):T.jsx("p",{className:"muted",children:"Đang đọc…"}),T.jsxs("div",{className:"dau-o",children:[T.jsx("h2",{children:"Top 3 nhóm"}),l.length>0&&T.jsxs("small",{children:[ni(l.length)," nhóm · ",ni(l.reduce((p,S)=>p+S.so_tin,0))," tin"]})]}),s&&(c.length?T.jsxs("table",{className:"top-nhom","aria-label":"Top 3 nhóm","data-vfx-khoi":"trong",children:[T.jsx("thead",{children:T.jsxs("tr",{children:[T.jsx("th",{children:"#"}),T.jsx("th",{children:"Nhóm"}),T.jsx("th",{children:"Số tin"}),T.jsx("th",{children:"Tỷ trọng"})]})}),T.jsx("tbody",{children:c.map((p,S)=>{const g=Math.round(p.so_tin/h*100);return T.jsxs("tr",{children:[T.jsx("td",{children:S+1}),T.jsx("td",{title:e[p.thread_id]?p.thread_id:void 0,children:AS(p.thread_id,e)}),T.jsx("td",{"data-vfx":"so",children:ni(p.so_tin)}),T.jsxs("td",{className:"ty-trong",children:[T.jsx("span",{className:"thanh-ty-trong",style:{width:`${g}%`},"data-vfx-thanh":"x"}),T.jsxs("span",{className:"chi-doc",children:[g,"% so với nhóm đầu"]})]})]},p.thread_id)})})]}):T.jsx("p",{className:"muted",children:"Chưa có tin nhóm"}))]})}function jx(s){const e=s.du_lieu,i=e&&typeof e=="object"&&!Array.isArray(e)?e.data?.ts:void 0,r=typeof i=="number"?i:typeof i=="string"&&/^\d+$/.test(i)?Number(i):NaN;return Number.isFinite(r)&&r>0?{ms:r,laGioGhi:!1}:{ms:s.luc,laGioGhi:!0}}function a2(s,e){if(s.thread_id&&s.thread_type?.toLowerCase()==="group")return AS(s.thread_id,e);const i=s.du_lieu;if(i&&typeof i=="object"&&!Array.isArray(i)){const{isSelf:r,data:l}=i,c=l?.dName;if(r!==!0&&typeof c=="string"&&c.trim())return c}return s.thread_id??"—"}const Kx="tin_cua_toi",Zx=s=>String(s).padStart(2,"0"),cp=s=>{const e=new Date(s),i=e.toLocaleTimeString("vi-VN",{hour12:!1});return e.toDateString()===new Date().toDateString()?i:`${i} ${Zx(e.getDate())}/${Zx(e.getMonth()+1)}`};function r2({ds:s,loai:e,uid:i,an:r,onAn:l,tenNhom:c}){const[h,d]=bt.useState(null),[m,p]=bt.useState(!1),S=bt.useRef(null),g=bt.useRef(null);bt.useEffect(()=>{if(!m)return;const x=y=>{y.target instanceof Node&&!S.current?.contains(y.target)&&p(!1)};return document.addEventListener("pointerdown",x),()=>document.removeEventListener("pointerdown",x)},[m]);const v=new Set(r),M=s.filter(x=>!v.has(x.loai)&&!(v.has(Kx)&&i!==null&&x.tu_uid===i)),b=x=>l(v.has(x)?r.filter(y=>y!==x):[...r,x]),N=(x,y)=>T.jsx("button",{type:"button",className:`ev${v.has(x)?"":" on"}`,"aria-pressed":!v.has(x),onClick:()=>b(x),children:y},x);return T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"dau",children:[T.jsx("h2",{children:"Sự kiện trực tiếp"}),T.jsx("span",{className:"muted",children:M.length===s.length?`${s.length} sự kiện`:`${M.length}/${s.length} sự kiện`}),T.jsx("span",{className:"sp"}),T.jsxs("div",{className:"loc-su-kien",ref:S,onKeyDown:x=>{x.key==="Escape"&&m&&(x.stopPropagation(),p(!1),g.current?.focus())},children:[T.jsxs("button",{type:"button",className:"btn",ref:g,"aria-expanded":m,"aria-haspopup":"dialog",onClick:()=>p(x=>!x),title:r.length?`Đang ẩn ${r.length} mục`:void 0,children:["Lọc",r.length>0&&T.jsx("span",{className:"dem-loc","aria-hidden":"true",children:r.length})]}),m&&T.jsxs("div",{className:"pop-loc noi",role:"dialog","aria-label":"Lọc sự kiện",children:[T.jsx("span",{className:"cac-ev",role:"group","aria-label":"Lọc loại sự kiện",children:e.map(x=>N(x,x))}),N(Kx,"Tin của tôi")]})]})]}),T.jsxs("div",{className:"bang",children:[T.jsxs("table",{"aria-label":"Sự kiện",children:[T.jsx("thead",{children:T.jsxs("tr",{children:[T.jsx("th",{style:{width:140},children:"Giờ gửi"}),T.jsx("th",{style:{width:150},children:"Loại"}),T.jsx("th",{style:{width:240},children:"Hội thoại"}),T.jsx("th",{children:"Tóm tắt"})]})}),T.jsx("tbody",{"data-vfx-khoi-con":"4",children:M.map((x,y)=>{const w=jx(x),P=a2(x,c);return T.jsxs("tr",{className:"dong-su-kien",onClick:()=>d(x),children:[T.jsx("td",{className:"mono gio",children:w.laGioGhi?T.jsx("i",{title:"giờ ghi",children:cp(w.ms)}):cp(w.ms)}),T.jsx("td",{children:T.jsx("code",{children:x.loai})}),T.jsx("td",{className:P===x.thread_id?"mono":void 0,title:x.thread_id?`${x.thread_id} (${x.thread_type??"?"})`:void 0,children:P}),T.jsx("td",{children:x.tom_tat})]},x.so??`${x.luc}-${y}`)})})]}),!M.length&&T.jsx("div",{className:"muted trong",children:"Chưa có sự kiện."})]}),h&&T.jsx("div",{className:"lop mo",onClick:x=>{x.target===x.currentTarget&&d(null)},children:T.jsxs("div",{className:"hop",role:"dialog","aria-modal":"true","aria-label":`Sự kiện ${h.loai}`,children:[T.jsxs("h2",{children:[h.loai," · ",cp(jx(h).ms)]}),T.jsx("pre",{className:"mono",children:JSON.stringify(h,null,2)}),T.jsx("div",{className:"nut-cuoi",children:T.jsx("button",{type:"button",className:"btn",onClick:()=>d(null),children:"Đóng"})})]})})]})}const yy="autozalo.trangThai",s2=["phoneNumber","phoneNumbers","msg","message"];function o2(){return{v:1,ham:null,form:{},locSuKien:[],cuon:{}}}function l2(){return["127.0.0.1","localhost"].includes(window.location.hostname)}function My(s){return Object.fromEntries(Object.entries(s).filter(([e])=>!s2.includes(e)))}function Qx(s){try{sessionStorage.setItem(yy,JSON.stringify({...s,form:My(s.form)}))}catch{}}const fp=s=>!!s&&typeof s=="object"&&!Array.isArray(s);function u2(){try{const s=JSON.parse(sessionStorage.getItem(yy)??"null");if(!fp(s)||s.v!==1||!(s.ham===null||typeof s.ham=="string"))return null;const{form:e,locSuKien:i,cuon:r}=s;return!fp(e)||!Object.values(e).every(l=>typeof l=="string")||!Array.isArray(i)||!i.every(l=>typeof l=="string")||!fp(r)||!Object.values(r).every(l=>typeof l=="number"&&Number.isFinite(l))?null:{v:1,ham:s.ham,form:My(e),locSuKien:i,cuon:r}}catch{return null}}function hp({id:s,className:e,goc:i}){return T.jsx("span",{className:e,"aria-hidden":"true","data-vfx-icon-goc":i?"":void 0,dangerouslySetInnerHTML:{__html:cS[s]}})}const c2={assign:s=>window.location.assign(s)},Jx=[{id:"planner",name:"Product Planner",moTa:"Danh mục · tồn kho · BOM",url:"/"},{id:"flowdeck",name:"FlowDeck",moTa:"Workflow dạng node",url:"/flowdeck/"},{id:"autozalo",name:"AutoZalo",moTa:"Sự kiện Zalo · thống kê",url:"/autozalo/"}];function f2({hienTai:s,truocKhiDi:e}){const[i,r]=bt.useState(!1),[l,c]=bt.useState(!1),[h,d]=bt.useState(""),m=bt.useRef(null),p=bt.useRef(null),S=bt.useId();if(bt.useEffect(()=>{if(!i)return;const v=M=>{M.target instanceof Node&&!m.current?.contains(M.target)&&r(!1)};return document.addEventListener("pointerdown",v),m.current?.querySelector('[role="menuitemradio"][aria-checked="true"]')?.focus(),()=>document.removeEventListener("pointerdown",v)},[i]),!l2())return T.jsx("span",{className:"app-switch app-switch--tinh",children:T.jsx(hp,{id:s,className:"app-switch__icon",goc:!0})});const g=async v=>{if(v.id===s){r(!1);return}if(!l){c(!0),d("");try{await e()}catch(M){d(`Không lưu được thay đổi: ${String(M)}`),c(!1);return}try{await fn.uiSettingsSet({"ui.app":v.id})}catch{}await VT("autozalo",v.id,v.url,M=>c2.assign(M))}};return T.jsxs("div",{className:"app-switch",ref:m,children:[T.jsxs("button",{type:"button",className:"app-switch__nut",ref:p,"aria-haspopup":"menu","aria-expanded":i,"aria-label":`Chuyển ứng dụng (đang ở ${Jx.find(v=>v.id===s)?.name})`,title:"Chuyển ứng dụng",onClick:()=>r(v=>!v),children:[T.jsx(hp,{id:s,className:"app-switch__icon",goc:!0}),T.jsx("span",{className:"app-switch__mui","aria-hidden":"true",children:T.jsx("svg",{viewBox:"0 0 24 24",children:T.jsx("path",{d:"M6 9l6 6 6-6"})})})]}),i&&T.jsxs("div",{role:"menu","aria-label":"Chuyển ứng dụng",onKeyDown:v=>{if(v.key==="Escape"&&(r(!1),p.current?.focus(),v.preventDefault()),["ArrowDown","ArrowUp","Home","End"].includes(v.key)){v.preventDefault();const M=Array.from(m.current?.querySelectorAll('[role="menuitemradio"]')??[]),b=M.indexOf(document.activeElement),N=v.key==="Home"?0:v.key==="End"?M.length-1:(b+(v.key==="ArrowDown"?1:-1)+M.length)%M.length;M[N]?.focus()}},children:[Jx.map(v=>{const M=s===v.id;return T.jsxs("button",{type:"button",role:"menuitemradio","aria-checked":M,disabled:l,"aria-labelledby":`${S}-${v.id}-ten`,"aria-describedby":`${S}-${v.id}-mt`,onClick:()=>{g(v)},children:[T.jsx(hp,{id:v.id,className:"app-switch__icon-nho"}),T.jsxs("span",{className:"app-switch__chu",children:[T.jsx("span",{id:`${S}-${v.id}-ten`,className:"app-switch__ten",children:v.name}),T.jsx("span",{id:`${S}-${v.id}-mt`,className:"app-switch__mo-ta",children:v.moTa})]}),M&&T.jsx("svg",{className:"app-switch__dau",viewBox:"0 0 24 24","aria-hidden":"true",children:T.jsx("path",{d:"M5 12.5l4.5 4.5L19 7.5"})})]},v.id)}),h&&T.jsx("p",{role:"alert",children:h})]})]})}const h2=T.jsx("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:T.jsx("path",{d:"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"})}),d2=T.jsxs("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round","aria-hidden":"true",children:[T.jsx("circle",{cx:"12",cy:"12",r:"4"}),T.jsx("path",{d:"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"})]});function p2({soFileLech:s,truocKhiDi:e,onDongBo:i,onHam:r,onCaiDat:l,nutHamRef:c,nen:h,onDoiNen:d}){return T.jsxs("header",{className:"thanh-tren noi","data-vfx-khoi":"0",children:[T.jsx(f2,{hienTai:"autozalo",truocKhiDi:e}),T.jsxs("div",{className:"ten-app","data-vfx-khoi":"5",children:[T.jsx("b",{children:"AutoZalo"}),T.jsx("span",{children:"Ghi sự kiện Zalo · thống kê"})]}),T.jsx("span",{className:"sp"}),T.jsx("button",{type:"button",className:"btn",onClick:i,children:"Đồng bộ"}),T.jsx("button",{type:"button",className:"btn",ref:c,onClick:r,title:s>0?`${s} file zca-js lệch so với mốc đã port`:void 0,children:s>0?`Hàm zca-js (${s})`:"Hàm zca-js"}),T.jsx("button",{type:"button",className:"btn",onClick:l,children:"Cài đặt"}),T.jsx("button",{type:"button",className:"btn nut-nen",onClick:d,"aria-label":h==="dark"?"Chuyển sang nền sáng":"Chuyển sang nền tối",title:h==="dark"?"Nền sáng":"Nền tối",children:h==="dark"?d2:h2})]})}const m2=400,g2=2e3;function _2(s,e,i=()=>({})){const r=bt.useRef(e),l=bt.useRef(i);bt.useEffect(()=>{r.current=e,l.current=i}),bt.useEffect(()=>{let c=!1,h=!1,d;const m=async()=>{d=void 0,h=!0;try{const S=await rn(s,l.current());c||r.current(S)}catch{}h=!1,c||(d=setTimeout(()=>{m()},document.visibilityState==="visible"?m2:g2))},p=()=>{c||h||document.visibilityState!=="visible"||(clearTimeout(d),m())};return m(),document.addEventListener("visibilitychange",p),()=>{c=!0,clearTimeout(d),document.removeEventListener("visibilitychange",p)}},[s])}const v2=5e3,x2=6e4;function S2(s){const[e,i]=bt.useState(null),[r,l]=bt.useState(""),c=bt.useRef(()=>{}),h=bt.useRef(null);bt.useEffect(()=>{let m=!0;c.current=()=>{fn.thongKe().then(S=>{m&&(i(S),l(""))},S=>{m&&l(S.message)})},c.current();const p=setInterval(()=>c.current(),x2);return()=>{m=!1,clearInterval(p),h.current!==null&&(clearTimeout(h.current),h.current=null)}},[]);const d=bt.useRef(s);return bt.useEffect(()=>{d.current!==s&&(d.current=s,h.current===null&&(h.current=setTimeout(()=>{h.current=null,c.current()},v2)))},[s]),{tk:e,loi:r}}const y2=()=>`g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`,M2=500;function om(s){(s==="dark"||s==="light")&&(document.documentElement.dataset.theme=s)}function E2(){const[s,e]=bt.useState(()=>u2()??o2()),[i,r]=bt.useState(null),[l,c]=bt.useState(""),[h,d]=bt.useState({loai:"cho"}),[m,p]=bt.useState(0),[S,g]=bt.useState(null),[v,M]=bt.useState(null),[b,N]=bt.useState(""),[x,y]=bt.useState([]),[w,P]=bt.useState(!1),[U,z]=bt.useState(!1),[I,E]=bt.useState(!1),[D,J]=bt.useState(null),[F,X]=bt.useState(!1),[$,lt]=bt.useState(0),{tk:G,loi:et}=S2($);bt.useEffect(()=>{(G||et)&&KT()},[G,et]);const[Y,q]=bt.useState({}),[ct,at]=bt.useState(()=>document.documentElement.dataset.theme==="dark"?"dark":"light"),ht=bt.useRef(null),yt=bt.useRef(!1);bt.useEffect(()=>{!F&&yt.current&&(yt.current=!1,ht.current?.focus())},[F]);const qt=bt.useRef(0),ee=bt.useRef(null),L=bt.useRef(null),[Q,xt]=bt.useState({}),[Et,Tt]=bt.useState(0),Gt=()=>{xt({}),Tt(kt=>kt+1)};bt.useEffect(()=>{Qx(s)},[s]);const $t=()=>fn.trangThai().then(kt=>{ee.current=kt.nghe;const ie=kt.chrome&&kt.tab&&kt.dang_nhap&&kt.nghe==="dang_nghe";ie&&L.current===!1&&N(""),L.current=ie,g(kt)},()=>{}),Mt=()=>fn.danhMuc().then(kt=>{r(kt),c("")},kt=>c(kt.message));bt.useEffect(()=>{Mt(),$t(),fn.uiSettings().then(kt=>{const ie=kt.values["ui.theme"];om(ie),(ie==="dark"||ie==="light")&&at(ie),q(Kv(kt.values))},()=>{})},[]),_2("autozalo_poll",kt=>{const ie=kt;ie.events.length&&y(He=>[...[...ie.events].reverse(),...He].slice(0,M2)),ie.events.some(He=>He.loai==="message")&&lt(He=>He+1),qt.current=ie.next,J(ie.dong_bo??null),ie.trang_thai!==ee.current&&(ee.current=ie.trang_thai,$t())},()=>({since:qt.current}));const Nt=i?.ham.find(kt=>kt.ten===s.ham)??null,xe=h.loai==="dang_chay",ge=async kt=>{if(!Nt||xe)return;const{thamSo:ie,loi:He}=hb(Nt.tham_so?NS(Nt.tham_so):[],s.form,Q);if(He){d({loai:"loi",ham:Nt.ten,loi:new Error(He),ms:0});return}const W=y2(),dn=performance.now();d({loai:"dang_chay",ham:Nt.ten,id:W});try{const Ee=await fn.goi({ham:Nt.ten,tham_so:ie,id_goi:W,...kt===void 0?{}:{xac_nhan:kt}});d({loai:"xong",ham:Nt.ten,ketQua:Ee.ket_qua,ms:Math.round(performance.now()-dn)})}catch(Ee){d({loai:"loi",ham:Nt.ten,loi:Ee instanceof Error?Ee:new Error(String(Ee)),ms:Math.round(performance.now()-dn)})}finally{p(Ee=>Ee+1)}},Je=()=>{h.loai==="dang_chay"&&fn.huy(h.id).catch(()=>{})},Oe=async kt=>{if(v)return;M(kt==="ngat"?"ngat":"ket_noi"),N("");const ie={ket_noi:fn.ketNoi,dang_nhap:fn.dangNhap,bat_dau_nghe:fn.batDauNghe,ngat:fn.ngat}[kt];try{await ie()}catch(He){N(He.message)}finally{M(null),$t()}},Ce=S?.cap_nhat?.so_file??0,re=async kt=>{const ie=await fn.uiSettingsSet({"ui.azTenNhom":kt});q("ui.azTenNhom"in ie.values?Kv(ie.values):kt)},sn=()=>{yt.current=!0,X(!1)},$e=()=>{const kt=ct==="dark"?"light":"dark";om(kt),at(kt),fn.uiSettingsSet({"ui.theme":kt}).catch(()=>{})};return T.jsxs(KN,{nen:ct,dungNen:F,children:[T.jsxs("div",{className:"bento",inert:F,children:[T.jsx(p2,{soFileLech:Ce,truocKhiDi:()=>Qx(s),onDongBo:()=>E(!0),onHam:()=>X(!0),onCaiDat:()=>P(!0),nutHamRef:ht,nen:ct,onDoiNen:$e}),T.jsxs("div",{className:"o-trai",children:[T.jsx(t2,{tk:G,loi:et}),T.jsx(e2,{tk:G})]}),T.jsx("section",{className:"o-ket-noi noi","aria-label":"Kết nối","data-vfx-khoi":"2",children:T.jsx($N,{tt:S,dangLam:v,loi:b,soDongSuKien:G?.so_dong_su_kien??null,luuSuKien:G?.luu_su_kien??null,onHanhDong:kt=>{Oe(kt)}})}),T.jsx("div",{className:"o-phai","data-vfx-khoi":"3",children:T.jsx(i2,{tk:G,tenNhom:Y})}),T.jsx("section",{className:"o-su-kien noi","aria-label":"Sự kiện trực tiếp","data-vfx-khoi":"4","data-vfx-tinh":"",children:T.jsx(r2,{ds:x,loai:i?.su_kien.map(kt=>kt.ten)??[],uid:S?.uid??null,an:s.locSuKien,onAn:kt=>e(ie=>({...ie,locSuKien:kt})),tenNhom:Y})})]}),T.jsxs(ZN,{mo:F,moc:S?.moc??null,soFileLech:Ce,onDong:sn,onCapNhat:()=>z(!0),children:[T.jsx("aside",{className:"col trai","aria-label":"Danh sách hàm",children:i?T.jsx(_b,{ham:i.ham,chon:s.ham,onChon:kt=>{kt!==s.ham&&Gt(),e(ie=>ie.ham===kt?ie:{...ie,ham:kt,form:{}})},cuon:s.cuon.ds??0,onCuon:kt=>e(ie=>({...ie,cuon:{...ie.cuon,ds:kt}}))}):T.jsx("div",{className:l?"loi":"muted trong",role:l?"alert":void 0,children:l||"Đang tải danh mục…"})}),T.jsx("section",{className:"giua",children:Nt?T.jsx(xb,{ham:Nt,form:s.form,onForm:kt=>{Object.keys(kt).length||Gt(),e(ie=>({...ie,form:kt}))},tep:Q,onTep:(kt,ie)=>xt(He=>{const{[kt]:W,...dn}=He;return ie===null?dn:{...dn,[kt]:ie}}),phienTep:Et,dangChay:xe,onChay:kt=>{ge(kt)},onHuy:Je},Nt.ten):s.ham&&!i?T.jsxs("p",{className:"muted",children:["Đang tải ",s.ham,"…"]}):T.jsx("p",{className:"muted",children:"Chọn một hàm ở cột trái."})}),T.jsx("aside",{className:"col","aria-label":"Kết quả",children:T.jsx(bb,{chay:h,phienNhatKy:m,tienTrinh:D})})]}),w&&T.jsx(ab,{dm:i,cong:S?.cong,onDong:()=>{P(!1),lt(kt=>kt+1)},onDoiKhoa:()=>{Mt()},nhom:G?.nhom??[],tenNhom:Y,dangNhap:!!S?.tab&&!!S.dang_nhap,onTenNhom:re}),U&&T.jsx(rb,{onDong:()=>z(!1),onDaKiem:()=>{$t()}}),I&&T.jsx(lb,{onDong:()=>E(!1)})]})}om(window.__ppSettings?.["ui.theme"]);jT("autozalo");cT.createRoot(document.getElementById("root")).render(T.jsx(bt.StrictMode,{children:T.jsx(E2,{})}));
