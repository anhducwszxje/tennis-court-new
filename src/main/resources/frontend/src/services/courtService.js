import axios from 'axios';

const API_URL = 'http://localhost:8080/api/courts';

export const getAllCourts = async (search, surfaceTypes, minPrice, maxPrice) => {
    try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (surfaceTypes && surfaceTypes.length > 0) {
            surfaceTypes.forEach(type => params.append('surfaceType', type));
        }
        if (minPrice) params.append('minPrice', minPrice);
        if (maxPrice) params.append('maxPrice', maxPrice);

        const response = await axios.get(`${API_URL}`, { params });
        // Backend returns ApiResponse { code, message, result }
        // We need to return the 'result' field which contains the data
        return response.data.result || [];
    } catch (error) {
        console.error("Error fetching courts:", error);
        throw error;
    }
};

const getCourtById = async (id) => {
    try {
        const response = await axios.get(`${API_URL}/${id}`);
        return response.data.result;
    } catch (error) {
        console.error(`Error fetching court ${id}`, error);
        throw error;
    }
};

const createCourt = async (courtData, imageFile) => {
    try {
        const formData = new FormData();
        Object.keys(courtData).forEach(key => {
            formData.append(key, courtData[key]);
        });
        if (imageFile) {
            formData.append('image', imageFile);
        }

        const response = await axios.post(API_URL, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data.result;
    } catch (error) {
        console.error("Error creating court", error);
        throw error;
    }
};

const updateCourt = async (id, courtData, imageFile) => {
    try {
        const formData = new FormData();
        Object.keys(courtData).forEach(key => {
            formData.append(key, courtData[key]);
        });
        if (imageFile) {
            formData.append('image', imageFile);
        }

        const response = await axios.put(`${API_URL}/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data.result;
    } catch (error) {
        console.error(`Error updating court ${id}`, error);
        throw error;
    }
};

const deleteCourt = async (id) => {
    try {
        await axios.delete(`${API_URL}/${id}`);
    } catch (error) {
        console.error(`Error deleting court ${id}`, error);
        throw error;
    }
};

export default {
    getAllCourts,
    getCourtById,
    createCourt,
    updateCourt,
    deleteCourt
};
