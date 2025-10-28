import React, { useContext, useEffect, useState } from 'react'
import Styles from './User.module.css';
import Search_icon from "../../../assets/svgs/Search_icon.svg"
import { fetchApi } from '../../../shared/services/http/HttpMethod';
import { url } from '../../../environments/api_urls';
import { useNavigate } from 'react-router-dom';
import { decryptData } from '../../../shared/Encryptions/EncryptDecrypt';
import { FaArrowLeft, FaArrowRight, FaChevronDown, FaChevronUp, FaEye, FaStepBackward, FaStepForward } from 'react-icons/fa';
import './user.css';
import Show from '../../../shared/components/show/Show';
// import { DateRangePicker } from 'rsuite';
// import 'rsuite/dist/rsuite.min.css';
import moment from 'moment';
import Loader from '../../../shared/components/loader/Loader';
import { RiFilterOffFill } from 'react-icons/ri';
import { contextData } from '../../../contexts/MainContext';
import Fail from '../../../shared/modals/fail/Fail';
import { MdFilterAlt, MdOutlinePerson } from 'react-icons/md';
import BreadcrumbHeader from '../../../shared/breadcrumb/BreadcrumbHeader';
import { IoReturnUpBackOutline } from 'react-icons/io5';

export const processTableData = (tableData, setColumns, setRowData, setRowDataToFilter) => {
    if (tableData?.data && tableData?.data.length > 0) {
        const columnNames = Object.keys(tableData.data[0]);
        setColumns(columnNames);
        setRowData(tableData.data);
        setRowDataToFilter(tableData.data);
    } else {
        setColumns([]);
        setRowData([]);
        setRowDataToFilter([]);
    }
};


export const handleCloseAfterSuccess = (setOpenModal, openModal) => {
    setOpenModal({ ...openModal, success: false, message: "", fail: false });
};


export const handleModuleFilter = (moduleNum, setFilter) => {
    setFilter((prevFilters) => ({
        ...prevFilters,
        module: moduleNum,
        openModuleFilter: false,
    }));
};

export const handleDateFilter = (dateType, date, setFilter) => {
    setFilter((prevFilters) => ({
        ...prevFilters,
        dateFilter: { ...prevFilters.dateFilter, [dateType]: date },
    }));
};

export const currentBackPath = () => {
    const currentTab = Number(sessionStorage.getItem("tabId"))
    switch (currentTab) {
        case 1:
            return "/main/prompt/loan-performance";
        case 2:
            return "/main/prompt/customer-service";
        case 3:
            return "/main/prompt/bank-reconciliation";
        default:
            return undefined;
    }
};


