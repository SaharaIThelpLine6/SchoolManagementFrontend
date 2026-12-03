// src/view/salaryReports/TeacherListPaper.jsx
// ৪ নং রিপোর্ট: শিক্ষকদের তালিকা (একটিভ/ইনএকটিভ/উভয়)
import PaperFrame from './PaperFrame';
import { EmptyRow, th, td, tdC } from './paperUi';
import { bnDate, bufferToDataUrl, teacherField, toBn } from '../../Data/salaryReportConfig';

// ⚠ ডাটাবেসের কলামের নাম নিশ্চিত না, তাই সম্ভাব্য নামগুলো রাখা।
// তোমার কলামের নাম আলাদা হলে শুধু এই তালিকায় যোগ করে দাও।
const F = {
  father: ['FatherName', 'Father', 'FathersName', 'FatherNameBn', 'FatherNameBangla'],
  mother: ['MotherName', 'Mother', 'MothersName', 'MotherNameBn', 'MotherNameBangla'],
  nid: ['NID', 'NIDNo', 'NationalID', 'NidNo', 'Nid'],
  joining: ['JoiningDate', 'JoinDate'],
  dob: ['DateOfBirth', 'DOB', 'BirthDate', 'Dob'],
  qualification: ['Qualification', 'EducationalQualification'],
  experience: ['Experience'],
  village: ['Village', 'PermanentVillage', 'PresentVillage', 'Address', 'PermanentAddress'],
  post: ['PostOffice', 'Post', 'PermanentPostOffice', 'PresentPostOffice'],
  thana: ['Thana', 'Upazila', 'PoliceStation', 'PermanentThana', 'PresentThana'],
  district: ['District', 'Zila', 'PermanentDistrict', 'PresentDistrict'],
  photo: ['Photo', 'Image', 'Picture', 'ProfilePic', 'UserPhoto', 'TeacherPhoto'],
};

// তারিখ কলাম হলে বাংলা তারিখ, না হলে বাংলা সংখ্যা
const dateOrText = (v) => (/^\d{4}-\d{2}-\d{2}/.test(String(v)) ? bnDate(v) : toBn(v));

const Lines = ({ items }) => (
  <div className="leading-snug">
    {items.map((x, i) => (
      <div key={i} style={{ minHeight: '1.25em' }}>{x}</div>
    ))}
  </div>
);

const TeacherListPaper = ({ teachers, settings, institute, title }) => {
  const showPhoto = settings.showPhoto !== false;
  const colCount = showPhoto ? 8 : 7;

  return (
    <PaperFrame settings={settings} title={title} institute={institute}>
      <table className="w-full border-collapse" style={{ fontSize: '0.92em' }}>
        <thead>
          <tr>
            <th className={th}>ক্র/কোড</th>
            <th className={th}>নাম/পিতা/মাতা</th>
            <th className={th}>পদবী/মোবাইল</th>
            <th className={th}>NID/যোগদান/জন্ম তাং</th>
            <th className={th}>যোগ্যতা/অভিজ্ঞতা</th>
            <th className={th}>গ্রাম/ডাক</th>
            <th className={th}>থানা/জেলা</th>
            {showPhoto && <th className={th} style={{ width: '5em' }}>ছবি</th>}
          </tr>
        </thead>
        <tbody>
          {teachers.length === 0 ? (
            <EmptyRow colSpan={colCount} text="কোনো শিক্ষক পাওয়া যায়নি" />
          ) : (
            teachers.map((t, i) => {
              const r = t.raw;
              const photo = showPhoto ? bufferToDataUrl(teacherField(r, F.photo)) : '';
              return (
                <tr key={t.userId || i} style={{ breakInside: 'avoid' }}>
                  <td className={tdC}>
                    <Lines items={[toBn(i + 1), toBn(t.code)]} />
                  </td>
                  <td className={td}>
                    <Lines items={[t.name, teacherField(r, F.father), teacherField(r, F.mother)]} />
                  </td>
                  <td className={tdC}>
                    <Lines items={[t.designation, toBn(t.mobile1), toBn(t.mobile2)]} />
                  </td>
                  <td className={tdC}>
                    <Lines
                      items={[
                        toBn(teacherField(r, F.nid)),
                        dateOrText(teacherField(r, F.joining)),
                        dateOrText(teacherField(r, F.dob)),
                      ]}
                    />
                  </td>
                  <td className={tdC}>
                    <Lines items={[teacherField(r, F.qualification), teacherField(r, F.experience)]} />
                  </td>
                  <td className={tdC}>
                    <Lines items={[teacherField(r, F.village), teacherField(r, F.post)]} />
                  </td>
                  <td className={tdC}>
                    <Lines items={[teacherField(r, F.thana), teacherField(r, F.district)]} />
                  </td>
                  {showPhoto && (
                    <td className={tdC} style={{ padding: 2 }}>
                      {photo && (
                        <img src={photo} alt="" style={{ width: '4.2em', height: '4.6em', objectFit: 'cover', margin: '0 auto' }} />
                      )}
                    </td>
                  )}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </PaperFrame>
  );
};

export default TeacherListPaper;
