/**
 * Generate citizen ID in format: CITYCODE + WardNumber + "W" + HouseNumber
 * Example: CBE02W121
 */
const generateCitizenID = (cityCode, wardNumber, houseNumber) => {
    const ward = String(wardNumber).replace(/\D/g, '').padStart(2, '0');
    const house = String(houseNumber).replace(/\D/g, '');
    return `${cityCode.toUpperCase()}${ward}W${house}`;
};

/**
 * Generate worker ID in format: WRK-XXXXX
 */
const generateWorkerID = () => {
    const num = Math.floor(10000 + Math.random() * 90000);
    return `WRK-${num}`;
};

module.exports = { generateCitizenID, generateWorkerID };
