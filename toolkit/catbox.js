const axios = (await import('axios')).default
const Form = (await import('form-data')).default
const { fromBuffer } = ((await import('file-type'))).default

export const catbox = async(buffer) => {
  try {
    const { ext } = await fromBuffer(buffer)
    const fd = new Form()
    fd.append('fileToUpload', buffer, new Date() * 1 + '.' + ext)
    fd.append('reqtype', 'fileupload')

    const { data } = await axios.post('https://catbox.moe/user/api.php', fd, {
      headers: fd.getHeaders(),
    });
    return data?.trim() || 'failed'
  } catch (e) {
    throw new Error(`Upload error: ${e.message}`)
  }
}
