// 桥梁工程填报系统 - 表单处理模块

const formHandler = {
    // 初始化表单事件监听器
    init: function() {
        this.initEventListeners();
    },

    // 设置事件监听器
    initEventListeners: function() {
        const ui = uiUpdater;

        // 1. 桥梁选择变化
        ui.bridgeSelect.addEventListener('change', this.handleBridgeChange.bind(this));

        // 2. 部位选择变化
        ui.partSelect.addEventListener('change', this.handlePartChange.bind(this));

        // 3. 墩号选择变化
        ui.pierSelect.addEventListener('change', this.handlePierChange.bind(this));

        // 4. 幅/编号选择变化
        ui.sectionSelect.addEventListener('change', this.handleSectionChange.bind(this));

        // 5. 工序选择变化
        ui.processSelect.addEventListener('change', this.handleProcessChange.bind(this));

        // 6. 日期选择变化
        ui.dateInput.addEventListener('change', function() {
            ui.updateSummaryDate();
        });

        // 7. 表单提交
        document.getElementById('singlePageForm1').addEventListener('submit', this.handleFormSubmit.bind(this));
    },

    // 桥梁选择变化处理
    handleBridgeChange: async function(event) {
        const bridgeValue = event.target.value;
        console.log('桥梁选择变化:', bridgeValue);

        uiUpdater.updateCurrentValue('bridge', bridgeValue);
        uiUpdater.updateSummary('bridge', bridgeValue);

        if (bridgeValue) {
            try {
                // 显示加载状态
                const partSelect = uiUpdater.partSelect;
                partSelect.innerHTML = '<option value="">加载中...</option>';
                bridgeForm.disableSelect(partSelect);

                // 获取部位列表
                const response = await fetch('/api/get_parts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ bridge: bridgeValue })
                });

                if (!response.ok) {
                    throw new Error(`HTTP错误: ${response.status}`);
                }

                const data = await response.json();

                console.log('API返回的部位数据:', data);

                // 检查数据结构
                if (!data || !data.parts) {
                    throw new Error('返回的数据格式不正确');
                }

                // 更新部位下拉菜单
                if (data.parts && data.parts.length > 0) {
                    console.log(`找到 ${data.parts.length} 个部位选项`);

                    // 清空现有选项
                    partSelect.innerHTML = '';

                    // 添加默认选项
                    const defaultOption = document.createElement('option');
                    defaultOption.value = '';
                    defaultOption.textContent = '-- 请选择部位 --';
                    partSelect.appendChild(defaultOption);

                    // 添加部位选项
                    data.parts.forEach(part => {
                        const option = document.createElement('option');
                        option.value = part;
                        option.textContent = part;
                        partSelect.appendChild(option);
                    });

                    // 关键修复：正确启用部位选择
                    bridgeForm.enableSelect(partSelect);

                    // 验证启用是否成功
                    console.log('验证部位下拉启用状态:', {
                        disabled: partSelect.disabled,
                        hasDisabledAttr: partSelect.hasAttribute('disabled')
                    });

                    // 重置后续选项
                    uiUpdater.resetDependentSelects('bridge');

                } else {
                    // 如果没有部位数据
                    partSelect.innerHTML = '<option value="">-- 该桥梁暂无部位数据 --</option>';
                    bridgeForm.disableSelect(partSelect);
                    bridgeForm.showMessage(`桥梁 ${bridgeValue} 暂无部位数据`, 'error');
                }

            } catch (error) {
                console.error('获取部位失败:', error);
                bridgeForm.showMessage(`获取部位列表失败: ${error.message}`, 'error');

                // 重置到初始状态
                uiUpdater.partSelect.innerHTML = '<option value="">-- 加载失败，请重试 --</option>';
                bridgeForm.disableSelect(uiUpdater.partSelect);
                uiUpdater.resetDependentSelects('bridge');
            }
        } else {
            // 如果没有选择桥梁，重置所有
            uiUpdater.resetDependentSelects('bridge');
        }
    },

    // 部位选择变化处理
    handlePartChange: async function(event) {
        const partValue = event.target.value;
        console.log('部位选择变化:', partValue);

        uiUpdater.updateCurrentValue('part', partValue);
        uiUpdater.updateSummary('part', partValue);

        const bridgeValue = uiUpdater.getCurrentValue('bridge');

        if (partValue && bridgeValue) {
            try {
                // 获取墩号选项和工序列表
                const [posResponse, procResponse] = await Promise.all([
                    fetch('/api/get_position_options', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            bridge: bridgeValue,
                            part: partValue
                        })
                    }),
                    fetch('/api/get_processes', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ part: partValue })
                    })
                ]);

                if (!posResponse.ok || !procResponse.ok) {
                    throw new Error('数据请求失败');
                }

                const posData = await posResponse.json();
                const procData = await procResponse.json();

                 // 添加这里！！！查看墩号选项数据
                console.log('墩号选项数据:', posData.pier_options); // <-- 添加这行
                console.log('墩号选项数据类型:', typeof posData.pier_options); // <-- 也可以添加这行查看类型

                // 更新墩号选项
                bridgeForm.updateSelectOptions(uiUpdater.pierSelect, posData.pier_options, '-- 请选择墩号 --');
                bridgeForm.enableSelect(uiUpdater.pierSelect);

                // 更新位置格式
                uiUpdater.setPositionFormat(posData.format);

                // 更新工序选项
                bridgeForm.updateSelectOptions(uiUpdater.processSelect, procData.processes, '-- 请选择工序 --');
                bridgeForm.enableSelect(uiUpdater.processSelect);

                // 重置幅/编号和工序选择
                uiUpdater.resetSectionSelect();
                uiUpdater.processSelect.value = '';
                uiUpdater.updateCurrentValue('process', '');
                uiUpdater.updateSummary('process', '');

            } catch (error) {
                console.error('加载数据失败:', error);
                bridgeForm.showMessage('加载数据失败，请重试', 'error');
                uiUpdater.resetDependentSelects('part');
            }
        } else {
            uiUpdater.resetDependentSelects('part');
        }
    },

    // 墩号选择变化处理
    handlePierChange: async function(event) {
        const pierValue = event.target.value;

        // ========== 调试信息：开始 ==========
        console.group('🚀 handlePierChange 触发');
        console.log('✅ 函数已触发');
        console.log('墩号选择变化:', pierValue);
        console.log('当前bridge:', uiUpdater.getCurrentValue('bridge'));
        console.log('当前part:', uiUpdater.getCurrentValue('part'));
        // ========== 调试信息结束 ==========

        uiUpdater.updateCurrentValue('pier', pierValue);

        const bridgeValue = uiUpdater.getCurrentValue('bridge');
        const partValue = uiUpdater.getCurrentValue('part');

        if (pierValue && partValue && bridgeValue) {
            // ========== 调试信息：请求参数 ==========
            console.group('📡 准备API请求');
            console.log('请求条件满足:', true);
            console.log('部位类型:', partValue);
            console.log('墩号:', pierValue);
            console.log('桥梁:', bridgeValue);
            // ========== 调试信息结束 ==========
            uiUpdater.sectionLoader.style.display = 'block';
            uiUpdater.sectionSelect.innerHTML = '<option value="">加载中...</option>';
            bridgeForm.disableSelect(uiUpdater.sectionSelect);

            try {
                let apiUrl, requestBody;

                if (partValue === "桩基") {
                    apiUrl = '/api/get_pile_sections_detailed';
                    requestBody = {
                        bridge: bridgeValue,
                        part: partValue,
                        pier: pierValue
                    };
                } else {
                    apiUrl = '/api/get_sections_by_pier';
                    requestBody = {
                        bridge: bridgeValue,
                        part: partValue,
                        pier: pierValue
                    };
                }

                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(requestBody)
                });

                if (!response.ok) throw new Error('获取数据失败');

                const data = await response.json();

                // ========== 调试信息：API响应 ==========
                console.group('📥 API响应数据');
                console.log('API URL:', apiUrl);
                console.log('响应状态:', response.status);
                console.log('响应数据:', data);

                // 重点检查数据
                console.log('sections是否为数组:', Array.isArray(data.sections));
                console.log('sections长度:', data.sections ? data.sections.length : 0);
                console.log('sections详细内容:', data.sections);

                // 如果是桩基，检查特殊字段
                if (partValue === "桩基") {
                    console.log('section_count:', data.section_count);
                    console.log('桩基数据结构:', JSON.stringify(data.sections, null, 2));
                }
                console.groupEnd();

                if (data.error) {
                    throw new Error(data.error);
                }

                // 更新幅/编号下拉菜单
                // ========== 调试信息：分支判断 ==========
                console.group('🎯 开始处理下拉菜单');
                console.log('当前部位 partValue:', partValue);
                console.log('是否是桩基?', partValue === "桩基");
                console.log('sections数据是否有效?', data.sections && data.sections.length > 0);
                // ========== 调试信息结束 ==========
                if (partValue === "桩基" && data.sections && data.sections.length > 0) {
                     console.log('✅ 进入桩基分支');
                     // ========== 调试信息：调用方法前 ==========
                    console.log('调用 groupPileSections 前');
                    console.log('下拉菜单当前选项数:', uiUpdater.sectionSelect.options.length);
                    // ========== 调试信息结束 ==========
                    bridgeForm.groupPileSections(data.sections, data.section_count);
                    // ========== 调试信息：调用方法后 ==========
                    console.log('调用 groupPileSections 后');
                    console.log('下拉菜单当前选项数:', uiUpdater.sectionSelect.options.length);
                    console.log('下拉菜单HTML内容:', uiUpdater.sectionSelect.innerHTML);
                    // ========== 调试信息结束 ==========
                    bridgeForm.showPierInfo(pierValue, data.section_count, data.sections);
                } else {
                     console.log('✅ 进入非桩基分支');
                     console.log('将调用 updateSelectOptions');
                     // ========== 调试信息：下拉菜单更新 ==========
                    console.log('更新前下拉菜单:', {
                        选项数量: uiUpdater.sectionSelect.options.length,
                        是否禁用: uiUpdater.sectionSelect.disabled,
                        HTML内容: uiUpdater.sectionSelect.innerHTML
                    });
                    // ========== 调试信息结束 ==========
                    bridgeForm.updateSelectOptions(uiUpdater.sectionSelect, data.sections, '-- 请选择编号 --');
                    // ========== 调试信息：更新后检查 ==========
                    console.log('更新后下拉菜单:', {
                        选项数量: uiUpdater.sectionSelect.options.length,
                        HTML内容: uiUpdater.sectionSelect.innerHTML
                    });
                    // ========== 调试信息结束 ==========
                    uiUpdater.pierInfo.style.display = 'none';
                }
                console.groupEnd();
                bridgeForm.enableSelect(uiUpdater.sectionSelect);
                uiUpdater.updateCurrentValue('section', '');
                uiUpdater.updatePositionPreview();

            } catch (error) {
                console.error('获取编号失败:', error);
                // ========== 调试信息：错误详情 ==========
                console.group('❌ 发生错误');
                console.error('错误类型:', error.name);
                console.error('错误信息:', error.message);
                console.error('错误堆栈:', error.stack);
                console.error('发生错误的参数:', {
                    bridge: bridgeValue,
                    part: partValue,
                    pier: pierValue
                });
                console.groupEnd();
                // ========== 调试信息结束 ==========
                bridgeForm.showMessage('获取编号失败，请重试', 'error');
                uiUpdater.resetSectionSelect();
            } finally {
                uiUpdater.sectionLoader.style.display = 'none';
                // ========== 调试信息：最终状态 ==========
                console.log('🎉 处理完成');
                console.log('下拉菜单最终状态:', {
                    可见性: uiUpdater.sectionSelect.style.display,
                    禁用状态: uiUpdater.sectionSelect.disabled,
                    选项数量: uiUpdater.sectionSelect.options.length
                });
                console.groupEnd(); // 结束最外层的 group
                // ========== 调试信息结束 ==========
            }
        } else {
            uiUpdater.resetSectionSelect();
        }
    },

    // 幅/编号选择变化处理
    handleSectionChange: function(event) {
        const sectionValue = event.target.value;
        console.log('编号选择变化:', sectionValue);

        uiUpdater.updateCurrentValue('section', sectionValue);
        uiUpdater.updatePositionPreview();
    },

    // 工序选择变化处理
    handleProcessChange: function(event) {
        const processValue = event.target.value;
        console.log('工序选择变化:', processValue);

        uiUpdater.updateCurrentValue('process', processValue);
        uiUpdater.updateSummary('process', processValue);
    },

    // 表单提交处理
    handleFormSubmit: async function(e) {
        e.preventDefault();

        const bridgeValue = uiUpdater.getCurrentValue('bridge');
        const partValue = uiUpdater.getCurrentValue('part');
        const pierValue = uiUpdater.getCurrentValue('pier');
        const sectionValue = uiUpdater.getCurrentValue('section');
        const processValue = uiUpdater.getCurrentValue('process');
        const dateInput = uiUpdater.dateInput;

        if (!bridgeForm.validateForm(bridgeValue, partValue, pierValue, sectionValue, processValue, dateInput)) {
            bridgeForm.showMessage('请填写所有必填项', 'error');
            return;
        }

        const submitBtn = document.getElementById('submitBtn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 提交中...';
        submitBtn.disabled = true;

        try {
            const formData = {
                bridge: bridgeValue,
                part: partValue,
                pier: pierValue,
                section: sectionValue,
                process: processValue,
                date: dateInput.value
            };

            console.log('提交的数据:', formData);

            const response = await fetch('/api/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (result.success) {
                bridgeForm.showMessage(result.message, 'success');
                uiUpdater.resetFormAfterSubmit();
            } else {
                bridgeForm.showMessage(result.message, 'error');
            }

        } catch (error) {
            console.error('提交失败:', error);
            bridgeForm.showMessage('提交失败: ' + error.message, 'error');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
};