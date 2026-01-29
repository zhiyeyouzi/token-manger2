// 通过注入脚本来访问页面的 window 对象
function injectScript(func) {
  const script = document.createElement('script');
  script.textContent = `(${func.toString()})();`;
  document.documentElement.appendChild(script);
  script.remove();
}
// 注入外部脚本
function injectExternalScript() {
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('injected.js');
  document.documentElement.appendChild(script);
}

// 在页面加载时注入脚本
injectExternalScript();

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getToken') {
    window.postMessage({ type: 'EXECUTE_GET_TOKEN' }, '*');
  } else if (request.action === 'setToken') {
    window.postMessage({ type: 'EXECUTE_SET_TOKEN', token: request.token }, '*');
  }
  return true;
});

// 监听注入脚本的消息
window.addEventListener('message', function(event) {
  if (event.data.type === 'GET_TOKEN_RESULT' || 
      event.data.type === 'SET_TOKEN_RESULT' || 
      event.data.type === 'GET_CONFIG_RESULT') {
    chrome.runtime.sendMessage(event.data);
  }
});