const Users = () => {
    const { filter, setFilter } = useContext(contextData)
    const navigate = useNavigate();
    const [columns, setColumns] = useState([]);
    const [rowData, setRowData] = useState([]);
    const [rowDataToFilter, setRowDataToFilter] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [openModal, setOpenModal] = useState({
        success: false,
        successBackToSamePage: false,
        fail: false,
        message: "",
        data: null,
    });

    const [tableData, setTableData] = useState({
        "visualization_type": "table",
        "data_description": "This table offers a comprehensive breakdown of employee leave records, detailing leave types, durations, and approval statuses.",
        "chart_description": "A detailed overview of employee leave records, showcasing employee detail and duration for better insights into workforce management and scheduling.",
        "excel_file_name": "Employee_Leave_Records_Breakdown.xlsx",
        "data": []
    });

    const getUsers = async (allCleared) => {
        setFilter((prevFilters) => ({
            ...prevFilters,
            openModuleFilter: false,
            openDateFilter: { start: false, end: false }
        }));
        setLoading(true);

        try {
            const token = sessionStorage.getItem("token");
            let urlToFetch = url.logs.getUsers;

            if (filter.dateFilter.start && filter.dateFilter.end && filter.module.id !== 0 && !allCleared) {
                urlToFetch += `?start=${moment(filter.dateFilter.start).format('YYYY-MM-DD')}&end=${moment(filter.dateFilter.end).format('YYYY-MM-DD')}&tab_id=${filter.module.id}`;
            } else if (filter.dateFilter.start && filter.dateFilter.end && filter.module.id === 0 && !allCleared) {
                urlToFetch += `?start=${moment(filter.dateFilter.start).format('YYYY-MM-DD')}&end=${moment(filter.dateFilter.end).format('YYYY-MM-DD')}`;
            } else if (filter.module.id !== 0 && !allCleared) {
                urlToFetch += `?tab_id=${filter.module.id}`;
            }

            const response = await fetchApi('GET', urlToFetch, token);

            if (response.success && response.employees?.length !== 0) {
                console.log({ response });
                const table = response.employees.map((item, i) => ({
                    "Sr No": i + 1,
                    "Employee Id": item.emp_id,
                    "Employee Name": item.name,
                    "Role": item.role,
                    "Action": true,
                    "start": item.start ? moment(item.start).format('YYYY-MM-DD') : null,
                    "end": item.end ? moment(item.end).format('YYYY-MM-DD') : null,
                    "tab_id": filter.module.id ?? null
                }));
                setTableData((prevData) => ({ ...prevData, data: [...table] }));
            } else {
                setTableData((prevData) => ({ ...prevData, data: [] }));
            }
            setLoading(false);
        } catch (error) {
            setTableData((prevData) => ({ ...prevData, data: [] }));
            setLoading(false);
            setOpenModal({ ...openModal, fail: true, message: 'Failed to fetch users.' });
            console.log(error);
        }
    };

    console.log({ tableData: tableData?.data })
    const role = JSON.parse(sessionStorage.getItem('role'));
    const decryptedRole = decryptData(role?.ciphertext, role?.iv)

    useEffect(() => {
        // if (decryptedRole !== 'admin') {
        //     navigate(-1);
        // }
        getUsers();
    }, []);


    const rowsPerPage = 10;
    useEffect(() => {
        processTableData(tableData, setColumns, setRowData, setRowDataToFilter);
    }, [tableData?.data]);

    const filteredData = rowData.filter((row) =>
        columns.some((col) => row[col]?.toString().toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const paginateData = filteredData.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);
    console.log({ paginateData })

    const handleSearch = (event) => {
        const searchText = event.target.value;
        const lowerCaseSearchText = searchText.toLowerCase();
        console.log({ rowDataToFilter });

        const filteredData = rowDataToFilter?.filter((item) =>
        (`${item['Employee Id']}`.toLowerCase().includes(lowerCaseSearchText) ||
            item['Employee Name'].toLowerCase().includes(lowerCaseSearchText) ||
            item['Role'].toLowerCase().includes(lowerCaseSearchText) ||
            `${item["Sr No"]}`.toLowerCase().includes(lowerCaseSearchText))
        );

        setRowData(filteredData);
        setSearch(searchText);
    };


    const moduleNames = [{ id: 0, name: "All" }, { id: 1, name: "Loan Performance" }, { id: 2, name: "Customer Service" }, { id: 3, name: "Bank Reconciliation" }];

    const clearFilter = () => {
        setFilter((prevFilters) => ({
            ...prevFilters,
            module: { id: 0, name: "All" },
            dateFilter: { start: null, end: null },
            openModuleFilter: false,
            openDateFilter: { start: false, end: false }
        }));
        getUsers(true);
    };
    const ModuleFilterIcon = () => ((filter.openModuleFilter ? <FaChevronUp /> : <FaChevronDown />))
    const DateFilterIcon = () => ((filter.openDateFilter ? <FaChevronUp /> : <FaChevronDown />))

    const startDate = filter?.dateFilter ? moment(filter.dateFilter?.start).format('DD-MM-YYYY') : '';
    const endDate = filter?.dateFilter ? moment(filter.dateFilter?.end).format('DD-MM-YYYY') : '';
    const isFilterApplied = filter.module.name !== "All" || filter.dateFilter.start || filter.dateFilter.end;
    const formatDate = (dateString) => {
        if (!dateString) return "";
        const [year, month, day] = dateString.split("-");
        return `${day}-${month}-${year}`;
    };

    return (
        <div className={Styles['main-container']}>
              <div className={Styles["breadcrums"]}>
                    {/* <span data-testid="back-btn" style={{ all: 'unset', cursor: 'pointer', width: "40px" }} onClick={() => navigate(currentBackPath())}> <IoReturnUpBackOutline size={22} /> </span> */}
                    <button style={{ all: 'unset', cursor: 'pointer',width:"130px",color:'#9A9A9A' }} data-testid="archive-back"  onClick={() => navigate(currentBackPath())}>Archives</button>
                    <h1 style={{ fontSize: "18px", marginBottom: "3px" }}>Archives</h1>
                </div>
            <div className={Styles['filter-container']}>
                <div className={Styles["filter-dropdown-container"]}>
                    <button className={Styles['module-drop-btn']} onClick={() => setFilter((prevFilters) => ({ ...prevFilters, openModuleFilter: !prevFilters.openModuleFilter }))}>Module {filter.module ? `: ${filter.module.name}` : ''} <ModuleFilterIcon /></button>
                    <Show when={filter.openModuleFilter}>
                        <div className={Styles["modules-container"]}>
                            {moduleNames.map((item) => <p className={filter.module?.id == item?.id ? Styles[`active-module-name`] : Styles['normal']} key={item?.id} onClick={() => handleModuleFilter(item, setFilter)}>{item?.name}</p>)}
                        </div>
                    </Show>
                </div>

                <div className={Styles["filter-dropdown-container"]}>
                    <button
                        className={Styles["module-drop-btn"]}
                        onClick={() =>
                            setFilter((prevFilters) => ({
                                ...prevFilters,
                                openDateFilter: {
                                    start: !prevFilters.openDateFilter.start,
                                    end: false,
                                },
                            }))
                        }
                    >
                        Start Date {filter?.dateFilter?.start ? `: ${formatDate(filter.dateFilter.start)}` : ""}
                        <DateFilterIcon />
                    </button>
                    <Show when={filter.openDateFilter.start}>
                        <div className={Styles["date-picker-container"]}>
                            <input
                                type="date"
                                value={filter.dateFilter.start || ""}
                                onChange={(e) => {
                                    const selectedDate = e.target.value;
                                    if (selectedDate) {
                                        handleDateFilter("start", selectedDate, setFilter);
                                        setFilter((prevFilters) => ({
                                            ...prevFilters,
                                            openDateFilter: {
                                                ...prevFilters.openDateFilter,
                                                start: false,
                                            },  
                                        }));
                                    }
                                }}
                                placeholder="Select Date"
                                max={new Date().toISOString().split("T")[0]}
                            />
                        </div>
                    </Show>
                </div>

                <div className={Styles["filter-dropdown-container"]}>
                    <button
                        className={Styles["module-drop-btn"]}
                        onClick={() =>
                            setFilter((prevFilters) => ({
                                ...prevFilters,
                                openDateFilter: {
                                    start: false,
                                    end: !prevFilters.openDateFilter.end,
                                },
                            }))
                        }
                        style={{
                            cursor: !filter.dateFilter.start ? "not-allowed" : "pointer",
                        }}
                        title={!filter.dateFilter.start ? "Please select start date first" : ""}
                    >
                        End Date {filter?.dateFilter?.end ? `: ${formatDate(filter.dateFilter.end)}` : ""}
                        <DateFilterIcon />
                    </button>
                    <Show when={filter.openDateFilter.end}>
                        <div className={Styles["date-picker-container"]}>
                            <input
                                type="date"
                                value={filter.dateFilter.end || ""}
                                onChange={(e) => {
                                    const selectedDate = e.target.value;
                                    if (selectedDate) {
                                        handleDateFilter("end", selectedDate, setFilter);
                                        setFilter((prevFilters) => ({
                                            ...prevFilters,
                                            openDateFilter: {
                                                ...prevFilters.openDateFilter,
                                                end: false,
                                            },
                                        }));
                                    }
                                }}
                                placeholder="Select Date"
                                min={filter.dateFilter.start || ""}
                                max={new Date().toISOString().split("T")[0]}
                                disabled={!filter.dateFilter.start}
                            />
                        </div>
                    </Show>
                </div>

                <div className={Styles["apply-clear-filter-container"]}>
                    <button className={Styles["apply-btn"]} onClick={() => getUsers(false)}>Apply</button>
                    <button
                        data-testid="clear-filter-btn"
                        title={isFilterApplied ? "Filters Applied" : "Clear Filters"}
                        className={Styles["clear-filters-btn"]}
                        onClick={clearFilter}
                        disabled={!isFilterApplied}
                    >
                        {isFilterApplied ? <RiFilterOffFill /> : <MdFilterAlt />}
                    </button>
                </div>
                <div className={Styles["search-container"]}>
                    <img className={Styles['search-logo']} src={Search_icon} alt="search_logo" />
                    <input placeholder='Search' className={Styles['search-inp']} type="text" value={search} onChange={(e) => handleSearch(e)} />
                </div>
            </div>
            <Show when={paginateData?.length !== 0}>
                <>
                    {/* <div className="table-header-container">
                        {columns.map((col, index) => (
                            !(col == "start" || col == "end" || col == 'tab_id') && <h6 style={{ textAlign: col === "Action" ? 'center' : 'left' }} key={index} className={"table-header"}>{col}</h6>
                        ))}
                    </div> */}
                    {/* <div className="table-container">
                        <div className="table-wrapper">
                            <table className="table">
                                <tbody>
                                    {paginateData.length > 0 ? (
                                        [...paginateData].map((row, rowIndex) => {
                                            console.log({ row })
                                            return (
                                                <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'even' : 'odd'}>
                                                    {columns.map((col, colIndex) => {
                                                        return (
                                                            !(col == "start" || col == "end" || col == 'tab_id') &&
                                                            <td key={colIndex} className="table-data" style={{ textAlign: col === "Action" ? 'center' : 'left' }}>
                                                                {col === "Action" ? <FaEye style={{ cursor: 'pointer' }} onClick={() => navigate("/main/admin/user-activity", { state: { rowData: row } })} /> : row[col]}
                                                            </td>
                                                        )
                                                    }
                                                    )}
                                                </tr>
                                            )
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan={columns.length} className="no-data-placeholder">No data to display</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="pagination">
                            <button
                                onClick={() => handlePagination(1)}
                                disabled={currentPage === 1}
                                title="First Page"
                                data-testid="first-page-btn"
                            >
                                <FaStepBackward />
                            </button>
                            <button
                                onClick={() => handlePagination(currentPage - 1)}
                                disabled={currentPage === 1}
                                title="Previous Page"
                                data-testid="previous-page-btn"
                            >
                                <FaArrowLeft />
                            </button>
                            <span>
                                Page {currentPage} of {totalPages}
                            </span>
                            <button
                                onClick={() => handlePagination(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                title="Next Page"
                                data-testid="next-page-btn"
                            >
                                <FaArrowRight />
                            </button>
                            <button
                                onClick={() => handlePagination(totalPages)}
                                disabled={currentPage === totalPages}
                                title="Last Page"
                                data-testid="last-page-btn"
                            >
                                <FaStepForward />
                            </button>
                        </div>

                    </div> */}


                    <div className={Styles["users-list-container"]}>
                        {paginateData.length > 0 ? (
                            [...paginateData].map((row, rowIndex) => {
                                console.log({ row })
                                return (
                                    <div className={Styles["user-list-item"]} key={rowIndex}>
                                        <div className={Styles["user-name-container"]}>
                                            <div className={Styles["prifile-image-container"]}>
                                                <MdOutlinePerson fill='gray' />
                                            </div>
                                            <p style={{ width: "400px" }}>{row['Employee Name']}</p>
                                            <p style={{ width: "200px" }}>{row['Employee Id']}</p>
                                            <p>{row['Role']}</p>
                                        </div>
                                        <button className={Styles['user-click-btn']} onClick={() => navigate("/main/admin/user-activity", { state: { rowData: row } })}>
                                            <FaEye style={{ cursor: 'pointer', fontSize: '15px' }} fill='#666' />
                                        </button>
                                    </div>
                                )
                            })
                        ) :
                            <p colSpan={columns.length} className="no-data-placeholder">No data to display</p>
                        }
                    </div>
                </>
            </Show>
            <Loader loading={loading} />
            <Fail
                isOpen={openModal.fail}
                setIsOpen={setOpenModal}
                handleOnOk={handleCloseAfterSuccess}
                message={openModal.message}
                handleOnCancel={handleCloseAfterSuccess}
            />
        </div>
    )
}

export default Users
