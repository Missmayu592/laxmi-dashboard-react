import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./BreadcrumbHeader.module.css";
import { IoReturnUpBackOutline } from "react-icons/io5";


export const handleBack = (navigate, backPath) => {
    if (backPath) {
        navigate(backPath);
    } else {
        navigate(-1);
    }
};

const BreadcrumbHeader = ({
    breadcrumbs = [],
    title = "",
    activeModule = "",
    backPath = "",
}) => {
    const navigate = useNavigate();

    return (
        <div className={styles.headerContainer}>
            <div className={styles.leftSection}>
                {backPath && (
                    <span data-testid='backPath' className={styles.backButton} onClick={() => handleBack(navigate, backPath)}>
                        <IoReturnUpBackOutline size={22} />
                    </span>
                )}

                {breadcrumbs.length > 0 && (
                    <p className={styles.breadcrumbs}>
                        {breadcrumbs.join(" > ")}
                    </p>
                )}

                {title && <h2 className={styles.title}>{title}</h2>}
            </div>

            {activeModule && (
                <div className={styles.rightSection}>
                    <button className={styles.activeModule}>{activeModule}</button>
                </div>
            )}
        </div>
    );
};

export default BreadcrumbHeader;
