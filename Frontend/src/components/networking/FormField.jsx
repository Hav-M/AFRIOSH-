export function FormField({
  label,
  name,
  placeholder,
  required = false,
  type = 'text',
  multiline = false,
  rows = 3,
  phone = false,
  variant = 'dark',
  value,
  onChange,
}) {
  const labelClass = variant === 'light' ? 'text-[#060e67]' : 'text-[#e2eaf4]'
  const inputClass =
    variant === 'light'
      ? 'w-full rounded-[7px] border border-[rgba(6,14,103,0.2)] bg-white/90 px-4 text-sm text-[#060e67] placeholder:text-[#060e67]/50 outline-none focus:border-[#fa7304]/60'
      : 'w-full rounded-[7px] border border-[rgba(72,81,185,0.46)] bg-[rgba(12,23,142,0.47)] px-4 text-sm text-[#e2eaf4] placeholder:text-[#e2eaf4]/70 outline-none focus:border-[#fa7304]/60'
  const phoneShellClass =
    variant === 'light'
      ? 'flex overflow-hidden rounded-[7px] border border-[rgba(6,14,103,0.2)] bg-white/90'
      : 'flex overflow-hidden rounded-[7px] border border-[rgba(72,81,185,0.46)] bg-[rgba(12,23,142,0.47)]'
  const phonePrefixClass = variant === 'light' ? 'text-[#060e67]' : 'text-[#e2eaf4]'
  const phoneInputClass =
    variant === 'light'
      ? 'min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-[#060e67] placeholder:text-[#060e67]/50 outline-none'
      : 'min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-[#e2eaf4] placeholder:text-[#e2eaf4]/70 outline-none'

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className={`text-lg ${labelClass}`}>
        {label}
        {required && <span className="text-[#fa1823]"> *</span>}
      </label>
      {phone ? (
        <div className={phoneShellClass}>
          <span
            className={`flex items-center border-r px-3 text-sm ${
              variant === 'light'
                ? 'border-[rgba(6,14,103,0.2)]'
                : 'border-[rgba(72,81,185,0.46)]'
            } ${phonePrefixClass}`}
          >
            +251
          </span>
          <input
            id={name}
            name={name}
            type="tel"
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            className={phoneInputClass}
          />
        </div>
      ) : multiline ? (
        <textarea
          id={name}
          name={name}
          rows={rows}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`${inputClass} resize-y py-3`}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`${inputClass} h-[46px]`}
        />
      )}
    </div>
  )
}
