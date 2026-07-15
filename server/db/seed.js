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

const users = [
  {
    name: 'Admin User',
    email: 'admin@medifind.lk',
    password: 'Admin@123',
    role: 'admin',
    pharmacy_id: null,
  },
  {
    name: 'Kamal Perera',
    email: 'pharmacist.colombo@medifind.lk',
    password: 'Pharmacist@123',
    role: 'pharmacist',
    pharmacy_id: 1, // Colombo General Pharmacy
  },
  {
    name: 'Nirosha Thevarajah',
    email: 'pharmacist.jaffna@medifind.lk',
    password: 'Pharmacist@123',
    role: 'pharmacist',
    pharmacy_id: 7, // Jaffna Town Pharmacy
  },
  {
    name: 'Sample Customer',
    email: 'customer@medifind.lk',
    password: 'Customer@123',
    role: 'customer',
    pharmacy_id: null,
  },
]

const STATUSES = ['in_stock', 'low_stock', 'out_of_stock']

function seedDatabase() {
  const medicineCount = db.prepare('SELECT COUNT(*) AS count FROM medicines').get().count
  if (medicineCount > 0) {
    return false
  }

  const insertPharmacy = db.prepare(`
    INSERT INTO pharmacies (name, address, latitude, longitude, phone, opening_hours, services)
    VALUES (@name, @address, @latitude, @longitude, @phone, @opening_hours, @services)
  `)
  const insertMedicine = db.prepare(`
    INSERT INTO medicines (brand_name, generic_name, description)
    VALUES (@brand_name, @generic_name, @description)
  `)
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, pharmacy_id)
    VALUES (@name, @email, @password_hash, @role, @pharmacy_id)
  `)
  const insertStock = db.prepare(`
    INSERT INTO pharmacy_stock (pharmacy_id, medicine_id, availability_status, price)
    VALUES (@pharmacy_id, @medicine_id, @availability_status, @price)
  `)

  const seedTransaction = db.transaction(() => {
    for (const pharmacy of pharmacies) {
      insertPharmacy.run({ ...pharmacy, opening_hours: JSON.stringify(pharmacy.opening_hours) })
    }
    for (const medicine of medicines) insertMedicine.run(medicine)

    for (const user of users) {
      insertUser.run({
        name: user.name,
        email: user.email,
        password_hash: bcrypt.hashSync(user.password, 10),
        role: user.role,
        pharmacy_id: user.pharmacy_id,
      })
    }

    // Give every pharmacy stock rows for a realistic random subset of medicines.
    let seedCounter = 0
    for (let pharmacyId = 1; pharmacyId <= pharmacies.length; pharmacyId++) {
      for (let medicineId = 1; medicineId <= medicines.length; medicineId++) {
        seedCounter++
        // Skip roughly a third of combinations so not every pharmacy stocks every medicine.
        if (seedCounter % 3 === 0) continue

        const status = STATUSES[seedCounter % STATUSES.length]
        const basePrice = 50 + ((medicineId * 37 + pharmacyId * 11) % 950)
        const price = status === 'out_of_stock' ? null : Math.round(basePrice / 5) * 5

        insertStock.run({
          pharmacy_id: pharmacyId,
          medicine_id: medicineId,
          availability_status: status,
          price,
        })
      }
    }
  })

  seedTransaction()
  return true
}

const isMainModule = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
if (isMainModule) {
  const seeded = seedDatabase()
  console.log(seeded ? 'Database seeded.' : 'Database already has data, skipped seeding.')
}

export default seedDatabase
