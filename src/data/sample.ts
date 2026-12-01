import { Genealogy, Person } from './types';

const member = (
  id: string,
  name: string,
  birthYear: string,
  deathYear: string,
  lineageParentId: string | null,
  gender: Person['gender'] = 'male',
  biography = '',
): Person => ({
  id, name, birthYear, deathYear, lineageParentId, gender, biography,
  hometown: 'Nam Định', spouseOfId: null, inClan: true,
});

const spouse = (id: string, name: string, spouseOfId: string, birthYear: string, gender: Person['gender'] = 'female'): Person => ({
  id, name, birthYear, deathYear: '', hometown: 'Nam Định', biography: '',
  gender, lineageParentId: null, spouseOfId, inClan: false,
});

export const sampleGenealogy: Genealogy = {
  clanName: 'Dòng họ mẫu',
  origin: 'Nam Định',
  people: [
    member('p1', 'Nguyễn Văn Khởi', '1892', '1968', null, 'male', 'Thủy tổ trong bản phả hệ mẫu. Những thông tin này chỉ để minh họa cách sử dụng ứng dụng.'),
    spouse('s1', 'Trần Thị Lành', 'p1', '1896'),
    member('p2', 'Nguyễn Văn Minh', '1920', '1998', 'p1'),
    member('p3', 'Nguyễn Văn Thành', '1924', '2002', 'p1'),
    member('p4', 'Nguyễn Thị Hòa', '1928', '2010', 'p1', 'female'),
    spouse('s5', 'Đỗ Văn Quang', 'p4', '1926', 'male'),
    spouse('s2', 'Phạm Thị Mai', 'p2', '1923'),
    spouse('s3', 'Lê Thị Thắm', 'p3', '1927'),
    member('p5', 'Nguyễn Văn Bình', '1948', '2020', 'p2'),
    member('p6', 'Nguyễn Thị An', '1952', '', 'p2', 'female'),
    member('p7', 'Nguyễn Văn Phúc', '1954', '', 'p3'),
    member('p8', 'Nguyễn Văn Đức', '1958', '', 'p3'),
    spouse('s4', 'Vũ Thị Hạnh', 'p5', '1951'),
    member('p10', 'Nguyễn Văn Hải', '1976', '', 'p5'),
    member('p11', 'Nguyễn Thị Thu', '1979', '', 'p5', 'female'),
    member('p12', 'Nguyễn Văn Khang', '1981', '', 'p7'),
    member('p13', 'Nguyễn Thị Ngọc', '1985', '', 'p8', 'female'),
    member('p14', 'Nguyễn Văn Nam', '2002', '', 'p10'),
    member('p15', 'Nguyễn Thị Linh', '2006', '', 'p12', 'female'),
  ],
};
