let currentToken = '';

// 初始化时从 storage 获取 token
chrome.storage.local.get(['token'], function(result) {
  if (result.token) {
    currentToken = result.token;
    document.getElementById('tokenDisplay').textContent = result.token;
  }
});

function addLog(message, isHtml = false) {
  const logContainer = document.getElementById('logContainer');
  const logEntry = document.createElement('div');
  const timeStr = `[${new Date().toLocaleTimeString()}] `;
  
  if (isHtml) {
    logEntry.innerHTML = `<span style="color: #666;">${timeStr}</span>` + message;
  } else {
    logEntry.textContent = timeStr + message;
  }
  
  logContainer.appendChild(logEntry);
  logContainer.scrollTop = logContainer.scrollHeight;
}

document.getElementById('getToken').addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    chrome.tabs.sendMessage(tab.id, { action: 'getToken' });
    addLog('正在获取线上 Token...');
  } catch (error) {
    addLog(`错误：${error.message}`);
  }
});

document.getElementById('setToken').addEventListener('click', async () => {
  if (!currentToken) {
    addLog('错误：没有可用的 Token');
    return;
  }
  
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    chrome.tabs.sendMessage(tab.id, { action: 'setToken', token: currentToken });
    addLog('正在设置本地 Token...');
  } catch (error) {
    addLog(`错误：${error.message}`);
  }
});

document.getElementById('clearToken').addEventListener('click', async () => {
  try {
    // 清除存储的 token
    await chrome.storage.local.remove('token');
    currentToken = '';
    document.getElementById('tokenDisplay').textContent = '暂无 Token';
    addLog('Token 已清除');
    
    // 通知当前标签页清除 token
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    chrome.tabs.sendMessage(tab.id, { action: 'clearToken' });
  } catch (error) {
    addLog(`清除 Token 失败：${error.message}`);
  }
});

document.getElementById('setManualToken').addEventListener('click', async () => {
  const inputToken = document.getElementById('tokenInput').value.trim();
  if (!inputToken) {
    addLog('请输入有效的 Token');
    return;
  }

  try {
    // 保存到 storage
    currentToken = inputToken;
    await chrome.storage.local.set({ token: inputToken });
    document.getElementById('tokenDisplay').textContent = inputToken;
    document.getElementById('tokenInput').value = ''; // 清空输入框
    addLog('手动输入的 Token 已保存');

    // 设置到当前页面
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    chrome.tabs.sendMessage(tab.id, { action: 'setToken', token: inputToken });
  } catch (error) {
    addLog(`设置 Token 失败：${error.message}`);
  }
});

document.getElementById('copyToken').addEventListener('click', async () => {
  if (!currentToken) {
    addLog('没有可用的 Token 可复制');
    return;
  }

  try {
    await navigator.clipboard.writeText(currentToken);
    addLog('Token 已复制到剪贴板');
  } catch (error) {
    addLog(`复制失败：${error.message}`);
  }
});

function getLocalUrl() {
  if (!currentToken) return null;
  const port = document.getElementById('portInput').value || '8080';
  const binding = document.getElementById('bindingInput').value || 'binding';
  return {
    url: `http://localhost:${port}/#/?${binding}=${currentToken}`,
    port,
    binding
  };
}

document.getElementById('openLocal').addEventListener('click', async () => {
  const result = getLocalUrl();
  if (!result) {
    addLog('错误：没有可用的 Token');
    return;
  }
  
  try {
    await chrome.tabs.create({ url: result.url });
    addLog(`正在打开本地环境 (端口: ${result.port}, 参数名: ${result.binding})`);
  } catch (error) {
    addLog(`打开本地环境失败：${error.message}`);
  }
});

document.getElementById('copyLocalUrl').addEventListener('click', async () => {
  const result = getLocalUrl();
  if (!result) {
    addLog('错误：没有可用的 Token');
    return;
  }

  try {
    await navigator.clipboard.writeText(result.url);
    addLog('本地环境链接已复制到剪贴板');
  } catch (error) {
    addLog(`复制链接失败：${error.message}`);
  }
});

