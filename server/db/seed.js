import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'
import db from './index.js'

// Structured per-day hours (24h "HH:MM", Asia/Colombo time) so the API/client
// can compute real open/closed status. A day set to null means closed that day.
function allWeek(open, close) {
  const day = { open, close }
  return { mon: day, tue: day, wed: day, thu: day, fri: day, sat: day, sun: day }
}

function monToSat(open, close, sun = null) {
  const day = { open, close }
  return { mon: day, tue: day, wed: day, thu: day, fri: day, sat: day, sun }
}

const pharmacies = [
  {
    name: 'Colombo General Pharmacy',
    address: '45 Chatham Street, Fort, Colombo 01',
    latitude: 6.9344,
    longitude: 79.8428,
    phone: '+94112234567',
    opening_hours: monToSat('08:00', '21:00', { open: '09:00', close: '18:00' }),
    services: 'Prescription filling, Home delivery, Health screening',
  },
  {
    name: 'Cinnamon Gardens Pharmacy',
    address: '12 Ward Place, Colombo 07',
    latitude: 6.9058,
    longitude: 79.8607,
    phone: '+94112698745',
    opening_hours: allWeek('08:00', '22:00'),
    services: 'Prescription filling, Vaccination, Home delivery',
  },
  {
    name: 'Nugegoda Health Pharmacy',
    address: '88 High Level Road, Nugegoda',
    latitude: 6.8649,
    longitude: 79.8997,
    phone: '+94112823456',
    opening_hours: monToSat('07:30', '22:00', { open: '08:00', close: '20:00' }),
    services: 'Prescription filling, Blood pressure check, Home delivery',
  },
  {
    name: 'Dehiwala Family Pharmacy',
    address: '210 Galle Road, Dehiwala',
    latitude: 6.8513,
    longitude: 79.8635,
    phone: '+94112712389',
    opening_hours: allWeek('08:00', '21:00'),
    services: 'Prescription filling, Baby care products',
  },
  {
    name: 'Wellawatte Osu Sala',
    address: '76 Galle Road, Wellawatte, Colombo 06',
    latitude: 6.8788,
    longitude: 79.8615,
    phone: '+94112587412',
    opening_hours: monToSat('08:00', '20:30'),
    services: 'Prescription filling, Health screening',
  },
  {
    name: 'Maharagama Central Pharmacy',
    address: '15 High Level Road, Maharagama',
    latitude: 6.8481,
    longitude: 79.9267,
    phone: '+94112801234',
    opening_hours: allWeek('07:00', '23:00'),
    services: 'Prescription filling, Home delivery, Diabetic care',
  },
  {
    name: 'Jaffna Town Pharmacy',
    address: '23 Hospital Road, Jaffna',
    latitude: 9.6615,
    longitude: 80.0255,
    phone: '+94212223456',
    opening_hours: monToSat('08:00', '21:00', { open: '09:00', close: '17:00' }),
    services: 'Prescription filling, Home delivery',
  },
  {
    name: 'Nallur Medical Store',
    address: '9 Temple Road, Nallur, Jaffna',
    latitude: 9.6807,
    longitude: 80.0281,
    phone: '+94212228765',
    opening_hours: monToSat('08:30', '20:00'),
    services: 'Prescription filling, Health screening',
  },
  {
    name: 'Chunnakam Pharmacy',
    address: '5 Kankesanthurai Road, Chunnakam, Jaffna',
    latitude: 9.7333,
    longitude: 80.0167,
    phone: '+94212243210',
    opening_hours: allWeek('08:00', '21:00'),
    services: 'Prescription filling, Home delivery, Diabetic care',
  },
  {
    name: 'Point Pedro Health Pharmacy',
    address: '31 Beach Road, Point Pedro, Jaffna',
    latitude: 9.8167,
    longitude: 80.2333,
    phone: '+94212263789',
    opening_hours: monToSat('08:00', '19:00'),
    services: 'Prescription filling, Vaccination',
  },
]

const medicines = [
  { brand_name: 'Panadol', generic_name: 'Paracetamol', description: 'Pain reliever and fever reducer' },
  { brand_name: 'Disprin', generic_name: 'Aspirin', description: 'Pain reliever and blood thinner' },
  { brand_name: 'Brufen', generic_name: 'Ibuprofen', description: 'Nonsteroidal anti-inflammatory pain reliever' },
  { brand_name: 'Voltaren', generic_name: 'Diclofenac Sodium', description: 'Anti-inflammatory for pain and swelling' },
  { brand_name: 'Augmentin', generic_name: 'Amoxicillin + Clavulanic Acid', description: 'Broad-spectrum antibiotic' },
  { brand_name: 'Ciplox', generic_name: 'Ciprofloxacin', description: 'Antibiotic for bacterial infections' },
  { brand_name: 'Flagyl', generic_name: 'Metronidazole', description: 'Antibiotic for bacterial and parasitic infections' },
  { brand_name: 'Zithromax', generic_name: 'Azithromycin', description: 'Antibiotic for respiratory and skin infections' },
  { brand_name: 'Losec', generic_name: 'Omeprazole', description: 'Reduces stomach acid, treats acid reflux' },
  { brand_name: 'Motilium', generic_name: 'Domperidone', description: 'Relieves nausea and vomiting' },
  { brand_name: 'Glucophage', generic_name: 'Metformin', description: 'Controls blood sugar in type 2 diabetes' },
  { brand_name: 'Amaryl', generic_name: 'Glimepiride', description: 'Controls blood sugar in type 2 diabetes' },
  { brand_name: 'Norvasc', generic_name: 'Amlodipine', description: 'Treats high blood pressure' },
  { brand_name: 'Zestril', generic_name: 'Lisinopril', description: 'Treats high blood pressure and heart failure' },
  { brand_name: 'Lipitor', generic_name: 'Atorvastatin', description: 'Lowers cholesterol' },
  { brand_name: 'Ventolin', generic_name: 'Salbutamol', description: 'Relieves asthma and breathing difficulty' },
  { brand_name: 'Clarityn', generic_name: 'Loratadine', description: 'Antihistamine for allergy relief' },
  { brand_name: 'Cetzine', generic_name: 'Cetirizine', description: 'Antihistamine for allergy relief' },
  { brand_name: 'Betnovate', generic_name: 'Betamethasone', description: 'Corticosteroid cream for skin conditions' },
  { brand_name: 'Piriton', generic_name: 'Chlorpheniramine Maleate', description: 'Antihistamine for colds and allergies' },
]

