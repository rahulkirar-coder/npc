import { endpoints } from "./endpoints";
import { axiosInstance } from "./axios";

export const apiMethod = {
    query: (body: string) => {
        return axiosInstance.post(endpoints.query, body);
    },
    uploadURL: (uuid: string) => {
        return axiosInstance.get(`${endpoints.uploadURL}?fileName=${uuid}`);
    },
    queryHistorySnapshot: (body: any) => {
        return axiosInstance.post(endpoints.queryHistorySnapshot, body);
    },
    queryHistory: (body: any) => {
        return axiosInstance.post(endpoints.queryHistory, body);
    }
}