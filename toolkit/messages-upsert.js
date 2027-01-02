export async function handleMessagesUpsert({
    messages,
    Exp,
    store,
    Data,
    cfg,
    getContentType,
    log = console.log,
    onError = console.error,
}) {
    if (!Array.isArray(messages) || messages.length === 0) return;

    for (const message of messages) {
        try {
            const remoteJid = message?.key?.remoteJid;
            if (!remoteJid) continue;

            const cht = {
                ...message,
                id: remoteJid,
            };
            const isMessage = cht?.message;
            const isStubType = cht?.messageStubType;
            if (!(isMessage || isStubType)) continue;

            if (remoteJid === 'status@broadcast' && cfg?.autoreadsw == true) {
                await Exp.readMessages([cht.key]);
                const typ = getContentType(cht.message);
                const participant = cht.key.participant?.split('@')[0] ?? 'unknown';
                log((/protocolMessage/i.test(typ)) ? `${participant} Deleted story❗` : 'View user stories : ' + participant);
                continue;
            }
            if (remoteJid !== 'status@broadcast') {
                const exs = { cht, Exp, is: {}, store };
                await Data.utils(exs);

                if (isStubType) {
                    await Data.stubTypeMsg(exs);
                } else {
                    await Data.helper(exs);
                }
            }
        } catch (error) {
            onError(error);
        }
    }
}