document.getElementById('checkVersion').addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url) {
      addLog('无法获取当前页面 URL');
      return;
    }
    
    let newUrl;
    const hashIndex = tab.url.indexOf('#');
    let baseUrl = hashIndex !== -1 ? tab.url.substring(0, hashIndex) : tab.url;
    
    // 确保 baseUrl 以 / 结尾
    if (!baseUrl.endsWith('/')) {
      baseUrl += '/';
    }
    
    newUrl = baseUrl + 'ccmonitor/sck';
    
    addLog('正在获取版本信息...');
    
    const response = await fetch(newUrl);
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }
    
    const data = await response.json();
    const info = [
      `<div><span class="log-key">服务名称:</span> <span class="log-value">${data.serviceName || '未知'}</span></div>`,
      `<div><span class="log-key">版本号:</span> <span class="log-value">${data.codeVersion || '未知'}</span></div>`,
      `<div><span class="log-key">分支:</span> <span class="log-value">${data.branch || '未知'}</span></div>`,
      `<div><span class="log-key">发布时间:</span> <span class="log-value">${data.releaseTime || '未知'}</span></div>`,
      `<div><span class="log-key">Digest:</span> <span class="log-value">${data.digest || '未知'}</span></div>`
    ].join('');
    
    addLog(`获取成功:<div style="margin-left: 20px; margin-top: 4px;">${info}</div>`, true);
  } catch (error) {
    addLog(`获取版本信息失败：${error.message}`);
  }
});

document.getElementById('copyConfig').addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // 使用 scripting API 在当前页面执行脚本获取 window.Glod
    const result = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      world: 'MAIN',
      func: () => {
        try {
          if (window.Glod) {
            return JSON.stringify(window.Glod, null, 2);
          }
          return null;
        } catch (e) {
          return { error: e.message };
        }
      }
    });

    const configStr = result[0].result;
    
    if (configStr && !configStr.error) {
      await navigator.clipboard.writeText(configStr);
      addLog('Config (window.Glod) 已复制到剪贴板');
    } else if (configStr && configStr.error) {
      addLog(`获取 Config 失败：${configStr.error}`);
    } else {
      addLog('当前页面未找到 window.Glod 对象');
    }
  } catch (error) {
    addLog(`复制 Config 失败：${error.message}`);
  }
});

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'GET_TOKEN_RESULT') {
    if (message.token) {
      currentToken = message.token;
      // 保存 token 到 storage
      chrome.storage.local.set({ token: message.token });
      document.getElementById('tokenDisplay').textContent = message.token;
      addLog('成功获取 Token');
    } else {
      addLog(`获取 Token 失败：${message.error || '未知错误'}`);
    }
  } else if (message.type === 'SET_TOKEN_RESULT') {
    if (message.success) {
      addLog('成功设置本地 Token');
    } else {
      addLog(`设置 Token 失败：${message.error || '未知错误'}`);
    }
  }
});


// 自动获取 token 的函数
async function autoGetToken() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    chrome.tabs.sendMessage(tab.id, { action: 'getToken' });
    addLog('自动获取线上 Token...');
  } catch (error) {
    addLog(`自动获取 Token 失败：${error.message}`);
  }
}

// 页面加载完成后自动执行获取 token
document.addEventListener('DOMContentLoaded', () => {
  // 从 storage 获取已存储的 token
  chrome.storage.local.get(['token'], function(result) {
    if (result.token) {
      currentToken = result.token;
      document.getElementById('tokenDisplay').textContent = result.token;
    }
    // 无论是否有存储的 token，都尝试获取最新的
    autoGetToken();
  });

  // 初始化端口设置
  const portInput = document.getElementById('portInput');
  const quickPorts = document.getElementById('quickPorts');

  // 默认选中 8080
  updateActiveTag('8080');

  // 监听端口输入变化
  portInput.addEventListener('input', (e) => {
    const port = e.target.value;
    updateActiveTag(port);
  });

  // 监听快捷标签点击
  quickPorts.addEventListener('click', (e) => {
    if (e.target.classList.contains('port-tag')) {
      const port = e.target.dataset.port;
      portInput.value = port;
      updateActiveTag(port);
    }
  });

  function updateActiveTag(port) {
    const tags = quickPorts.querySelectorAll('.port-tag');
    tags.forEach(tag => {
      if (tag.dataset.port === port) {
        tag.classList.add('active');
      } else {
        tag.classList.remove('active');
      }
    });
  }
});