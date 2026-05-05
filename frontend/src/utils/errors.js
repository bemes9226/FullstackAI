export function getErrorMessage(err) {
  if (!err) return 'Something went wrong'
  if (typeof err === 'string') return err
  return err?.response?.data?.message || err?.message || 'Something went wrong'
}

