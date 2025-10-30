import React, { useState, useEffect } from 'react';
import Styles from "./queries.module.css";
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import { FaCopy, FaEdit } from 'react-icons/fa';
import { RiDeleteBin6Line } from 'react-icons/ri';
import InputBoxComponent from '../../shared/components/input_component/InputBoxComponent';
import Select from "react-select";
import { url } from '../../environments/api_urls';
import { fetchApi } from '../../shared/services/http/HttpMethod';
import Loader from '../../shared/components/loader/Loader';
import Success from '../../shared/modals/success/Success';
import Fail from '../../shared/modals/fail/Fail';
import useTheme from '../../shared/hooks/use_theme/useTheme';
import CopyToClipboard from 'react-copy-to-clipboard';
import { actBody } from '../../shared/constants/activityBody';
import { useLocation } from 'react-router-dom';
import moment from 'moment';

export const handleSubmiQuery = async ({
    setLoading,
    editing,
    query,
    selectedOption,
    currentModule,
    url,
    fetchApi,
    openModal,
    setOpenModal,
    fetchData,
    actBody,
    path,
    moduleNames,
    setQuery,
    setSelectedOption,
    sessionStorage,
}) => {
    try {
        setLoading(true);
        let bodyToSend;
        let finalUrl;
        let method;
        if (editing.edit) {
            bodyToSend = {
                question_id: editing?.questionId,
                question: query,
            };
            method = "PUT";
            finalUrl = url.queries.editQuery;
        } else {
            bodyToSend = {
                question: query,
                vis_type: selectedOption.value,
                tab_id: currentModule[path],
            };
            method = "POST";
            finalUrl = url.queries.addQuery;
        }
        const response = await fetchApi(method, finalUrl, false, bodyToSend);

        if (editing.edit) {
            setOpenModal({
                ...openModal,
                success: true,
                message: "Query updated successfully.",
            });
            // fetchApi("POST", url.logs.logActivity, false, {
            //     ...actBody,
            //     activity_type: `Queries edited successfully in ${moduleNames[path]}.`,
            //     emp_id: sessionStorage.getItem("user_id"),
            //     activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')
            // });
        } else {
            setOpenModal({
                ...openModal,
                success: true,
                message: "Query added successfully.",
            });
            // fetchApi("POST", url.logs.logActivity, false, {
            //     ...actBody,
            //     activity_type: `Queries added successfully in ${moduleNames[path]}.`,
            //     emp_id: sessionStorage.getItem("user_id"),
            //     activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')
            // });
        }
        setLoading(false);
        fetchData();
    } catch (error) {
        setOpenModal({
            ...openModal,
            fail: true,
            message: editing.edit
                ? "Failed to update query."
                : "Failed to add query.",
        });
        setLoading(false);
        // if (editing.edit) {
        //     fetchApi("POST", url.logs.logActivity, false, {
        //         ...actBody,
        //         activity_type: `Failed to update query.in ${moduleNames[path]}: ${error}.`,
        //         emp_id: sessionStorage.getItem("user_id"),
        //         activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')
        //     });
        // } else {
        //     fetchApi("POST", url.logs.logActivity, false, {
        //         ...actBody,
        //         activity_type: `Failed to add query in ${moduleNames[path]} : ${error}.`,
        //         emp_id: sessionStorage.getItem("user_id"),
        //         activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')
        //     });
        // }
    }
    setQuery("");
    setSelectedOption(null);
};

export const handleDeleteQuery = async ({
    query,
    setLoading,
    setQuery,
    fetchApi,
    setOpenModal,
    openModal,
    fetchData,
    url,
    actBody,
    sessionStorage,
    moduleNames,
    path
}) => {
    const bodyToSend = {
        question_id: query?.question_id
    };

    try {
        setLoading(true);
        setQuery("");
        const response = await fetchApi("DELETE", url.queries.deleteQuery, false, bodyToSend);
        setOpenModal({ ...openModal, success: true, message: 'Query deleted successfully.' });
        setLoading(false);
        fetchData();
        // fetchApi("POST", url.logs.logActivity, false, {
        //     ...actBody,
        //     activity_type: `Queries deleted successfully in ${moduleNames[path]}.`,
        //     emp_id: sessionStorage.getItem("user_id"),
        //     activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')

        // });
    } catch (error) {
        setLoading(false);
        setOpenModal({ ...openModal, fail: true, message: 'Failed to delete query.' });
        // fetchApi("POST", url.logs.logActivity, false, {
        //     ...actBody,
        //     activity_type: `Failed to delete Query in ${moduleNames[path]}. : ${error}`,
        //     emp_id: sessionStorage.getItem("user_id"),
        //     activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')
        // });
    }
};


// Exporting the functions at the top of your component

export const handleChange = (selected, setSelectedOption) => {
    setSelectedOption(selected);
};

