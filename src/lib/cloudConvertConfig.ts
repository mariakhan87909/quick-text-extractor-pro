// CloudConvert API key (client-side, free tier).
//
// Same pattern as ocrSpaceConfig: the key is baked into the public JS
// bundle. The free account carries only a small credit balance, and
// pdfToWordCloud treats ANY failure (including credits exhausted) as
// "fall back to the local converter", so an empty or exhausted key never
// breaks PDF -> Word — it just stops using the cloud path.
// To rotate: replace the value here (or set VITE_CLOUDCONVERT_API_KEY in
// the host's env, which wins). An empty key disables the cloud path.
export const CLOUDCONVERT_API_KEY: string =
  (import.meta as any).env?.VITE_CLOUDCONVERT_API_KEY || 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiIxIiwianRpIjoiYzNiNDhiZWYxZDExMTMzYWFkYTNiNDUwNjRmZmEyNzU2ZTE4MjFkNTQzY2Y4MzM0YzY3ZTU0MjliYzE4NDBmMjAzNWE5MDJmMmQ3ZTk3ZTAiLCJpYXQiOjE3OTEwOTE2MTQuMDY4MjksIm5iZiI6MTc5MTA5MTYxNC4wNjgyOTEsImV4cCI6NDk0Njc2NTIxNC4wNTcyNCwic3ViIjoiNzcxOTc4MDciLCJzY29wZXMiOlsidXNlci5yZWFkIiwidGFzay5yZWFkIiwidGFzay53cml0ZSJdfQ.UHcdvVQzPUbzP-HFQTEmB-58128Nbou-GCrUR-CvoAW2SITnm4nL84ihYYRWdOIJGdcXFzS7xY-DvOSwpue9GPAesNzMVIGAjvrOyt8V4_ngo1r4qGZu1WHhwXWxM-2n87R1mHm63TvGloz4jOL5JgffECos4NFib_Cd9KQlmOeZqRwQi22yY21epJkYnpdxc2a5zGHlU7nW_AiCyAFTaHNflzqbRAOuw3vsTd2aEWyWCTPBXGRhHX0Ocj372BNlnJHctZvySvUpKzysCytzcl3lmmnVHmg1GgB4EW85O4-XDTGnIWnkPICD46ANi5urdpNKQzyywbmU5ZFB-P9Hk2Va-Oyw3Z_danRl_K_Hfht_8FQFuGZmWN_Vstvui6PHZAz1xzllNI3_mb_2wAHuvT9C7GNIyNppp1SQTzHEGZ4gjS3cPPNBboWXUr02PAR8_wpZOnTKySvpWnLu9WTCuN02y28hdCARiT4rzWh_Y1nXJX_jltRzYoLph5YJNbkdok-wzL633ZgqfrIapVCddh-JtnhmuyqQddkwqGTp0fKgG6z2zrnaX5mJ1pVUhUNz3T_JjuCUTmeXjlCeOI7GXKypkJ7KUe5alS9Y8v5WcTKhl4H-xilJ2eW4yilg9GvUF2tiKTstHl37tT830A0GXtwWErjkAOPhiFB5K3QcYH4';
