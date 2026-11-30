const DEFAULT_LANGUAGE = 'ru'

// Reads a dictionary file: one "key|value" pair per line
const loadDictionary = (lang) =>
    fetch(`localization/${lang}.txt`)
        .then(x => x.text())
        .then((response) => {
            const dictionary = {}
            response.split('\n').forEach(row => {
                const separator = row.indexOf('|')
                if (separator === -1) return
                const key = row.slice(0, separator).trim()
                if (key) dictionary[key] = row.slice(separator + 1).trim()
            })
            return dictionary
        })
        .catch(() => ({}))

const getCurrentLanguage = () => {
    try {
        return window.localStorage.getItem('lang') || DEFAULT_LANGUAGE
    } catch (e) {
        return DEFAULT_LANGUAGE
    }
}

const setLanguage = () => {
    const currentLanguage = getCurrentLanguage()
    document.documentElement.lang = currentLanguage === 'am' ? 'hy' : currentLanguage

    const requests = [loadDictionary(currentLanguage)]
    // If a text is missing in the selected language, show the Russian one instead of "undefined"
    if (currentLanguage !== DEFAULT_LANGUAGE) requests.push(loadDictionary(DEFAULT_LANGUAGE))

    Promise.all(requests).then(([localization, fallback = {}]) => {
        const locals = document.querySelectorAll('[data-local]')
        for (let i = 0; i < locals.length; i++) {
            const elem = locals[i]
            const localKey = elem.getAttribute('data-local')
            const value = localization[localKey] || fallback[localKey]
            if (value) elem.innerText = value
        }
    })
}
setLanguage()
