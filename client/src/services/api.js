import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL })

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if(token){
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

api.interceptors.response.use(
    (res) => res,
    (err) => {
        if(err.response?.status === 401 && localStorage.getItem('token')){
            window.dispatchEvent(new Event('auth:logout'))
        }
        return Promise.reject(err)
    }
)

export const parseError = (err) => {
  const data = err.response?.data;
  const fields = {};
  for (const e of data?.errors || []) {
    fields[e.field] = e.message;
  }
  return {
    message: data?.message || (err.request ? 'Cannot reach the server' : 'Something went wrong'),
    fields,
  };
};

export default api