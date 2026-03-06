import jsPDF from 'jspdf'

/**
 * Converts an image File/URL to a base64 data URL
 */
async function toDataURL(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = reject
    img.src = src
  })
}

/**
 * Draws the page header (logo + company info + obra/medição)
 */
function drawHeader(doc, info, pageWidth, marginX, headerY) {
  const headerH = 46
  const logoW = 28

  // Outer border
  doc.setDrawColor(60, 60, 60)
  doc.setLineWidth(0.5)
  doc.rect(marginX, headerY, pageWidth - marginX * 2, headerH)

  // Orange RD logo box
  doc.setFillColor(232, 80, 10)
  doc.rect(marginX, headerY, logoW, headerH, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.setTextColor(255, 255, 255)
  doc.text('RD', marginX + logoW / 2, headerY + 16, { align: 'center' })
  doc.setFontSize(6)
  doc.text('CONSTRUTORA', marginX + logoW / 2, headerY + 22, { align: 'center' })

  // Vertical divider
  doc.setDrawColor(60, 60, 60)
  doc.line(marginX + logoW, headerY, marginX + logoW, headerY + headerH)

  // Company info block
  const infoX = marginX + logoW + 4
  doc.setTextColor(30, 30, 30)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('RD SOLUÇÕES LTDA', pageWidth / 2, headerY + 7, { align: 'center' })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  doc.text('CNPJ: 43.357.757/0001-40', pageWidth / 2, headerY + 12, { align: 'center' })
  doc.text('RUA BELA VISTA, 874, JARDINS, SÃO GONÇALO DO AMARANTE/RN - CEP: 59293-576', pageWidth / 2, headerY + 16.5, { align: 'center' })
  doc.text('email: rd_solucoes@outlook.com / tel.: (84) 99641-8124', pageWidth / 2, headerY + 21, { align: 'center' })

  // Meta table (Obra / Local / Medição / Data)
  const tableY = headerY + 25
  const tableH = 9
  const rowH = tableH / 2
  const colW = pageWidth - marginX * 2 - logoW
  const tx = marginX + logoW

  // Row 1: OBRA | value | LOCAL | value
  doc.setDrawColor(150, 150, 150)
  doc.setLineWidth(0.3)
  doc.rect(tx, tableY, colW, tableH)
  doc.line(tx, tableY + rowH, tx + colW, tableY + rowH)

  // column separators row 1
  const obraLblW = 14, obraValW = colW - 14 - 16 - 22
  doc.line(tx + obraLblW, tableY, tx + obraLblW, tableY + rowH)
  doc.line(tx + obraLblW + obraValW, tableY, tx + obraLblW + obraValW, tableY + rowH)
  doc.line(tx + obraLblW + obraValW + 16, tableY, tx + obraLblW + obraValW + 16, tableY + rowH)

  // column separators row 2
  const medLblW = 18, medValW = 16, exeLblW = 32, exeValW = colW - medLblW - medValW - exeLblW - 12 - 18
  doc.line(tx + medLblW, tableY + rowH, tx + medLblW, tableY + tableH)
  doc.line(tx + medLblW + medValW, tableY + rowH, tx + medLblW + medValW, tableY + tableH)
  doc.line(tx + medLblW + medValW + exeLblW, tableY + rowH, tx + medLblW + medValW + exeLblW, tableY + tableH)
  doc.line(tx + medLblW + medValW + exeLblW + exeValW, tableY + rowH, tx + medLblW + medValW + exeLblW + exeValW, tableY + tableH)
  doc.line(tx + medLblW + medValW + exeLblW + exeValW + 12, tableY + rowH, tx + medLblW + medValW + exeLblW + exeValW + 12, tableY + tableH)

  const cellTextY1 = tableY + rowH * 0.65
  const cellTextY2 = tableY + rowH + rowH * 0.65

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.5)
  doc.setTextColor(30, 30, 30)

  // Row 1 labels
  doc.text('OBRA:', tx + 1, cellTextY1)
  const obraText = doc.splitTextToSize(info.obra, obraValW - 2)
  doc.setFont('helvetica', 'normal')
  doc.text(obraText[0] || '', tx + obraLblW + 1, cellTextY1)
  doc.setFont('helvetica', 'bold')
  doc.text('LOCAL:', tx + obraLblW + obraValW + 1, cellTextY1)
  doc.setFont('helvetica', 'normal')
  doc.text(info.local, tx + obraLblW + obraValW + 16 + 1, cellTextY1)

  // Row 2
  doc.setFont('helvetica', 'bold')
  doc.text('MEDIÇÃO:', tx + 1, cellTextY2)
  doc.setFont('helvetica', 'normal')
  doc.text(info.medicao, tx + medLblW + 1, cellTextY2)
  doc.setFont('helvetica', 'bold')
  doc.text('EMPRESA EXECUTORA', tx + medLblW + medValW + 1, cellTextY2)
  doc.setFont('helvetica', 'normal')
  doc.text('RD SOLUÇÕES LTDA', tx + medLblW + medValW + exeLblW + 1, cellTextY2)
  doc.setFont('helvetica', 'bold')
  doc.text('DATA:', tx + medLblW + medValW + exeLblW + exeValW + 1, cellTextY2)
  doc.setFont('helvetica', 'normal')
  doc.text(info.data, tx + medLblW + medValW + exeLblW + exeValW + 12 + 1, cellTextY2)
}

