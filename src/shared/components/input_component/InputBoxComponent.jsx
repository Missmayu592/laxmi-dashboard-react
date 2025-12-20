import React, { useState, useCallback, useRef } from 'react';
import Styles from './InputBoxComponent.module.css';
import { FiRefreshCcw } from 'react-icons/fi'; // Note: Not used in the JSX below
import { IoMdSend } from 'react-icons/io'; // Note: Not used in the JSX below
import Show from '../show/Show';
import useTheme from '../../../shared/hooks/use_theme/useTheme';
import { FaStopCircle } from 'react-icons/fa';
import magicPencil from "../../../assets/svgs/inputbar/magic-pencil.svg";
import refresh from "../../../assets/svgs/inputbar/refresh.svg";
import submitPrompt from "../../../assets/svgs/inputbar/submit-prompt.svg"; // Note: Not used in the JSX below
import { IoArrowUp } from 'react-icons/io5';
import { contextData } from '../../../contexts/MainContext'; // Note: Not used in the JSX below
import star_gen from "../../../assets/svgs/star_gen.svg";
import TextareaAutosize from 'react-textarea-autosize';
import { fetchApi } from '../../services/http/HttpMethod';
import { url } from '../../../environments/api_urls';

const InputBoxComponent = ({
    width,
    height,
    placeholder = "Need some more information?",
    onClear,
    onSubmit,
    onStop,
    onRefresh,
    value,
    onChange,
    qerror,
    loading,
    centered,
    from,
    isClicked,
    hoverable,
    onFocus,
    onBlur,
    ansLength
}) => {
    const { theme } = useTheme();
    const textareaRef = useRef(null);
    const [selectedModel, setSelectedModel] = useState("gpt-5-mini");
    const modelOptions = ["gpt-4o", "gpt-5-mini"];

    const handleOnChange = useCallback(
        (e) => {
            onChange(e.target.value);
        },
        [onChange]
    );

    // ✅ Wrapped in useCallback for consistency
    const handleModelChange = useCallback(async (e) => {
        const newModel = e.target.value;
        setSelectedModel(newModel);
        const username = sessionStorage.getItem("userName");
        const bodyData = {
            username: username,
            selected_model: newModel,
        };

        try {
            const response = await fetchApi(
                "POST",
                url.model.select,
                false,
                bodyData
            );
            console.log("Model selection saved:", response);
            // You can add a success notification here
        } catch (error) {
            console.error("Failed to save model selection:", error);
            // You can add an error notification here
        }
    }, []); // Dependencies are empty since fetchApi/url are static imports

    const handleKeyDown = useCallback(
        (e) => {
            if (e.key === "Enter" && !e.shiftKey && !loading && value) {
                e.preventDefault();
                onSubmit();
            }
        },
        [onSubmit, loading, value]
    );

    const handleSendClick = useCallback(() => {
        if (!loading && value) onSubmit();
    }, [onSubmit, loading, value]);

    return (
        <div
            className={Styles['input-box']}
            style={{
                position: "fixed",
                bottom: "1.7vh",
                left: "calc(50% + 9vw)",
                transform: "translateX(-50%)",
                maxWidth: "55vw",
                width: "55vw",
              minHeight: "21px",
    height: "48px",
                padding: "6px 10px",
                alignItems: "flex-start"
            }}
        >

            {/* Magic Button */}
            <Show when={!loading}>
                <button data-testid='submitSend' className={Styles['magic-button']}>
                    <img src={magicPencil} alt="" className={Styles['magic-pen']} />
                </button>
            </Show>

            <Show when={loading}>
                <button data-testid='submitSend' className={Styles['magic-button']}>
                    <img src={magicPencil} alt="" className={Styles['magic-pen']} />
                </button>
            </Show>

            <TextareaAutosize
                ref={textareaRef}
                placeholder={placeholder}
                value={value}
                onFocus={onFocus}
                onBlur={onBlur}
                onChange={handleOnChange}
                className={Styles['input-field']}
                onKeyDown={handleKeyDown}
                disabled={loading}
                data-testid='input_comp'
                minRows={1}
                maxRows={8}
                style={{
                    cursor: loading ? "not-allowed" : "text",
                    resize: 'none',
                    overflow: 'auto'
                }}
            />

            {/* ✅ Dropdown MOVED to the right side */}
            <div className={Styles["model-dropdown-container"]}>
                <select
                    className={Styles["model-select-dropdown"]}
                    value={selectedModel}
                    onChange={handleModelChange}
                >
                    {modelOptions.map((model) => (
                        <option key={model} value={model}>
                            {model}
                        </option>
                    ))}
                </select>
            </div>

            {/* Refresh/Clear Buttons */}
            <Show when={loading}>
                <button className={Styles['add-button']}>
                    <img src={refresh} alt="" className={Styles['send-img']} />
                </button>
            </Show>

            <Show when={ansLength > 0 && !loading}>
                <button className={Styles['add-button']} style={{ width: "20px" }} onClick={onRefresh}>
                    <img src={refresh} alt="" className={Styles['send-img']} />
                </button>
            </Show>



            {/* Generate/Stop Buttons */}
            <Show when={!loading}>
                <button
                    data-testid="submitSend1"
                    className={`${Styles["gen-button"]} shining-effect`}
                    onClick={handleSendClick}
                >
                    {ansLength > 0 ? (
                        <IoArrowUp size={15} />
                    ) : (
                        <>
                            <img src={star_gen} style={{ width: "15px" }} alt="" />
                            <span style={{ padding: "3px 5px" }}>Generate</span>
                        </>
                    )}
                </button>
            </Show>

            <Show when={loading}>
                <button data-testid='submitSend2' className={Styles['send-button']} onClick={onClear}>
                    <FaStopCircle size={20} color={'#000000e6'} />
                </button>
            </Show>

            {qerror && (
                <span style={{ color: 'red', fontSize: '8pt' }}>
                    Please type the question first.
                </span>
            )}
        </div>
    );
};

export default React.memo(InputBoxComponent);