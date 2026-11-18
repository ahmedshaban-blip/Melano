export const generateAddressId = () => `address-${Date.now()}`

export const emptyAddressForm = { name: '', phone: '', address: '' }

export const emptyAddressModalForm = {
  title: '',
  recipient: '',
  street: '',
  city: 'القاهرة',
  phone: '',
  isDefault: false,
}

export function parseStoredAddresses(rawAddress, data) {
  let parsedAddresses = []
  if (rawAddress.trim().startsWith('[')) {
    try {
      parsedAddresses = JSON.parse(rawAddress)
    } catch (e) {
      console.error(e)
    }
  } else if (rawAddress && rawAddress !== '-') {
    parsedAddresses = [
      {
        id: 'default',
        title: 'عنوان الشحن الافتراضي',
        recipient: data.full_name || '',
        street: rawAddress,
        city: 'مصر',
        phone: data.phone || '',
        isDefault: true,
      },
    ]
  }

  return parsedAddresses
}
