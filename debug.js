// 桥梁工程填报系统 - 调试模块

const debugModule = {
    // 初始化调试功能
    init: function() {
        this.createDebugPanel();
    },

    // 紧急修复：强制启用部位下拉菜单
    forceEnablePartSelect: function() {
        const partSelect = document.getElementById('partSelect');
        if (!partSelect) return;

        console.log('=== 强制启用部位下拉菜单 ===');

        // 多种方法确保启用
        partSelect.disabled = false;
        partSelect.removeAttribute('disabled');

        // 移除任何可能的disabled相关属性
        ['disabled', 'aria-disabled', 'readonly'].forEach(attr => {
            if (partSelect.hasAttribute(attr)) {
                partSelect.removeAttribute(attr);
            }
        });

        // 设置样式
        partSelect.style.pointerEvents = 'auto';
        partSelect.style.opacity = '1';
        partSelect.style.cursor = 'pointer';

        console.log('强制启用结果:', {
            disabled: partSelect.disabled,
            hasDisabledAttr: partSelect.hasAttribute('disabled'),
            outerHTMLHasDisabled: partSelect.outerHTML.includes('disabled=')
        });
    },

    // 调试状态
    debugSelectState: function() {
        console.log('=== 调试下拉菜单状态 ===');

        const selects = {
            '桥梁': document.getElementById('bridgeSelect'),
            '部位': document.getElementById('partSelect'),
            '墩号': document.getElementById('pierSelect'),
            '编号': document.getElementById('sectionSelect'),
            '工序': document.getElementById('processSelect')
        };

        Object.entries(selects).forEach(([name, select]) => {
            console.log(`${name}下拉菜单:`);
            console.log(`- disabled: ${select.disabled}`);
            console.log(`- hasAttribute('disabled'): ${select.hasAttribute('disabled')}`);
            console.log(`- value: ${select.value}`);
            console.log(`- options: ${select.options.length}`);
            console.log('---');
        });
    },

    // 创建调试面板
    createDebugPanel: function() {
        const debugDiv = document.createElement('div');
        debugDiv.className = 'debug-panel';
        debugDiv.innerHTML = `
            <button class="debug-btn" onclick="debugModule.forceEnablePartSelect()">强制启用部位下拉</button>
            <button class="debug-btn info" onclick="debugModule.debugSelectState()">调试状态</button>
        `;
        document.body.appendChild(debugDiv);

        // 添加调试面板样式
        const style = document.createElement('style');
        style.textContent = `
            .debug-panel {
                position: fixed;
                top: 10px;
                right: 10px;
                background: white;
                padding: 10px;
                border-radius: 5px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                z-index: 10000;
            }
            
            .debug-btn {
                background: #f44336;
                color: white;
                border: none;
                padding: 8px 12px;
                border-radius: 3px;
                cursor: pointer;
                margin-bottom: 5px;
                width: 100%;
            }
            
            .debug-btn:hover {
                opacity: 0.9;
            }
            
            .debug-btn.info {
                background: #2196F3;
            }
        `;
        document.head.appendChild(style);
    }
};

// 将函数暴露给全局作用域以便HTML按钮使用
if (typeof bridgeForm !== 'undefined') {
    bridgeForm.forceEnablePartSelect = debugModule.forceEnablePartSelect;
}