// 桥梁工程填报系统 - 主模块

// 主应用程序
const BridgeApp = {
    // 初始化应用程序
    init: function() {
        console.log('桥梁工程填报系统初始化...');

        // 设置默认日期
        uiUpdater.setDefaultDate();

        // 初始化表单事件监听器
        formHandler.init();

        // 初始化调试面板
        if (typeof debugModule !== 'undefined') {
            debugModule.init();
        }

        console.log('系统初始化完成');
    },

    // 页面加载完成后初始化
    onPageLoad: function() {
        console.log('页面完全加载完成');
        console.log('初始状态检查:');
        console.log('- 桥梁选择的值:', uiUpdater.bridgeSelect.value);
        console.log('- 部位下拉disabled:', uiUpdater.partSelect.disabled);
        console.log('- 部位下拉hasAttribute("disabled"):', uiUpdater.partSelect.hasAttribute('disabled'));

        // 如果桥梁已选择但部位下拉被禁用，尝试自动修复
        if (uiUpdater.bridgeSelect.value && uiUpdater.partSelect.disabled) {
            console.log('自动修复: 桥梁已选择但部位下拉被禁用');
            setTimeout(bridgeForm.forceEnablePartSelect, 500);
        }
    }
};

// 页面加载完成后初始化应用
window.addEventListener('load', function() {
    BridgeApp.onPageLoad();
});

// 初始化应用程序
BridgeApp.init();