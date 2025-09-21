document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const adminPanel = document.getElementById('admin-panel');
    const diaryPanel = document.getElementById('diary-panel');
    const diaryList = document.getElementById('diary-list');
    const changeCodeButton = document.getElementById('change-code');
    const newCodeDisplay = document.getElementById('new-code');

    let sessionTimeout;
    const encryptionKey = crypto.getRandomValues(new Uint8Array(32)); // 随机生成加密密钥

    // 检查本地存储中的登录状态
    if (localStorage.getItem('isLoggedIn') === 'true') {
        const expiration = parseInt(localStorage.getItem('sessionExpiration'), 10);
        if (Date.now() < expiration) {
            adminPanel.style.display = 'block';
            diaryPanel.style.display = 'block';
            loadDiaries();
            extendSession();
        } else {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('sessionExpiration');
        }
    }

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const secretCode = document.getElementById('secret-code').value;

        // 验证秘密代码
        const encryptedCode = localStorage.getItem('encryptedCode');
        if (encryptedCode && await verifyCode(secretCode, encryptedCode)) {
            alert('登录成功！');
            adminPanel.style.display = 'block';
            diaryPanel.style.display = 'block';
            loadDiaries();
            localStorage.setItem('isLoggedIn', 'true');
            extendSession();
        } else {
            alert('秘密代码错误，请重试！');
        }
    });

    changeCodeButton.addEventListener('click', async () => {
        const newCode = generateNewCode();
        const encryptedCode = await encryptCode(newCode);
        localStorage.setItem('encryptedCode', encryptedCode);
        newCodeDisplay.textContent = `新的秘密代码：${newCode}`;
        newCodeDisplay.style.display = 'block';
        console.log(`新的秘密代码：${newCode}`); // 输出到日志
    });

    function extendSession() {
        const expiration = Date.now() + 5 * 60 * 1000; // 5分钟时效
        localStorage.setItem('sessionExpiration', expiration.toString());
        clearTimeout(sessionTimeout);
        sessionTimeout = setTimeout(() => {
            alert('登录时效已过，请重新登录！');
            adminPanel.style.display = 'none';
            diaryPanel.style.display = 'none';
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('sessionExpiration');
        }, 5 * 60 * 1000);
    }

    function generateNewCode() {
        return Math.random().toString(36).substring(2, 10); // 简单生成随机代码
    }

    async function encryptCode(code) {
        const iv = crypto.getRandomValues(new Uint8Array(12)); // 生成随机IV
        const encoder = new TextEncoder();
        const encodedCode = encoder.encode(code);
        const cipher = await crypto.subtle.encrypt(
            {
                name: 'AES-GCM',
                iv: iv
            },
            await crypto.subtle.importKey('raw', encryptionKey, { name: 'AES-GCM' }, false, ['encrypt']),
            encodedCode
        );
        return JSON.stringify({ cipher: Array.from(new Uint8Array(cipher)), iv: Array.from(iv) });
    }

    async function verifyCode(inputCode, encryptedData) {
        const { cipher, iv } = JSON.parse(encryptedData);
        const decoder = new TextDecoder();
        const decryptedCode = await crypto.subtle.decrypt(
            {
                name: 'AES-GCM',
                iv: new Uint8Array(iv)
            },
            await crypto.subtle.importKey('raw', encryptionKey, { name: 'AES-GCM' }, false, ['decrypt']),
            new Uint8Array(cipher)
        );
        return decoder.decode(decryptedCode) === inputCode;
    }

    // 加载日记列表
    function loadDiaries() {
        // 这里应该是从服务器或本地存储加载日记列表
        // 由于是静态网站，这里模拟一些日记数据
        const diaries = [
            { title: '示例日记', date: '2023-09-20', path: 'diaries/sample.md' }
        ];

        diaryList.innerHTML = '';
        diaries.forEach(diary => {
            const diaryItem = document.createElement('div');
            diaryItem.className = 'diary-item';
            diaryItem.innerHTML = `
                <h3>${diary.title}</h3>
                <p>日期：${diary.date}</p>
                <button class="view-diary" data-path="${diary.path}">查看</button>
            `;
            diaryList.appendChild(diaryItem);
        });

        // 添加查看日记的事件监听
        document.querySelectorAll('.view-diary').forEach(button => {
            button.addEventListener('click', function() {
                const path = this.getAttribute('data-path');
                viewDiary(path);
            });
        });
    }

    // 查看日记内容
    function viewDiary(path) {
        // 在实际应用中，这里应该是从服务器或本地存储加载日记内容
        // 由于是静态网站，这里模拟加载日记内容
        alert('在实际应用中，这里会显示日记内容。路径：' + path);
    }
});