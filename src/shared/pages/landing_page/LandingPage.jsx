import React, { useContext, useEffect, useRef, useState } from 'react'
import Styles from "./LandingPage.module.css"
import { FaUserCircle } from 'react-icons/fa'
import component3 from "../../../assets/svgs/landingPage/logo1.svg"
import Footer from '../../components/footer/Footer'
import { useNavigate } from 'react-router-dom'
import logout from '../../../assets/svgs/Logout.svg'
import { fetchApi } from '../../services/http/HttpMethod'
import { url } from '../../../environments/api_urls'
import { contextData } from '../../../contexts/MainContext'
import { actBody } from '../../constants/activityBody'
import LogoutModal from '../../modals/logout/LogoutModal'
import { handleLogout } from '../../components/feature_bar/FeatureBar'
import RntLogo from "../../../assets/svgs/RntLogo.svg"
import Loader from '../../components/loader/Loader'
import { FaTrash } from "react-icons/fa"
import Fail from '../../modals/fail/Fail'
import Success from '../../modals/success/Success'

export const handleProfile = (setProfileToggle, profileToggle) => {
    setProfileToggle(!profileToggle);
};

export const openModal = (setIsOpen, setMessage) => {
    setIsOpen(true);
    setMessage("Are you sure you want to Logout?");
};

export const handleClose = (setIsOpen) => {
    setIsOpen(false);
};

export const handleOutsideClick = (e, menuRef, setProfileToggle) => {
    if (menuRef.current && !menuRef.current.contains(e.target)) {
        setProfileToggle(false);
    }
};

