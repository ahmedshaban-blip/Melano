// Builds a settings save action that runs `steps` in order and stops at the first error.
export function createSettingSaver({ steps, successMessage, errorPrefix, setSaving, setError }) {
  return async function saveSetting() {
    setSaving(true)
    setError('')

    try {
      for (const step of steps) {
        const { error } = await step()

        if (error) throw error
      }

      alert(successMessage)
    } catch (err) {
      console.error(err)
      setError(errorPrefix + err.message)
    } finally {
      setSaving(false)
    }
  }
}