// 桥梁工程填报系统 - UI更新模块

// 全局变量
let currentBridge = '';
let currentPart = '';
let currentPier = '';
let currentSection = '';
let currentProcess = '';
let positionFormat = '{pier}{section}';

// 初始化UI更新功能
const uiUpdater = {
    // 初始化DOM元素引用
    initDOMReferences: function() {
        this.bridgeSelect = document.getElementById('bridgeSelect');
        this.partSelect = document.getElementById('partSelect');
        this.pierSelect = document.getElementById('pierSelect');
        this.sectionSelect = document.getElementById('sectionSelect');
        this.processSelect = document.getElementById('processSelect');
        this.dateInput = document.getElementById('dateInput');
        this.positionPreview = document.getElementById('positionPreview');
        this.pierInfo = document.getElementById('pierInfo');
        this.sectionLoader = document.getElementById('sectionLoader');

        // 汇总元素
        this.summaryBridge = document.getElementById('summaryBridge');
        this.summaryPart = document.getElementById('summaryPart');
        this.summaryPosition = document.getElementById('summaryPosition');
        this.summaryProcess = document.getElementById('summaryProcess');
        this.summaryDate = document.getElementById('summaryDate');

        return this;
    },

    // 重置依赖的下拉菜单
    resetDependentSelects: function(trigger) {
        console.log(`重置依赖下拉菜单，触发: ${trigger}`);

        if (trigger === 'bridge') {
            currentPart = '';
            this.updateSummary('part', '');
        }

        if (trigger === 'bridge' || trigger === 'part') {
            // 重置墩号、幅、工序
            this.pierSelect.innerHTML = '<option value="">-- 请先选择部位 --</option>';
            bridgeForm.disableSelect(this.pierSelect);
            this.pierSelect.value = '';
            currentPier = '';

            this.resetSectionSelect();

            this.processSelect.innerHTML = '<option value="">-- 请先选择部位 --</option>';
            bridgeForm.disableSelect(this.processSelect);
            this.processSelect.value = '';
            currentProcess = '';
            this.updateSummary('process', '');
        }
    },

    // 重置幅/编号选择
    resetSectionSelect: function() {
        this.sectionSelect.innerHTML = '<option value="">-- 请先选择墩号 --</option>';
        bridgeForm.disableSelect(this.sectionSelect);
        this.sectionSelect.value = '';
        currentSection = '';
        this.pierInfo.style.display = 'none';
        this.updatePositionPreview();
        this.updateSummary('position', '');
    },

    // 更新位置预览
    updatePositionPreview: function() {
        if (currentPier && currentSection) {
            let positionText;
            if (currentPart === "桩基") {
                positionText = `${currentPier} ${currentSection}`;
            } else {
                positionText = positionFormat
                    .replace('{pier}', currentPier)
                    .replace('{section}', currentSection);
            }
            this.positionPreview.textContent = positionText;
            this.updateSummary('position', positionText);
        } else {
            this.positionPreview.textContent = '请完成上方选择...';
            this.updateSummary('position', '');
        }
    },

    // 更新汇总信息
    updateSummary: function(type, value) {
        const displayValue = value || '未选择';
        switch(type) {
            case 'bridge':
                this.summaryBridge.textContent = displayValue;
                break;
            case 'part':
                this.summaryPart.textContent = displayValue;
                break;
            case 'position':
                this.summaryPosition.textContent = displayValue;
                break;
            case 'process':
                this.summaryProcess.textContent = displayValue;
                break;
        }
    },

    // 更新日期汇总
    updateSummaryDate: function() {
        this.summaryDate.textContent = this.dateInput.value || '未选择';
    },

    // 设置默认日期
    setDefaultDate: function() {
        const today = new Date();
        this.dateInput.value = today.toISOString().split('T')[0];
        this.updateSummaryDate();
    },

    // 提交后重置表单
    resetFormAfterSubmit: function() {
        console.log('重置表单...');

        // 保留桥梁选择，重置其他
        currentPart = '';
        currentPier = '';
        currentSection = '';
        currentProcess = '';

        this.partSelect.value = '';
        this.pierSelect.value = '';
        this.sectionSelect.value = '';
        this.processSelect.value = '';

        // 部位下拉菜单保持可用（如果桥梁已选）
        if (currentBridge) {
            bridgeForm.enableSelect(this.partSelect);
        } else {
            bridgeForm.disableSelect(this.partSelect);
        }

        bridgeForm.disableSelect(this.pierSelect);
        bridgeForm.disableSelect(this.sectionSelect);
        bridgeForm.disableSelect(this.processSelect);

        this.resetSectionSelect();
        this.updateSummary('part', '');
        this.updateSummary('process', '');

        // 重置日期为今天
        this.setDefaultDate();

        // 聚焦到部位选择
        if (!this.partSelect.disabled) {
            setTimeout(() => {
                this.partSelect.focus();
            }, 100);
        }
    },

    // 更新当前值
    updateCurrentValue: function(type, value) {
        switch(type) {
            case 'bridge':
                currentBridge = value;
                break;
            case 'part':
                currentPart = value;
                break;
            case 'pier':
                currentPier = value;
                break;
            case 'section':
                currentSection = value;
                break;
            case 'process':
                currentProcess = value;
                break;
        }
    },

    // 获取当前值
    getCurrentValue: function(type) {
        switch(type) {
            case 'bridge':
                return currentBridge;
            case 'part':
                return currentPart;
            case 'pier':
                return currentPier;
            case 'section':
                return currentSection;
            case 'process':
                return currentProcess;
            default:
                return null;
        }
    },

    // 设置位置格式
    setPositionFormat: function(format) {
        positionFormat = format || '{pier}{section}';
    }
};

// 初始化UI更新器
uiUpdater.initDOMReferences();