const LandingPage = () => {
    const navigate = useNavigate();
    const [loader, setLoader] = useState(false)
    const { setAnalyzedata, setAnswers } = useContext(contextData);
    const [modalIsOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [datasets, setDatasets] = useState([]);
    const [datasetName, setDatasetName] = useState('');
    const [datasetFile, setDatasetFile] = useState(null);
    const [metadataFile, setMetadataFile] = useState(null);
    const [showUploadModal, setShowUploadModal] = useState(false)
    const [profileToggle, setprofileToggle] = useState(false)
    const [currentPage, setCurrentPage] = useState(1);
    const [failModal, setFailModal] = useState({
        success: false,
        successBackToSamePage: false,
        fail: false,
        message: "",
        data: null,
    });
    const [openModal, setOpenModal] = useState({
        success: false,
        successBackToSamePage: false,
        fail: false,
        message: "",
        data: null,
    });

    const userName = sessionStorage.getItem("userName")

    const menuRef = useRef(null);

    // Pagination logic
    const itemsPerPage = 6;
    const totalPages = Math.ceil(datasets.length / itemsPerPage);
    const currentDatasets = datasets.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const nextPage = () => {
        if (currentPage < totalPages) setCurrentPage(currentPage + 1);
    };

    const prevPage = () => {
        if (currentPage > 1) setCurrentPage(currentPage - 1);
    };

    const switchModule = (datasetId, datasetName) => {
        sessionStorage.setItem("datasetName", datasetName)
        sessionStorage.setItem("tabId", datasetId)
        console.log("Dataset ID->", datasetId, "Name->", datasetName)
        navigate(`/main/prompt/loan-performance`);
    };

    const handleListTable = async () => {
        try {
            setLoader(true)

            const response = await fetchApi("GET", url.logs.tableList, false)

            if (response?.success && response.datasets?.length > 0) {
                const mappedDatasets = response.datasets.map(ds => ({
                    id: ds.id,
                    name: ds.name,
                    rows: ds.row_count,
                    uploaded: ds.uploaded_at.split('T')[0]
                }));
                setDatasets(mappedDatasets);
                setLoader(false)
            } else {
                setLoader(false)
            }
        } catch (error) {
            setLoader(false)
            console.log(error);
        }
    }

    const handleCloseAfterSuccess = () => {
        handleListTable();
        setFailModal({ ...failModal, success: false, message: "", fail: false });
    };

    const handleDeleteDataSet = async (dataset_id) => {
        try {
            setLoader(true)
            const body = {
                "dataset_id": dataset_id
            }
            const response = await fetchApi("Post", url.logs.deleteDataSet, false, body)

            if (response.success) {
                console.log("response")
                setOpenModal({
                    ...openModal,
                    success: true,
                    message: "Dataset Deleted successfully.",
                });

                handleListTable();
            } else {
                setLoader(false)
                setFailModal({
                    ...failModal,
                    fail: true,
                    message: "Failed to Delete Dataset.",
                });
            }
        }
        catch (error) {
            setLoader(false)
            console.log(error);
        }
    }

    const handleUploadFiles = async (e) => {
        e.preventDefault();
        try {
            setLoader(true)
            const formData = new FormData();
            formData.append('name', datasetName);
            if (datasetFile) formData.append('dataset_excel', datasetFile);
            if (metadataFile) formData.append('metadata_excel', metadataFile);

            const res = await fetch(url.upload.uploadDataset, {
                method: 'POST',
                body: formData
            });

            const data = await res.json();
            setLoader(false)

            setDatasetName('');
            setDatasetFile(null);
            setMetadataFile(null);
            setShowUploadModal(false);

            handleListTable();
        } catch (error) {
            setLoader(false)
            console.error('❌ Upload Error:', error);
            alert('Failed to upload dataset');
        }
    };

    useEffect(() => {
        handleListTable()
    }, [])

    useEffect(() => {
        const handleClick = (e) => handleOutsideClick(e, menuRef, setprofileToggle);
        document.addEventListener("mousedown", handleClick);
        return () => {
            document.removeEventListener("mousedown", handleClick);
        };
    }, [menuRef, setprofileToggle]);

    return (
        <>
            <div className={Styles['main-container']}>
                <div className={Styles["navbar"]}>
                    <div className={Styles['Logo-div']}>
                        <img className={Styles['logoImg']} src={RntLogo} alt="Logo" />
                    </div>

                    <div className={Styles["profile-div"]}>
                        <FaUserCircle size={24} onClick={() => handleProfile(setprofileToggle, profileToggle)} className={Styles['profile-div-icon']} />
                        <div className={profileToggle ? Styles['profile-subDiv'] : Styles['none']} ref={menuRef}>
                            <div className={Styles['profile-subDiv-info']}>
                                <div>
                                    <FaUserCircle size={20} className={Styles['profile_icons']} />
                                </div>
                                <div>
                                    <p className={Styles['profile-p-name1']}>
                                        {userName}
                                    </p>
                                </div>
                            </div>
                            <hr />
                            <div className={Styles['profile-subDiv-logout']}>
                                <div>
                                    <img src={logout} alt="" className={Styles['profile-subDiv-logoutIcon']} />
                                </div>
                                <div>
                                    <p className={Styles['profile-p-name2']} onClick={() => openModal(setIsOpen, setMessage)}>
                                        Log Out
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={Styles["message-div"]}>
                    <span className={Styles['hello-user']}>
                        {`Hello, ${userName}!`}
                    </span>
                    <span className={Styles['hello-msg']}>
                        Please select the data set you would like to go with
                    </span>
                </div>

                <div className={Styles["tabs-div"]}>
                    <div className={Styles["module-tabs"]}>
                        {currentDatasets.length > 0 ? (
                            currentDatasets.map((dataset) => (
                                <div
                                    key={dataset.id}
                                    className={`${Styles['tab']} ${Styles['fade-transition']}`}
                                    onClick={() => switchModule(dataset.id, dataset.name)}
                                >
                                    <FaTrash
                                        className={Styles['delete-icon']}
                                        title="Delete dataset"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteDataSet(dataset.id);
                                        }}
                                    />
                                    <div className={Styles['logo-wrapper']}>
                                        <img className={Styles['tab-logo']} src={component3} alt="" />
                                    </div>

                                    <span className={Styles['tab-text']}>
                                        {dataset.name}
                                    </span>

                                    <div className={Styles['tab-info']}>
                                        <span className={Styles['tab-date']}>{dataset.uploaded}</span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className={Styles['no-datasets']}>
                                No datasets available
                            </div>
                        )}
                    </div>

                    {datasets.length > itemsPerPage && (
                        <div className={Styles["pagination-controls"]}>
                            {currentPage > 1 && (
                                <button className={Styles["arrow-left"]} onClick={prevPage}>
                                    &#8592;
                                </button>
                            )}
                            {currentPage < totalPages && (
                                <button className={Styles["arrow-right"]} onClick={nextPage}>
                                    &#8594;
                                </button>
                            )}
                        </div>
                    )}

                    <div className={Styles["colliding-div"]}>
                        <span className={Styles['span-text']}>
                            <button className={Styles['span-text-button']} onClick={() => setShowUploadModal(true)}>
                                Upload Dataset
                            </button>
                        </span>
                    </div>
                </div>

                {showUploadModal && (
                    <div className={Styles.modal} onClick={() => setShowUploadModal(false)}>
                        <div
                            className={Styles.modalContent}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className={Styles.modalHeader}>
                                <h2 className={Styles.modalTitle}>Upload Your Dataset with Metadata</h2>
                                <button className={Styles.closeButton} onClick={() => setShowUploadModal(false)}>
                                    ×
                                </button>
                            </div>
                            <div className={Styles.modalBody}>
                                <form onSubmit={handleUploadFiles}>
                                    <div className={Styles.uploadFormGroup}>
                                        <label className={Styles.uploadLabel}>Dataset Name</label>
                                        <input
                                            type="text"
                                            value={datasetName}
                                            onChange={(e) => setDatasetName(e.target.value)}
                                            className={Styles.uploadInput}
                                            placeholder="Enter dataset name"
                                            required
                                        />
                                    </div>
                                    <div className={Styles.uploadFormGroup}>
                                        <label className={Styles.uploadLabel}>Dataset File (Excel)</label>
                                        <input
                                            type="file"
                                            accept=".xlsx,.xls"
                                            onChange={(e) => setDatasetFile(e.target.files[0])}
                                            required
                                        />
                                        <div>{datasetFile ? datasetFile.name : 'No file chosen'}</div>
                                    </div>
                                    <div className={Styles.uploadFormGroup}>
                                        <label className={Styles.uploadLabel}>Metadata File (Optional)</label>
                                        <input
                                            type="file"
                                            accept=".xlsx,.xls"
                                            onChange={(e) => setMetadataFile(e.target.files[0])}
                                        />
                                        <div>{metadataFile ? metadataFile.name : 'No file chosen'}</div>
                                    </div>
                                    <button type="submit" className={Styles.submitButton}>
                                        Upload and Process Dataset
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                <LogoutModal
                    isOpen={modalIsOpen}
                    message={message}
                    handleOnCancel={() => handleClose(setIsOpen)}
                    handleOnOk={() => handleLogout({
                        fetchApi,
                        url,
                        actBody,
                        setAnalyzedata,
                        setAnswers,
                        navigate,
                    })}
                />
            </div>
            <Loader loading={loader} />
            <Success
                isOpen={openModal.success} // Pass the state to control visibility of the success modal
                setIsOpen={setOpenModal} // Pass the function to control modal state
                handleOnOk={() => handleCloseAfterSuccess(setOpenModal)} // Close the modal on success
                message={openModal.message} // Pass the message to display in the success modal
                handleOnCancel={() => handleCloseAfterSuccess(setOpenModal)} // Close the modal on cancel
            />
            <Fail
                isOpen={failModal.fail}
                setIsOpen={setFailModal}
                handleOnOk={handleCloseAfterSuccess}
                message={failModal.message}
                handleOnCancel={handleCloseAfterSuccess}
            />
            <Footer />
        </>
    )
}

export default LandingPage