'use client'

import { useState, useEffect, useRef } from 'react'
import styles from './page.module.css'

interface WeightRecord {
  id: number
  checkNumber: number
  plateNumber: string
  yukBilan: number
  yuksiz: number
  sofVazin: number
  date: string
  summa: number
}

export default function Home() {
  const [records, setRecords] = useState<WeightRecord[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [darkMode, setDarkMode] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [checkCounter, setCheckCounter] = useState(1)
  const [alarm, setAlarm] = useState(false)

  const [formData, setFormData] = useState({
    plateNumber: '',
    yukBilan: '',
    yuksiz: '',
    date: new Date().toISOString().split('T')[0],
    summa: '30000'
  })

  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const savedRecords = localStorage.getItem('weightRecords')
    const savedCounter = localStorage.getItem('checkCounter')
    if (savedRecords) {
      setRecords(JSON.parse(savedRecords))
    }
    if (savedCounter) {
      setCheckCounter(parseInt(savedCounter))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('weightRecords', JSON.stringify(records))
  }, [records])

  useEffect(() => {
    localStorage.setItem('checkCounter', checkCounter.toString())
  }, [checkCounter])

  const calculateSofVazin = (yukBilan: number, yuksiz: number) => {
    return yukBilan - yuksiz
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => {
      const newData = { ...prev, [name]: value }

      if (name === 'yukBilan' || name === 'yuksiz') {
        const yukBilan = parseFloat(name === 'yukBilan' ? value : prev.yukBilan) || 0
        const yuksiz = parseFloat(name === 'yuksiz' ? value : prev.yuksiz) || 0

        const sofVazin = calculateSofVazin(yukBilan, yuksiz)

        if (sofVazin < 0) {
          triggerAlarm()
        }
      }

      return newData
    })
  }

  const triggerAlarm = () => {
    setAlarm(true)
    if (audioRef.current) {
      audioRef.current.play()
    }
    setTimeout(() => setAlarm(false), 3000)
  }

  const handleAdd = () => {
    if (!formData.plateNumber || !formData.yukBilan || !formData.yuksiz) {
      alert('Please fill all required fields')
      return
    }

    const yukBilan = parseFloat(formData.yukBilan)
    const yuksiz = parseFloat(formData.yuksiz)
    const sofVazin = calculateSofVazin(yukBilan, yuksiz)

    if (sofVazin < 0) {
      triggerAlarm()
      alert('Warning: Sof Vazin is negative!')
      return
    }

    const newRecord: WeightRecord = {
      id: Date.now(),
      checkNumber: checkCounter,
      plateNumber: formData.plateNumber,
      yukBilan,
      yuksiz,
      sofVazin,
      date: formData.date,
      summa: parseFloat(formData.summa)
    }

    setRecords([...records, newRecord])
    setCheckCounter(checkCounter + 1)
    setFormData({
      plateNumber: '',
      yukBilan: '',
      yuksiz: '',
      date: new Date().toISOString().split('T')[0],
      summa: '30000'
    })
  }

  const handleEdit = (record: WeightRecord) => {
    setEditingId(record.id)
    setFormData({
      plateNumber: record.plateNumber,
      yukBilan: record.yukBilan.toString(),
      yuksiz: record.yuksiz.toString(),
      date: record.date,
      summa: record.summa.toString()
    })
  }

  const handleUpdate = () => {
    if (editingId === null) return

    const yukBilan = parseFloat(formData.yukBilan)
    const yuksiz = parseFloat(formData.yuksiz)
    const sofVazin = calculateSofVazin(yukBilan, yuksiz)

    if (sofVazin < 0) {
      triggerAlarm()
      alert('Warning: Sof Vazin is negative!')
      return
    }

    setRecords(records.map(record =>
      record.id === editingId
        ? {
            ...record,
            plateNumber: formData.plateNumber,
            yukBilan,
            yuksiz,
            sofVazin,
            date: formData.date,
            summa: parseFloat(formData.summa)
          }
        : record
    ))

    setEditingId(null)
    setFormData({
      plateNumber: '',
      yukBilan: '',
      yuksiz: '',
      date: new Date().toISOString().split('T')[0],
      summa: '30000'
    })
  }

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this record?')) {
      setRecords(records.filter(record => record.id !== id))
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleReload = () => {
    if (confirm('Are you sure you want to reload? Unsaved changes will be lost.')) {
      window.location.reload()
    }
  }

  const filteredRecords = records.filter(record =>
    record.plateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.checkNumber.toString().includes(searchQuery) ||
    record.date.includes(searchQuery)
  )

  const highlightText = (text: string) => {
    if (!searchQuery) return text
    const parts = text.toString().split(new RegExp(`(${searchQuery})`, 'gi'))
    return parts.map((part, i) =>
      part.toLowerCase() === searchQuery.toLowerCase()
        ? <span key={i} className={styles.highlight}>{part}</span>
        : part
    )
  }

  return (
    <div className={`${styles.container} ${darkMode ? styles.dark : ''}`}>
      <audio ref={audioRef} src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUKXh8LdjHgU2j9XyzHksBSR3yPDdkEELFFyx6OunVRUMRp/g8r5sIQYnfcnw2Yk2Bxtpve/lnE4MDk+l4fC4Yx4FNo/V8sx5LAUkd8jw3ZBBCxRcsejrp1UVDEaf4O+/bSIGJn3J79qJNgcaabzv5ZxODA5PpeDwuGMeBTaP1fLMeSwFJHfI8N2QQQsUXLHo66hWFgxGnuDvv20jByZ9ye/aiTYHGmm78OScTwwOT6Xg77hjHgU2j9T0zHosBSh1x/DdkEELFFyx6OuoVhYLRp3g779tIwcnfcnv2og2BxppvPDknE8NDk6k3++4Yx4GNo/U9Mx6LAUodcfw3ZBBDBVdsOnrqFYWC0ad4O+/bSMHJ33J79qINgcaabzw5JxPDQ5OpN/vuGMeBjaP1PTMeiwFKHXH8N2RQQwVXa/o66hWFgtGneDvv2wiByd9ye/aizYHGmi88OScTw0OTqPf77hjHgY2j9T0zHksBSh1yO/dkEINFVyv6OqoVhYLRp7h7rxsIgYnfsnv2oo2Bhpou+/lnE4MDk6j3++3Yx8FNo/U9Mx6KwUodcjv3ZBBDBVdsOnrqFYWDEad4e+8ayIGKH7J8NqLNgcZabvv5ZxODA5OpN/wuGMeBjaO1PTMeiwGKHbI8N2RQQsUXLDo66hVFgxGnuHvvGsiByh+yfDaizYHGWi78OWcTgwOTqPf8LhjHgY2jtT0zHosBih2yO/dkEELFFyw6OuoVRYMRp7h77xrIgYnfsnw2os2BxpovPDlnE4MDk6j3++4Yx4GNo7U9Mx6LAYodsjv3ZBBCxRcsOjrqFUWDEae4e+8ayIGJ37J8NqLNgcaaLzw5ZxODA5Oo9/vuGMeBjaO1PTMeiwGKHbI792QQQsUXLDo66hVFgxGnuHvvGsiByh+yfDaizYHGmi88OWcTgwOTqPf77hjHgY2jtT0zHosBih2yO/dkEILFFyw6OuoVRYLRp7h77xrIgcofsnw2oo2Bhpou+/lnE4NDk6j3++4Yx4GNo7U9Mx6LAYodsjv3ZBCCxRbsOjrqFUWC0ae4e+8ayIHKH7J8NqKNgYaaLvv5ZxODQ5Oo9/vuGMeBjaO1PTMeSwGKHbI792QQgsUW7Do66hVFgtGn+Hvv2sjByh+yfDaijYHGmi78OWcTg0OTqPf77hjHgU2jtT0zHosBih2yO/dkEEMFFuw6OuoVhYLRp/h779rIwcofsnw2oo2Bxpou/DlnE4NDk6j3++4Yx4FNo7U9Mx6LAYodcjv3ZBBDBVcr+jrqFYWC0af4e+/ayMHJ37J8NqKNgcaaLvw5JxODQ5Oot/vuGMfBTaP1PTMeiwFKHXI792QQQwVXK/o66hWFgtGn+Hvv2sjByd+yfDaijYGGmm88OScTw0OTqLf77hjHwU2j9T0zHosBSh1yO/dkEEMFVyv6OuoVhYLRp/h779rIwcnfsnw2oo2BxppvPDknE8NDk6i3++4Yx8FNo/U9Mx6LAUodcjv3ZBCDBRY" />

      {alarm && (
        <div className={styles.alarmBanner}>
          ⚠️ WARNING: Invalid Weight Calculation! ⚠️
        </div>
      )}

      <div className={styles.topArea}>
        <div className={styles.logo}>
          <div className={styles.camelIcon}>🐪🐫🐪</div>
          <h1>Camel Weight Manager</h1>
        </div>
        <div className={styles.searchContainer}>
          <input
            type="text"
            placeholder="Search by plate, check number, or date..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchBar}
          />
          <button
            className={styles.moonIcon}
            onClick={() => setDarkMode(!darkMode)}
            title="Toggle Dark Mode"
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </div>

      <div className={styles.controls}>
        <button onClick={editingId !== null ? handleUpdate : handleAdd} className={styles.btnAdd}>
          {editingId !== null ? '💾 Update' : '➕ Add'}
        </button>
        {editingId !== null && (
          <button
            onClick={() => {
              setEditingId(null)
              setFormData({
                plateNumber: '',
                yukBilan: '',
                yuksiz: '',
                date: new Date().toISOString().split('T')[0],
                summa: '30000'
              })
            }}
            className={styles.btnCancel}
          >
            ❌ Cancel
          </button>
        )}
        <button onClick={handlePrint} className={styles.btnPrint}>🖨️ Print</button>
        <button onClick={handleReload} className={styles.btnReload}>🔄 Reload</button>
      </div>

      <div className={styles.formSection}>
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label>Check Number</label>
            <input
              type="text"
              value={editingId !== null ? records.find(r => r.id === editingId)?.checkNumber || checkCounter : checkCounter}
              disabled
              className={styles.inputDisabled}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Plate Number *</label>
            <input
              type="text"
              name="plateNumber"
              value={formData.plateNumber}
              onChange={handleInputChange}
              placeholder="Enter plate number"
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Yuk bilan (Kg) *</label>
            <input
              type="number"
              name="yukBilan"
              value={formData.yukBilan}
              onChange={handleInputChange}
              placeholder="0"
              className={styles.input}
              step="0.01"
            />
          </div>

          <div className={styles.formGroup}>
            <label>Yuksiz (Kg) *</label>
            <input
              type="number"
              name="yuksiz"
              value={formData.yuksiz}
              onChange={handleInputChange}
              placeholder="0"
              className={styles.input}
              step="0.01"
            />
          </div>

          <div className={styles.formGroup}>
            <label>Sof Vazin (Kg)</label>
            <input
              type="text"
              value={
                formData.yukBilan && formData.yuksiz
                  ? calculateSofVazin(parseFloat(formData.yukBilan), parseFloat(formData.yuksiz)).toFixed(2)
                  : '0.00'
              }
              disabled
              className={`${styles.inputDisabled} ${
                formData.yukBilan && formData.yuksiz &&
                calculateSofVazin(parseFloat(formData.yukBilan), parseFloat(formData.yuksiz)) < 0
                  ? styles.negativeValue
                  : ''
              }`}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Summa</label>
            <select
              name="summa"
              value={formData.summa}
              onChange={(e) => setFormData({...formData, summa: e.target.value})}
              className={styles.input}
            >
              <option value="30000">30,000</option>
              <option value="40000">40,000</option>
            </select>
          </div>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Check #</th>
              <th>Plate_Number</th>
              <th>Yuk_bilan (Kg)</th>
              <th>Yuksiz (Kg)</th>
              <th>Sof_Vazin (Kg)</th>
              <th>Sana (Date)</th>
              <th>Price</th>
              <th className={styles.noPrint}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={8} className={styles.noData}>
                  No records found
                </td>
              </tr>
            ) : (
              filteredRecords.map((record) => (
                <tr key={record.id} className={editingId === record.id ? styles.editing : ''}>
                  <td>{highlightText(record.checkNumber.toString())}</td>
                  <td>{highlightText(record.plateNumber)}</td>
                  <td>{record.yukBilan.toFixed(2)}</td>
                  <td>{record.yuksiz.toFixed(2)}</td>
                  <td className={record.sofVazin < 0 ? styles.negativeValue : ''}>
                    {record.sofVazin.toFixed(2)}
                  </td>
                  <td>{highlightText(record.date)}</td>
                  <td>{record.summa.toLocaleString()}</td>
                  <td className={styles.noPrint}>
                    <button
                      onClick={() => handleEdit(record)}
                      className={styles.btnEdit}
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(record.id)}
                      className={styles.btnDelete}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.footer}>
        <p>Total Records: {filteredRecords.length}</p>
        <p>Next Check Number: {checkCounter}</p>
      </div>
    </div>
  )
}
