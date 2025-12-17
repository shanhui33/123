// 桥梁工程填报系统 - 工具函数模块

const bridgeForm = {
    // ==================== 核心修复函数 ====================

    // 正确启用下拉菜单
    enableSelect: function(selectElement) {
        if (!selectElement) return;

        console.log(`启用 ${selectElement.id}...`);

        // 关键修复：同时使用两种方法
        // 1. 设置DOM属性为false
        selectElement.disabled = false;

        // 2. 完全移除disabled属性（不是设置值为"false"）
        selectElement.removeAttribute('disabled');

        // 3. 移除任何可能影响的可视化样式
        selectElement.classList.remove('disabled');
        selectElement.style.pointerEvents = 'auto';
        selectElement.style.opacity = '1';
        selectElement.style.cursor = 'pointer';

        console.log(`启用后 ${selectElement.id}.disabled =`, selectElement.disabled);
    },

    // 正确禁用下拉菜单
    disableSelect: function(selectElement) {
        if (!selectElement) return;

        selectElement.disabled = true;
        selectElement.setAttribute('disabled', 'disabled');
        selectElement.classList.add('disabled');
    },

    // ==================== 表单处理函数 ====================

    // 更新下拉菜单选项
    updateSelectOptions: function(selectElement, options, placeholderText) {
        console.log(`更新下拉菜单 ${selectElement.id}, 选项数量:`, options ? options.length : 0);

        if (!selectElement) {
            console.error('selectElement 为null或undefined');
            return;
        }

        // 保存当前值
        const currentValue = selectElement.value;

        // 清空现有选项
        selectElement.innerHTML = '';

        // 添加占位符选项
        const placeholderOption = document.createElement('option');
        placeholderOption.value = '';
        placeholderOption.textContent = placeholderText;
        selectElement.appendChild(placeholderOption);

        // 添加选项
        if (options && Array.isArray(options) && options.length > 0) {
            options.forEach(optionValue => {
                const option = document.createElement('option');
                option.value = optionValue;
                option.textContent = optionValue;
                selectElement.appendChild(option);
            });

            // 恢复之前选择的值（如果存在）
            if (currentValue && options.includes(currentValue)) {
                selectElement.value = currentValue;
            }
        }
    },

    // 分组显示桩基编号
    groupPileSections: function(sections, totalCount) {
        const sectionSelect = document.getElementById('sectionSelect');
        sectionSelect.innerHTML = '<option value="">-- 请选择桩基编号 --</option>';

        // 按前缀分组
        const groups = {};
        sections.forEach(section => {
            const match = section.match(/^([a-z0-9]+)-/i);
            if (match) {
                const prefix = match[1];
                if (!groups[prefix]) {
                    groups[prefix] = [];
                }
                groups[prefix].push(section);
            } else {
                // 如果没有前缀，放在默认组
                if (!groups['默认']) {
                    groups['默认'] = [];
                }
                groups['默认'].push(section);
            }
        });

        // 为每个分组创建optgroup
        Object.keys(groups).sort().forEach(prefix => {
            const groupSections = groups[prefix];

            const optgroup = document.createElement('optgroup');
            optgroup.label = `${prefix}系列 (${groupSections.length}根)`;

            groupSections.forEach(section => {
                const option = document.createElement('option');
                option.value = section;
                option.textContent = section;
                optgroup.appendChild(option);
            });

            sectionSelect.appendChild(optgroup);
        });
    },

    // 显示墩台信息
    showPierInfo: function(pier, count, sections) {
        const pierInfo = document.getElementById('pierInfo');

        // 分析系列信息
        const seriesInfo = {};
        sections.forEach(section => {
            const match = section.match(/^([a-z0-9]+)-/i);
            if (match) {
                const prefix = match[1];
                seriesInfo[prefix] = (seriesInfo[prefix] || 0) + 1;
            }
        });

        let seriesText = '';
        if (Object.keys(seriesInfo).length > 1) {
            seriesText = Object.keys(seriesInfo).map(prefix =>
                `<strong>${prefix}</strong>: ${seriesInfo[prefix]}根`
            ).join('，');
        }

        pierInfo.innerHTML = `
            <div>
                <strong>${pier}</strong> 桩基信息：
                <div style="margin-top: 5px;">总桩数：<strong>${count}</strong> 根</div>
                ${seriesText ? `<div style="margin-top: 3px;">分系列：${seriesText}</div>` : ''}
            </div>
        `;
        pierInfo.style.display = 'block';
    },

    // 显示消息
    showMessage: function(message, type) {
        const messageDiv = document.getElementById('message');
        messageDiv.textContent = message;
        messageDiv.className = `message ${type}`;
        messageDiv.style.display = 'block';

        setTimeout(() => {
            messageDiv.style.display = 'none';
        }, 5000);
    },

    // 下载文件
    downloadFile: function(bridgeName) {
        window.open(`/api/download/${encodeURIComponent(bridgeName)}`, '_blank');
    },

    // 验证表单
    validateForm: function(currentBridge, currentPart, currentPier, currentSection, currentProcess, dateInput) {
        const isValid = currentBridge &&
               currentPart &&
               currentPier &&
               currentSection &&
               currentProcess &&
               dateInput.value;

        console.log('表单验证结果:', isValid, {
            bridge: currentBridge,
            part: currentPart,
            pier: currentPier,
            section: currentSection,
            process: currentProcess,
            date: dateInput.value
        });

        return isValid;
    }
};