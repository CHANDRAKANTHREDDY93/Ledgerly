import client from "./client";

export const getAccounts = () => 
        client.get('/api/accounts').then(res => res.data);