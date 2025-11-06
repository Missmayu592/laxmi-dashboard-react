import React, { useState, useCallback, useRef } from 'react';
import Styles from './InputBoxComponent.module.css';
import { FiRefreshCcw } from 'react-icons/fi';
import { IoMdSend } from 'react-icons/io';
import Show from '../show/Show';
import useTheme from '../../../shared/hooks/use_theme/useTheme';
import { FaStopCircle } from 'react-icons/fa';
import magicPencil from "../../../assets/svgs/inputbar/magic-pencil.svg";
import refresh from "../../../assets/svgs/inputbar/refresh.svg";
import submitPrompt from "../../../assets/svgs/inputbar/submit-prompt.svg";
import { IoArrowUp } from 'react-icons/io5';
import { contextData } from '../../../contexts/MainContext';
import star_gen from "../../../assets/svgs/star_gen.svg";
import TextareaAutosize from 'react-textarea-autosize'; // ✅ imported package

const InputBoxComponent = ({
    width,
    height,
    placeholder = "Need some more information?",
    onClear,
    onSubmit,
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

    // ✅ Removed useEffect (no longer needed)

    const handleOnChange = useCallback(
        (e) => {
            onChange(e.target.value);
        },
        [onChange]
    );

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
                height: 'auto',
                width: width || '',
                margin: centered ? '0 auto' : '',
                transition: 'all ease-in-out 0.5s'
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


            <Show when={loading}>
                <button className={Styles['add-button']}>
                    <img src={refresh} alt="" className={Styles['send-img']} />
                </button>
            </Show>

            <Show when={ansLength > 0 && !loading}>
                <button className={Styles['add-button']} style={{ width: "20px" }} onClick={onClear}>
                    <img src={refresh} alt="" className={Styles['send-img']} />
                </button>
            </Show>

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
                <button data-testid='submitSend2' className={Styles['send-button']} onClick={handleSendClick}>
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
