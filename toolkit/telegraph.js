const axios = (await import('axios')).default
const Form = (await import('form-data')).default
const fs = (await import('node:fs')).default
const { fromBuffer } = ((await import('file-type'))).default

export const TelegraPh = async (file) => {
  return new Promise(async (resolve, reject) => {
    try {
      const form = new Form();
      
      if (Buffer.isBuffer(file)) {
        let { ext } = await fromBuffer(file)
        form.append('file', file, 'tmp.' + ext)
      } else if (typeof file === 'string' && fs.existsSync(file)) {
        form.append('file', fs.createReadStream(file));
      } else {
        return reject(new Error('File not found or invalid input'));
      }

      const { data } = await axios({
        url: 'https://telegra.ph/upload',
        method: 'POST',
        headers: {
          ...form.getHeaders()
        },
        data: form
      });

      return resolve('https://telegra.ph' + data[0].src);
    } catch (err) {
      return reject(new Error(String(err)));
    }
  });
};
