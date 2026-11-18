import { useState } from 'react'

/** Owns the form's error message, loading flag, and save status. */
export function useProductFormStatus(isEditMode) {
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoadingProduct, setIsLoadingProduct] = useState(isEditMode)
  const [saveStatus, setSaveStatus] = useState('idle')

  return { errorMessage, setErrorMessage, isLoadingProduct, setIsLoadingProduct, saveStatus, setSaveStatus }
}
