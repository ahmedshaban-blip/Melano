// Builds a settings save action that runs `steps` in order and stops at the first error.
export function createSettingSaver({ steps, successMessage, errorPrefix, setSaving, setError, validate, onSuccess }) {
  return async function saveSetting() {
    const validationError = validate?.()
    if (validationError) {
      setError(validationError)
      return
    }

    setSaving(true)
    setError('')

    try {
      for (const step of steps) {
        const { error } = await step()

        if (error) throw error
      }

      onSuccess?.()
      alert(successMessage)
    } catch (err) {
      console.error(err)
      setError(errorPrefix + err.message)
    } finally {
      setSaving(false)
    }
  }
}
