import { fetchBaseQuery } from "@reduxjs/toolkit/query";
import { API_URL } from "../config/api";
import { RootState } from "./index";
import { FeedbackRequest, ProcessResponse, RefreshResponse, TextRequest } from "../types";
import { createApi } from "@reduxjs/toolkit/query/react";

  const rawBaseQuery = fetchBaseQuery({
    baseUrl: API_URL,
    //credentials: "include",
    // prepareHeaders: (headers, { getState }) => {
    //   const token = (getState() as RootState).auth.token;

    //   if (token) {
    //     headers.set("Authorization", `Bearer ${token}`);
    //   }

    //   headers.set("Content-Type", "application/json");
    //   return headers;
    // },
  });
  const baseQueryWithReauth: typeof rawBaseQuery = async (args, api, extraOptions) => {
    let result = await rawBaseQuery(args, api, extraOptions);

    // Nếu access token hết hạn
    if (result.error?.status === 401) {
      console.log("Access token expired. Refreshing...");

      const refreshResult = await rawBaseQuery(
        { url: "/auth/refresh", method: "POST" },
        api,
        extraOptions
      ) as { data?: RefreshResponse; error?: any };

      if (refreshResult.data) {
        //const newToken = refreshResult.data.token;

        // Lưu token mới vào Redux
        //api.dispatch(setToken(newToken));

        // Retry lại request ban đầu
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        //console.log("Refresh token expired. Logging out...");
        //api.dispatch(logout());
      }
    }

    console.log(API_URL)

    return result;
  };

    export const apiSlice = createApi({
        reducerPath: 'api',
        baseQuery: baseQueryWithReauth,
        tagTypes: ['History'],
        endpoints: (builder) => ({
            
            testConnectApi: builder.query<string, void>({
                query: () => "/"
            }),

            // 2. TEXT TO TEXT (Dịch văn bản)
            translateText: builder.mutation<ProcessResponse, TextRequest>({
                query: (payload) => ({
                    url: '/generate/'+payload.model, // Endpoint Backend
                    method: 'POST',
                    body: payload, // Tự động serialize sang JSON
                }),
            }),

            // 3. SPEECH TO TEXT (Upload Audio)
            transcribeAudio: builder.mutation<ProcessResponse, {formData: FormData, sttModel:string}>({
                query: (data) => ({
                    url: '/transcribe/' + data.sttModel, // Endpoint Backend
                    method: 'POST',
                    body: data.formData, 
                }),
            }),

            // 4. Gửi Feedback (Chức năng học liên tục)
            sendFeedback: builder.mutation<void, FeedbackRequest>({
                query: (payload) => ({
                    url: '/feedback/correction',
                    method: 'POST',
                    body: payload
                })
            }),

            textToSpeech: builder.mutation<string, string>({
            query: (text) => ({
                url: '/speak', 
                method: 'POST',
                params: { text: text }, 
                responseHandler: (response) => response.blob(), 
            }),
            // Chuyển Blob thành URL string ngay khi nhận được để Component dễ dùng
            transformResponse: (response: Blob) => {
                return URL.createObjectURL(response);
            },
        }),
        })
    });
