// utils/extractFileMeta.js
export const extractFileMeta = (file) => ({
    ...file,
    lastModified: file.lastModified,
});
