import { supabase } from '../../../../lib/supabaseClient.js'

export async function updateStock(productId, newQuantity) {
  const { error } = await supabase
    .from('products')
    .update({ quantity: newQuantity, updated_at: new Date().toISOString() })
    .eq('id', productId)
  if (error) throw error
}

export async function restockProduct(productId, currentQuantity, amountToAdd) {
  const newQty = Number(currentQuantity || 0) + Number(amountToAdd || 0)
  await updateStock(productId, newQty)
  return newQty
}