/**
 * Draws the blue section title bar
 */
function drawSectionTitle(doc, marginX, pageWidth, y) {
  doc.setFillColor(44, 62, 107)
  doc.rect(marginX, y, pageWidth - marginX * 2, 8, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.setTextColor(255, 255, 255)
  doc.text('REGISTRO FOTOGRÁFICO DOS SERVIÇOS EXECUTADOS:', pageWidth / 2, y + 5.5, { align: 'center' })
}

/**
 * Main PDF generation function
 */
export async function generatePDF(info, photos) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const pageWidth = 210
  const pageHeight = 297
  const marginX = 14
  const marginY = 12
  const contentWidth = pageWidth - marginX * 2

  const headerH = 46
  const sectionTitleH = 8
  const captionH = 6
  const photoRowH = 56  // height of each photo
  const rowGap = 4
  const colGap = 4

  // Pre-load all images
  const imgDataList = await Promise.all(photos.map(p => toDataURL(p.url)))

  let currentY = marginY
  let photoIndex = 0
  let isFirstPage = true

  const drawPageHeader = () => {
    drawHeader(doc, info, pageWidth, marginX, currentY)
    currentY += headerH + 2
    drawSectionTitle(doc, marginX, pageWidth, currentY)
    currentY += sectionTitleH + 4
  }

  const photoColW = (contentWidth - colGap) / 2

  while (photoIndex < photos.length) {
    if (isFirstPage) {
      drawPageHeader()
      isFirstPage = false
    } else {
      doc.addPage()
      currentY = marginY
      drawPageHeader()
    }

    // How many rows fit on this page?
    const availableH = pageHeight - currentY - marginY
    const rowTotalH = photoRowH + captionH + rowGap
    const rowsPerPage = Math.max(1, Math.floor(availableH / rowTotalH))

    for (let row = 0; row < rowsPerPage && photoIndex < photos.length; row++) {
      const rowY = currentY

      for (let col = 0; col < 2 && photoIndex < photos.length; col++) {
        const photo = photos[photoIndex]
        const imgData = imgDataList[photoIndex]
        const figNum = photoIndex + 1
        const cellX = marginX + col * (photoColW + colGap)

        // Photo border box
        doc.setDrawColor(180, 180, 180)
        doc.setLineWidth(0.3)
        doc.rect(cellX, rowY, photoColW, photoRowH)

        // Image (fit inside box with padding)
        try {
          doc.addImage(imgData, 'JPEG', cellX + 0.5, rowY + 0.5, photoColW - 1, photoRowH - 1, undefined, 'FAST')
        } catch (e) {
          // fallback: gray box
          doc.setFillColor(220, 220, 220)
          doc.rect(cellX + 0.5, rowY + 0.5, photoColW - 1, photoRowH - 1, 'F')
        }

        // Caption bar
        const capY = rowY + photoRowH
        doc.setFillColor(250, 250, 250)
        doc.rect(cellX, capY, photoColW, captionH, 'F')
        doc.setDrawColor(180, 180, 180)
        doc.rect(cellX, capY, photoColW, captionH)

        const captionText = photo.caption
          ? `Figura ${figNum}: ${photo.caption}`
          : `Figura ${figNum}`

        doc.setFont('helvetica', 'normal')
        doc.setFontSize(6.5)
        doc.setTextColor(60, 60, 60)
        doc.text(captionText, cellX + photoColW / 2, capY + captionH / 2 + 1.5, { align: 'center' })

        photoIndex++
      }

      currentY += photoRowH + captionH + rowGap
    }
  }

  // Page numbers
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7)
    doc.setTextColor(150, 150, 150)
    doc.text(`Página ${i} / ${totalPages}`, pageWidth - marginX, pageHeight - 6, { align: 'right' })
    doc.text('RD Soluções Ltda – CNPJ 43.357.757/0001-40', marginX, pageHeight - 6)
  }

  // Save
  const date = new Date().toISOString().slice(0, 10)
  doc.save(`Relatorio_Fotografico_RD_Medicao${info.medicao}_${date}.pdf`)
}
