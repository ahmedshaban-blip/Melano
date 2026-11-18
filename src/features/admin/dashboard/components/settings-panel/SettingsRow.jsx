export function SettingsRow({ title, hint, children }) {
  return (
    <div className="admin-setting-row">
      <div className="admin-setting-row__copy">
        <h4>{title}</h4>
        {hint ? <p>{hint}</p> : null}
      </div>
      <div className="admin-setting-row__control">{children}</div>
    </div>
  )
}

export function SaveButton({ onClick, disabled, children }) {
  return (
    <button type="button" className="admin-setting-save" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}