// pharmacyIndex refers to a position in the `pharmacies` array above, resolved
// to a real inserted id at seed time — see the note on seedDatabase() below
// for why this can't just be a hardcoded id.
const users = [
  {
    name: 'Admin User',
    email: 'admin@medifind.lk',
    password: 'Admin@123',
    role: 'admin',
    pharmacyIndex: null,
  },
  {
    name: 'Kamal Perera',
    email: 'pharmacist.colombo@medifind.lk',
    password: 'Pharmacist@123',
    role: 'pharmacist',
    pharmacyIndex: 0, // Colombo General Pharmacy
  },
  {
    name: 'Nirosha Thevarajah',
    email: 'pharmacist.jaffna@medifind.lk',
    password: 'Pharmacist@123',
    role: 'pharmacist',
    pharmacyIndex: 6, // Jaffna Town Pharmacy
  },
  {
    name: 'Sample Customer',
    email: 'customer@medifind.lk',
    password: 'Customer@123',
    role: 'customer',
    pharmacyIndex: null,
  },
]

const STATUSES = ['in_stock', 'low_stock', 'out_of_stock']

// Only seeds an empty `medicines` table, so it's safe to call on every server
// boot (fresh DB) and a no-op on one that's already been seeded. Inserted ids
// are captured via RETURNING rather than assumed to start at 1: a Postgres
// SERIAL sequence advances even on a rolled-back insert (e.g. a previous
// failed seed attempt), so "fresh empty tables" doesn't guarantee "ids 1..N".
async function seedDatabase() {
  const {
    rows: [{ count }],
  } = await db.query('SELECT COUNT(*) AS count FROM medicines')
  if (Number(count) > 0) {
    return false
  }

  const client = await db.connect()
  try {
    await client.query('BEGIN')

    const pharmacyIds = []
    for (const pharmacy of pharmacies) {
      const { rows } = await client.query(
        `INSERT INTO pharmacies (name, address, latitude, longitude, phone, opening_hours, services)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id`,
        [
          pharmacy.name,
          pharmacy.address,
          pharmacy.latitude,
          pharmacy.longitude,
          pharmacy.phone,
          JSON.stringify(pharmacy.opening_hours),
          pharmacy.services,
        ],
      )
      pharmacyIds.push(rows[0].id)
    }

    const medicineIds = []
    for (const medicine of medicines) {
      const { rows } = await client.query(
        'INSERT INTO medicines (brand_name, generic_name, description) VALUES ($1, $2, $3) RETURNING id',
        [medicine.brand_name, medicine.generic_name, medicine.description],
      )
      medicineIds.push(rows[0].id)
    }

    for (const user of users) {
      const pharmacyId = user.pharmacyIndex == null ? null : pharmacyIds[user.pharmacyIndex]
      await client.query(
        `INSERT INTO users (name, email, password_hash, role, pharmacy_id)
         VALUES ($1, $2, $3, $4, $5)`,
        [user.name, user.email, bcrypt.hashSync(user.password, 10), user.role, pharmacyId],
      )
    }

    // Give every pharmacy stock rows for a realistic random subset of medicines.
    let seedCounter = 0
    for (let pharmacyIndex = 0; pharmacyIndex < pharmacyIds.length; pharmacyIndex++) {
      for (let medicineIndex = 0; medicineIndex < medicineIds.length; medicineIndex++) {
        seedCounter++
        // Skip roughly a third of combinations so not every pharmacy stocks every medicine.
        if (seedCounter % 3 === 0) continue

        const status = STATUSES[seedCounter % STATUSES.length]
        const basePrice = 50 + (((medicineIndex + 1) * 37 + (pharmacyIndex + 1) * 11) % 950)
        const price = status === 'out_of_stock' ? null : Math.round(basePrice / 5) * 5

        await client.query(
          `INSERT INTO pharmacy_stock (pharmacy_id, medicine_id, availability_status, price)
           VALUES ($1, $2, $3, $4)`,
          [pharmacyIds[pharmacyIndex], medicineIds[medicineIndex], status, price],
        )
      }
    }

    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }

  return true
}

const isMainModule = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
if (isMainModule) {
  const seeded = await seedDatabase()
  console.log(seeded ? 'Database seeded.' : 'Database already has data, skipped seeding.')
  await db.end()
}

export default seedDatabase
