window.tokenManager = {
  getToken: function() {
    if (window.$CCDK && window.$CCDK.CCToken) {
      const token = window.$CCDK.CCToken.getToken();
      window.postMessage({ type: 'GET_TOKEN_RESULT', token }, '*');
    } else {
      window.postMessage({ type: 'GET_TOKEN_RESULT', error: 'window.$CCDK 未加载' }, '*');
    }
  },
  setToken: function(token) {
    try {
      window.$CCDK.CCToken.setToken(token);
      window.postMessage({ type: 'SET_TOKEN_RESULT', success: true }, '*');
    } catch (error) {
      window.postMessage({ type: 'SET_TOKEN_RESULT', error: error.message }, '*');
    }
  },
  clearToken: function() {
    try {
      if (window.$CCDK && window.$CCDK.CCToken) {
        window.$CCDK.CCToken.setToken('');
        window.postMessage({ type: 'SET_TOKEN_RESULT', success: true }, '*');
      }
    } catch (error) {
      window.postMessage({ type: 'SET_TOKEN_RESULT', error: error.message }, '*');
    }
  }
};

// 监听来自 content script 的消息
window.addEventListener('message', function(event) {
  if (event.data.type === 'EXECUTE_GET_TOKEN') {
    window.tokenManager.getToken();
  } else if (event.data.type === 'EXECUTE_GET_CONFIG') {
    window.tokenManager.getConfig();
  } else if (event.data.type === 'EXECUTE_SET_TOKEN') {
    window.tokenManager.setToken(event.data.token);
  } else if (event.data.type === 'EXECUTE_CLEAR_TOKEN') {
    window.tokenManager.clearToken();
  }
});