export const handleEditQuery = (query, setEditing, setQuery, setSelectedOption, options) => {
    console.log({ query });
    setEditing({ edit: true, questionId: query?.question_id });
    setQuery(query?.question);
    setSelectedOption(options.find(option => option.value.toLowerCase() === query?.vis_type.toLowerCase()));
};


export const handleCloseAfterSuccess = (setOpenModal) => {
    setOpenModal({ success: false, message: "", fail: false });
};


const Queries = () => {
    const { theme } = useTheme();
    const [questionsList, setQuestionsList] = useState([]);
    const [gridApi, setGridApi] = useState(null);
    const [selectedOption, setSelectedOption] = useState(null);
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [editing, setEditing] = useState({
        edit: false,
        questionId: null,
    });
    const [copid, setCopied] = useState({
        copiedId: null,
        isClicked: false,
    });
    const [openModal, setOpenModal] = useState({
        success: false,
        successBackToSamePage: false,
        fail: false,
        message: "",
        data: null,
    });

    const location = useLocation();
    console.log('location', location)
    const path = location?.pathname;
    console.log('path', path)

    const moduleNames = {
        "/main/loan-performance/Queries/": "Loan Performance",
        "/main/customer-service/Queries/": "Customer Service",
        "/main/bank-reconciliation/Queries/": "Bank Reconciliation",
    }

    const currentModule = {
        "/main/loan-performance/Queries/": "1",
        "/main/customer-service/Queries/": "2",
        "/main/bank-reconciliation/Queries/": "3",
    }

    const colDefs = [
        {
            width: 120,
            headerName: 'Sr. No.',
            field: 'question_id',
            sortable: true,
            cellRenderer: (params) => {
                return params.node.rowIndex + 1;
            },
        }, {
            flex: 2,
            headerName: 'Question',
            field: 'question',
            sortable: true,
            cellClass: 'wrap-text',
            cellRenderer: (params) => (
                <div title={params?.data?.question}>
                    {params?.data?.question}
                </div>
            ),
        },
        { width: 180, headerName: 'Category', field: 'vis_type', sortable: true },
        {
            width: 100,
            headerName: 'Action',
            headerClass: 'bold-header',
            field: 'action',
            cellRenderer: (params) => {
                const question = params?.data?.question;
                const questionId = params?.data?.question_id;

                return (
                    <div className={Styles.IconsContainer}>
                        <CopyToClipboard
                            data-testid={`copy-btn-${questionId}`}
                            text={question}
                            onCopy={() => handleCopy(questionId)}
                        >
                            <FaCopy
                                fill={(copid.isClicked && copid?.copiedId === questionId) ? "#45C656" : "#C9182D"}
                                size={13}
                                style={{ cursor: 'pointer' }}
                            />
                        </CopyToClipboard>
                        <FaEdit
                            color="#C9182D"
                            size={13}
                            style={{ cursor: 'pointer' }}
                            data-testid={`edit-icon-${questionId}`}
                            onClick={() => handleEditQuery(params.data, setEditing, setQuery, setSelectedOption, options)} // Pass params.data and other required props
                        />

                        <RiDeleteBin6Line
                            color="#C9182D"
                            style={{ cursor: 'pointer' }}
                            data-testid={`delete-icon-${questionId}`}
                            onClick={() => handleDeleteQuery({
                                query: params.data,
                                setLoading,
                                setQuery,
                                fetchApi,
                                setOpenModal,
                                openModal,
                                fetchData,
                                url,
                                actBody,
                                sessionStorage,
                                moduleNames,
                                path
                            })}
                        />

                    </div>
                );
            },
        },
    ];

    const options = [
        { value: "Bar Chart", label: "Bar Chart" },
        { value: "Pie Chart", label: "Pie Chart" },
        { value: "Trend Chart", label: "Trend Chart" },
        { value: "Descriptive", label: "Descriptive" },
        { value: "Doughnut", label: "Doughnut" },
        { value: "Table", label: "Table" },
    ];

    const defaultColDef = {
        resizable: true,
        sortable: true,
    };

    const paginationPageSize = 20;

    const gridOptions = {
        animateRows: true,
    };

    const getRowStyle = (params) => {
        return { background: params.node.rowIndex % 2 === 0 ? '#f9f9f9' : 'white' };
    };

    const onGridReady = (params) => {
        setGridApi(params.api);
    };


    const customStyles = {
        control: (base) => ({
            ...base,
            width: 300, // Set custom width
            height: 30, // Set custom height
            minHeight: 36, // Ensures it doesn't shrink below this height
            borderRadius: "15px", // Set border-radius
            borderColor: "transparent",
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
            fontSize: "12px",
            backgroundColor: theme == "dark" ? "#424141" : "#fff",
        }),
        option: (base, state) => ({
            ...base,
            padding: "3px 10px", // Reduce top/bottom and side padding
            backgroundColor: state.isFocused ? "#FCB71D" : "transparent", // Change hover color
            color: state.isFocused ? theme == "dark" ? "#ECECEC" : "black" : "gray",
            cursor: 'pointer'
        }),
        menu: (base) => ({
            ...base,
            width: 300,
            backgroundColor: theme == "dark" ? "#424141" : "#fff"
        }),
    };



    const fetchData = async () => {
        try {
            setLoading(true);
            const getAllResponse = await fetchApi("GET", url.queries.getAllQueries.replace("tab_id=1", `tab_id=${currentModule[path]}`), false, false);
            console.log('getAllResponse', getAllResponse)
            setQuestionsList(getAllResponse?.data);
            setLoading(false);
            // fetchApi("POST", url.logs.logActivity, false, { ...actBody, activity_type: `Queries fetched successfully in ${moduleNames[path]}.`, emp_id: sessionStorage.getItem("user_id"),
            // activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss') })
        }
        catch (error) {
            console.log('error', error)
            setOpenModal({ ...openModal, fail: true, message: 'Failed to fetch queries.' });
            setLoading(false);
            // fetchApi("POST", url.logs.logActivity, false, { ...actBody, activity_type: `Queries Failed in ${moduleNames[path]} : ${error}`, emp_id: sessionStorage.getItem("user_id"),
            // activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss') })
        }
    };
    useEffect(() => {
        fetchData();
    }, [currentModule[path]]);


    const handleCopy = (id) => {
        setCopied({
            copiedId: id,
            isClicked: true,
        });
        setTimeout(() => {
            setCopied({
                copiedId: null,
                isClicked: false,
            });
        }, 1500);
    };



    return (
        <>
            <div data-testid='queries-div' className={Styles['main-container']}>
                <div className={Styles.content}>
                    <div
                        className="ag-theme-alpine"
                        style={{ minHeight: '30vh', height: '69vh', width: '100%', overflow: 'hidden' }}
                    >
                        <AgGridReact
                            rowData={questionsList}
                            columnDefs={colDefs}
                            defaultColDef={defaultColDef}
                            rowHeight={25.84}
                            pagination={true}
                            paginationPageSize={paginationPageSize}
                            overlayLoadingTemplate={"No data available"}
                            tooltipShowDelay={0}
                            suppressColumnMoveAnimation={false}
                            onGridReady={onGridReady}
                            getRowStyle={getRowStyle}
                            rowSelection="multiple"
                            suppressRowClickSelection={true}
                            gridOptions={gridOptions}
                        />
                    </div>
                    <div className={Styles["add-query-container"]}>
                        <Select
                            options={options} // Pass the list of options
                            styles={customStyles} // Pass custom styles for dropdown
                            value={selectedOption} // Bind the selected option to the value
                            onChange={(selected) => handleChange(selected, setSelectedOption)} // Pass selected option to handleChange
                            placeholder="Select Response Type"
                            isClearable
                            isSearchable
                            menuPlacement="top"
                        />

                        <InputBoxComponent
                            width={'50%'}
                            height={'6vh'}
                            data-testid='input-box'
                            value={query}
                            onChange={setQuery} // Ensure `setQuery` is a function that updates the state
                            onSubmit={() => {
                                handleSubmiQuery({
                                    setLoading,
                                    editing,
                                    query,
                                    selectedOption,
                                    currentModule: { path },
                                    url,
                                    fetchApi,
                                    openModal,
                                    setOpenModal,
                                    fetchData,
                                    actBody,
                                    path,
                                    moduleNames,
                                    setQuery,
                                    setSelectedOption,
                                    sessionStorage,
                                });
                            }}
                            loading={loading}
                            hoverable={false}
                            placeholder='Please enter your query'
                        />
                    </div>

                </div>

            </div>
            <Loader loading={loading} />
            <Success
                isOpen={openModal.success} // Pass the state to control visibility of the success modal
                setIsOpen={setOpenModal} // Pass the function to control modal state
                handleOnOk={() => handleCloseAfterSuccess(setOpenModal)} // Close the modal on success
                message={openModal.message} // Pass the message to display in the success modal
                handleOnCancel={() => handleCloseAfterSuccess(setOpenModal)} // Close the modal on cancel
            />
            <Fail
                isOpen={openModal.fail} // Pass the state to control visibility of the fail modal
                setIsOpen={setOpenModal} // Pass the function to control modal state
                handleOnOk={() => handleCloseAfterSuccess(setOpenModal)} // Close the modal on failure
                message={openModal.message} // Pass the message to display in the fail modal
                handleOnCancel={() => handleCloseAfterSuccess(setOpenModal)} // Close the modal on cancel
            />

        </>
    );
};

export default Queries;
