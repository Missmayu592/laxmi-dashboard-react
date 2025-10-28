const enviornments = {
    dev: "https://bot.rntsecops.com:8443/uat",
    uat: "http://demoapi.rntsecops.com:8000",
    // http://18.191.106.28/laxmi-dashboard-react/
 
    test: "http://localhost:8080/api/test",
    prod: "https://bot.rntsecops.com:8443/abfl_prod",
    //  uat: "http://127.0.0.1:8000",
     

}

const getBaseUrl = (environment) => {
    return enviornments[environment]
};

export {
    getBaseUrl
};

