/* IPL Auction 3D — live rooms (PeerJS, host-authoritative) + three.js hall */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const rnd=(a,b)=>a+Math.random()*(b-a);
const fmt=v=>{v=Math.round(v*100)/100;return v<1?'₹'+Math.round(v*100)+' L':'₹'+v.toFixed(2)+' Cr';};
const inc=v=>v<1?0.05:v<2?0.1:v<5?0.2:0.25;
const r2=v=>Math.round(v*100)/100;

/* ---------- DATA ---------- */
const TEAMS=[
 {c:'CSK',n:'Chennai Super Kings',col:'#F9CD05',fg:'#0b2a5b'},
 {c:'MI',n:'Mumbai Indians',col:'#045093',fg:'#fff'},
 {c:'RCB',n:'Royal Challengers Bengaluru',col:'#D11D26',fg:'#fff'},
 {c:'KKR',n:'Kolkata Knight Riders',col:'#3A225D',fg:'#F2C94C'},
 {c:'SRH',n:'Sunrisers Hyderabad',col:'#F26522',fg:'#111'},
 {c:'DC',n:'Delhi Capitals',col:'#17479E',fg:'#fff'},
 {c:'PBKS',n:'Punjab Kings',col:'#DD1F2D',fg:'#fff'},
 {c:'RR',n:'Rajasthan Royals',col:'#EA1A85',fg:'#fff'},
 {c:'GT',n:'Gujarat Titans',col:'#1B2133',fg:'#C9A64B'},
 {c:'LSG',n:'Lucknow Super Giants',col:'#00A3E0',fg:'#0a1a3a'}];
const TM=Object.fromEntries(TEAMS.map(t=>[t.c,t]));
function teamMark(t){
 return `<span class="team-mark"><span aria-hidden="true">${t.c}</span><img alt="" decoding="async" src="img/teams/${t.c.toLowerCase()}.png"></span>`;
}
// IPL's updated 16 December 2026 shortlist, ordered by published set number.
const ROSTER_SOURCE='https://www.iplt20.com/cms/files/jot2qw8s50z1/1C2rzkzPKzoAooxX6DUxJ2/b633d1609992f6d5e4b1ba340ecf1be2/TATA_IPL_2027_Auction_List_16th_December.pdf';
const ROSTER=[
[283,1,"BA1","Mayank Agarwal","India","Bat",75,"Capped",131],
[294,1,"BA1","Devon Conway","New Zealand","Bat",200,"Capped",29],
[4,1,"BA1","Karun Nair","India","Bat",75,"Capped",86],
[6,1,"BA1","Shimron Hetmyer","West Indies","Bat",200,"Capped",94],
[7,1,"BA1","Sineth Jayawardena","Sri Lanka","Bat",75,"Capped",0],
[8,2,"AL1","Ben Stokes","England","AR",200,"Capped",45],
[9,2,"AL1","Deepak Hooda","India","AR",75,"Capped",125],
[10,2,"AL1","Dian Forrester","South Africa","AR",75,"Capped",0],
[11,2,"AL1","Duan Jansen","South Africa","AR",100,"Capped",1],
[12,2,"AL1","Nathan Smith","New Zealand","AR",100,"Capped",0],
[13,2,"AL1","Rachin Ravindra","New Zealand","AR",200,"Capped",18],
[14,2,"AL1","Shamar Springer","West Indies","AR",75,"Capped",0],
[297,3,"WK1","Rahmanullah Gurbaz","Afghanistan","WK",200,"Capped",19],
[16,3,"WK1","Connor Esterhuizen","South Africa","WK",75,"Capped",0],
[18,3,"WK1","Rahul Tripathi","India","WK",75,"Capped",102],
[19,3,"WK1","Shai Hope","West Indies","WK",200,"Capped",9],
[298,3,"WK1","Sam Harper","Australia","WK",75,"Capped",0],
[20,4,"FA1","Akash Deep","India","Pace",100,"Capped",14],
[21,4,"FA1","Anrich Nortje","South Africa","Pace",200,"Capped",49],
[22,4,"FA1","Avesh Khan","India","Pace",200,"Capped",83],
[23,4,"FA1","Deepak Chahar","India","Pace",200,"Capped",103],
[24,4,"FA1","Jaydev Unadkat","India","Pace",100,"Capped",116],
[25,4,"FA1","Matheesha Pathirana","Sri Lanka","Pace",200,"Capped",33],
[26,4,"FA1","Trent Boult","New Zealand","Pace",200,"Capped",125],
[27,4,"FA1","Tushar Deshpande","India","Pace",100,"Capped",53],
[28,5,"SP1","Allah Mohammad Ghazanfar","Afghanistan","Spin",150,"Capped",11],
[29,5,"SP1","Arab Gul","Afghanistan","Spin",75,"Capped",0],
[30,5,"SP1","Maheesh Theekshana","Sri Lanka","Spin",100,"Capped",38],
[31,5,"SP1","Mujeeb Ur Rahman","Afghanistan","Spin",200,"Capped",20],
[32,6,"UBA1","Himmat Singh","India","Bat",30,"Uncapped",9],
[33,6,"UBA1","Mahipal Lomror","India","Bat",40,"Uncapped",40],
[34,6,"UBA1","Nitish Rana","India","Bat",50,"Uncapped",129],
[35,6,"UBA1","Pukhraj Mann","India","Bat",30,"Uncapped",0],
[36,6,"UBA1","Sahil Parakh","India","Bat",30,"Uncapped",4],
[37,6,"UBA1","Shahrukh Khan","India","Bat",30,"Uncapped",65],
[38,6,"UBA1","Uday Saharan","India","Bat",30,"Uncapped",0],
[39,6,"UBA1","Yash Dhull","India","Bat",30,"Uncapped",4],
[40,7,"UAL1","Khilan Patel","India","AR",30,"Uncapped",0],
[41,7,"UAL1","Krish Bhagat","India","AR",30,"Uncapped",3],
[42,7,"UAL1","M Hemanth Reddy","India","AR",30,"Uncapped",0],
[43,7,"UAL1","Manvanth Kumar","India","AR",30,"Uncapped",0],
[44,7,"UAL1","Nehal Wadhera","India","AR",30,"Uncapped",44],
[45,7,"UAL1","Prashant Veer","India","AR",30,"Uncapped",6],
[46,7,"UAL1","Sukhdeep Singh Bajwa","India","AR",30,"Uncapped",0],
[47,7,"UAL1","Vikalp Tiwari","India","AR",30,"Uncapped",0],
[48,8,"UWK1","Abishek Porel","India","WK",40,"Uncapped",35],
[49,8,"UWK1","Bipin Saurabh","India","WK",30,"Uncapped",0],
[50,8,"UWK1","Mohammed Azharuddeen","India","WK",30,"Uncapped",0],
[51,8,"UWK1","Ravi Singh","India","WK",30,"Uncapped",1],
[52,8,"UWK1","SDNV Prasad","India","WK",30,"Uncapped",0],
[53,8,"UWK1","Siddharth Joon","India","WK",30,"Uncapped",0],
[54,8,"UWK1","Tejasvi Dahiya","India","WK",30,"Uncapped",2],
[55,8,"UWK1","Yash Dalal","India","WK",30,"Uncapped",0],
[56,9,"UFA1","Abhilash Shetty","India","Pace",30,"Uncapped",0],
[57,9,"UFA1","Mohammed Izhar","India","Pace",30,"Uncapped",0],
[58,9,"UFA1","Money Grewal","India","Pace",30,"Uncapped",0],
[59,9,"UFA1","Naman Tiwari","India","Pace",30,"Uncapped",0],
[60,9,"UFA1","Onkar Tarmale","India","Pace",30,"Uncapped",0],
[61,9,"UFA1","Pratyush Kumar","India","Pace",30,"Uncapped",0],
[62,9,"UFA1","Raj Limbani","India","Pace",30,"Uncapped",0],
[63,9,"UFA1","Satyanarayana Raju","India","Pace",30,"Uncapped",2],
[64,10,"USP1","Badal Rawat","India","Spin",30,"Uncapped",0],
[65,10,"USP1","Bailapudi Yeswanth","India","Spin",30,"Uncapped",0],
[66,10,"USP1","Gurdeep Singh Sodhi","India","Spin",30,"Uncapped",0],
[67,10,"USP1","Kartik Chadha","India","Spin",30,"Uncapped",0],
[68,10,"USP1","Kumar Kartikeya","India","Spin",30,"Uncapped",16],
[69,10,"USP1","Mayank Markande","India","Spin",30,"Uncapped",40],
[70,10,"USP1","Satvik Deswal","India","Spin",30,"Uncapped",0],
[71,10,"USP1","Shivam Shukla","India","Spin",30,"Uncapped",0],
[72,11,"AL2","Dan Lawrence","England","AR",200,"Capped",0],
[73,11,"AL2","James Coles","England","AR",75,"Capped",0],
[74,11,"AL2","Keemo Paul","West Indies","AR",150,"Capped",8],
[76,11,"AL2","Nikhil Chaudhary","Australia","AR",100,"Capped",0],
[77,11,"AL2","Tom Curran","England","AR",200,"Capped",13],
[78,11,"AL2","Wiaan Mulder","South Africa","AR",200,"Capped",1],
[80,12,"FA2","Kuldeep Sen","India","Pace",75,"Capped",12],
[81,12,"FA2","Mahli Beardman","Australia","Pace",200,"Capped",0],
[83,12,"FA2","Shamar Joseph","West Indies","Pace",75,"Capped",1],
[84,12,"FA2","Shivam Mavi","India","Pace",75,"Capped",32],
[85,12,"FA2","Sonny Baker","England","Pace",200,"Capped",0],
[86,12,"FA2","Spencer Johnson","Australia","Pace",200,"Capped",12],
[87,12,"FA2","Umran Malik","India","Pace",75,"Capped",26],
[88,13,"UBA2","Aaryavir Sehwag","India","Bat",30,"Uncapped",0],
[89,13,"UBA2","Abhinav Manohar","India","Bat",30,"Uncapped",27],
[90,13,"UBA2","Ashwin Hebbar","India","Bat",30,"Uncapped",0],
[91,13,"UBA2","Atharva Taide","India","Bat",30,"Uncapped",10],
[92,13,"UBA2","Balasubramaniam Sachin","India","Bat",30,"Uncapped",0],
[93,13,"UBA2","Kodimela Himateja","India","Bat",30,"Uncapped",0],
[94,13,"UBA2","Shikhar Mohan","India","Bat",30,"Uncapped",0],
[95,13,"UBA2","Vihaan Malhotra","India","Bat",30,"Uncapped",0],
[96,14,"UAL2","Emanjot Singh Chahal","India","AR",30,"Uncapped",0],
[97,14,"UAL2","Karan Lal","India","AR",30,"Uncapped",0],
[98,14,"UAL2","Mangesh Yadav","India","AR",30,"Uncapped",0],
[99,14,"UAL2","Md Kounain Quraishi","India","AR",30,"Uncapped",0],
[100,14,"UAL2","Nachiket Bhute","India","AR",30,"Uncapped",0],
[101,14,"UAL2","Samant Jakhar","India","AR",30,"Uncapped",0],
[102,14,"UAL2","Sanvir Singh","India","AR",30,"Uncapped",6],
[103,14,"UAL2","Yudhvir Singh","India","AR",30,"Uncapped",9],
[104,15,"UWK2","Andries Gous","USA","WK",50,"Associate",0],
[105,15,"UWK2","Aryan Juyal","India","WK",30,"Uncapped",0],
[106,15,"UWK2","Harvansh Pangalia","India","WK",30,"Uncapped",0],
[107,15,"UWK2","Harvik Desai","India","WK",30,"Uncapped",0],
[108,15,"UWK2","Kunal Chandela","India","WK",30,"Uncapped",0],
[109,15,"UWK2","Kunal Singh Rathore","India","WK",30,"Uncapped",1],
[110,15,"UWK2","Robin Minz","India","WK",30,"Uncapped",4],
[111,15,"UWK2","Ruchit Ahir","India","WK",30,"Uncapped",0],
[112,16,"UFA2","Chetan Sakariya","India","Pace",30,"Uncapped",20],
[113,16,"UFA2","Harsh Raj","India","Pace",30,"Uncapped",0],
[114,16,"UFA2","Ishant Sharma","India","Pace",50,"Uncapped",117],
[115,16,"UFA2","M Nidheesh","India","Pace",30,"Uncapped",0],
[116,16,"UFA2","Rishabh Rajput","India","Pace",30,"Uncapped",0],
[117,16,"UFA2","Safvan Patel","India","Pace",30,"Uncapped",0],
[118,16,"UFA2","Simarjeet Singh","India","Pace",30,"Uncapped",14],
[119,16,"UFA2","Vivek Shelar","India","Pace",30,"Uncapped",0],
[120,17,"USP2","Amit Kumar","India","Spin",30,"Uncapped",0],
[121,17,"USP2","Jhathavedh Subramanyan","India","Spin",30,"Uncapped",0],
[122,17,"USP2","Karthik B Nair","India","Spin",30,"Uncapped",0],
[123,17,"USP2","Mohit Rathee","India","Spin",30,"Uncapped",1],
[124,17,"USP2","Rahul Bhutra","India","Spin",30,"Uncapped",0],
[125,17,"USP2","Rohan Bhutra","India","Spin",30,"Uncapped",0],
[126,17,"USP2","Vignesh Puthur","India","Spin",30,"Uncapped",5],
[127,17,"USP2","Vishal Nishad","India","Spin",30,"Uncapped",0],
[128,18,"AL3","Daniel Sams","Australia","AR",150,"Capped",17],
[130,18,"AL3","Matthew Forde","West Indies","AR",125,"Capped",0],
[131,18,"AL3","Mohammad Nabi","Afghanistan","AR",100,"Capped",24],
[132,18,"AL3","Nqobani Mokoena","South Africa","AR",75,"Capped",0],
[133,18,"AL3","Roston Chase","West Indies","AR",75,"Capped",0],
[134,19,"FA3","Adam Milne","New Zealand","Pace",200,"Capped",11],
[135,19,"FA3","Blessing Muzarabani","Zimbabwe","Pace",75,"Capped",2],
[136,19,"FA3","Dilshan Madushanka","Sri Lanka","Pace",75,"Capped",1],
[137,19,"FA3","Fazalhaq Farooqi","Afghanistan","Pace",200,"Capped",12],
[138,19,"FA3","Gerald Coetzee","South Africa","Pace",200,"Capped",14],
[139,19,"FA3","Ottneil Baartman","South Africa","Pace",100,"Capped",0],
[140,19,"FA3","Umesh Yadav","India","Pace",100,"Capped",148],
[141,19,"FA3","Will O'Rourke","New Zealand","Pace",200,"Capped",3],
[142,20,"UBA3","Ajay Mandal","India","Bat",30,"Uncapped",0],
[143,20,"UBA3","Aman Mokhade","India","Bat",30,"Uncapped",0],
[144,20,"UBA3","Ankit Kumar","India","Bat",30,"Uncapped",0],
[145,20,"UBA3","Anmolpreet Singh","India","Bat",30,"Uncapped",9],
[146,20,"UBA3","Jay Jain","India","Bat",30,"Uncapped",0],
[147,20,"UBA3","Manan Vohra","India","Bat",30,"Uncapped",56],
[148,20,"UBA3","Paul Walter","England","Bat",50,"Uncapped",0],
[149,20,"UBA3","Rahul Kumar","India","Bat",30,"Uncapped",0],
[150,21,"UAL3","Arjun Rajput","India","AR",30,"Uncapped",0],
[151,21,"UAL3","Ayush Vartak","India","AR",30,"Uncapped",0],
[152,21,"UAL3","Deepesh Devendran","India","AR",30,"Uncapped",0],
[153,21,"UAL3","Kartik Yadav","India","AR",30,"Uncapped",0],
[154,21,"UAL3","Mohit Ulva","India","AR",30,"Uncapped",0],
[155,21,"UAL3","R S Ambrish","India","AR",30,"Uncapped",0],
[156,21,"UAL3","Tripuresh Singh","India","AR",30,"Uncapped",0],
[157,21,"UAL3","Varun Bisht","India","AR",30,"Uncapped",0],
[158,22,"UWK3","Abhishek Pathak","India","WK",30,"Uncapped",0],
[159,22,"UWK3","Aditya Raval","India","WK",30,"Uncapped",0],
[160,22,"UWK3","Ashish Siwach","India","WK",30,"Uncapped",0],
[161,22,"UWK3","Athish SR","India","WK",30,"Uncapped",0],
[162,22,"UWK3","Dinesh Bana","India","WK",30,"Uncapped",0],
[163,22,"UWK3","Hardik Tamore","India","WK",30,"Uncapped",0],
[164,22,"UWK3","Rituraj Sharma","India","WK",30,"Uncapped",0],
[165,22,"UWK3","Tushar Raheja","India","WK",30,"Uncapped",0],
[166,23,"UFA3","Jakeem Pollard","West Indies","Pace",40,"Uncapped",0],
[167,23,"UFA3","KM Asif","India","Pace",30,"Uncapped",7],
[168,23,"UFA3","Kuldip Yadav","India","Pace",30,"Uncapped",3],
[169,23,"UFA3","Navpreet Singh","India","Pace",30,"Uncapped",0],
[170,23,"UFA3","Pranav Ragavendra","India","Pace",30,"Uncapped",0],
[171,23,"UFA3","Sahil Bhaskar","India","Pace",30,"Uncapped",0],
[172,23,"UFA3","Sayan Ghosh","India","Pace",30,"Uncapped",0],
[173,23,"UFA3","Tom Balkin","Australia","Pace",30,"Uncapped",0],
[174,24,"USP3","Aniket Rahal","India","Spin",30,"Uncapped",0],
[175,24,"USP3","Jassinder Singh","India","Spin",30,"Uncapped",0],
[176,24,"USP3","Jikku Bright","India","Spin",30,"Uncapped",0],
[177,24,"USP3","Jishan Adil","India","Spin",30,"Uncapped",0],
[178,24,"USP3","Khairullah Nikmal","Afghanistan","Spin",30,"Uncapped",0],
[179,24,"USP3","Mayur Patel","India","Spin",30,"Uncapped",0],
[180,24,"USP3","Ramesh Kumar","India","Spin",30,"Uncapped",0],
[181,24,"USP3","Tejpreet Singh","India","Spin",30,"Uncapped",0],
[182,25,"AL4","Chris Green","Australia","AR",75,"Capped",1],
[183,25,"AL4","Dunith Wellalage","Sri Lanka","AR",100,"Capped",0],
[184,25,"AL4","Eathan Bosch","South Africa","AR",75,"Capped",0],
[185,25,"AL4","Jason Smith","South Africa","AR",75,"Capped",0],
[186,25,"AL4","Zak Foulkes","New Zealand","AR",100,"Capped",0],
[285,25,"AL4","George Linde","South Africa","AR",125,"Capped",3],
[15,25,"AL4","Wanindu Hasaranga","Sri Lanka","AR",200,"Capped",37],
[187,26,"FA4","Billy Stanlake","Australia","Pace",125,"Capped",6],
[188,26,"FA4","Dushmantha Chameera","Sri Lanka","Pace",100,"Capped",20],
[189,26,"FA4","Kwena Maphaka","South Africa","Pace",75,"Capped",4],
[190,26,"FA4","Lizaad Williams","South Africa","Pace",75,"Capped",2],
[191,26,"FA4","Matthew Fisher","New Zealand","Pace",100,"Capped",0],
[192,27,"UBA4","Aarya Desai","India","Bat",30,"Uncapped",0],
[193,27,"UBA4","Adarsh Singh","India","Bat",30,"Uncapped",0],
[194,27,"UBA4","Danish Malewar","India","Bat",30,"Uncapped",2],
[195,27,"UBA4","Parth Choudhary","India","Bat",30,"Uncapped",0],
[196,27,"UBA4","Rohan Kunnummal","India","Bat",30,"Uncapped",0],
[197,27,"UBA4","Sachin Yadav","India","Bat",30,"Uncapped",0],
[198,27,"UBA4","Salman Nizar","India","Bat",30,"Uncapped",0],
[199,27,"UBA4","Yajas Sharma","India","Bat",30,"Uncapped",0],
[200,28,"UAL4","Aman Bhadoriya","India","AR",30,"Uncapped",0],
[201,28,"UAL4","Arjun Azad","India","AR",30,"Uncapped",0],
[202,28,"UAL4","Aryaman Singh","India","AR",30,"Uncapped",0],
[203,28,"UAL4","Maxwell Swaminathan","India","AR",30,"Uncapped",0],
[204,28,"UAL4","Pugazhendi Akash","India","AR",30,"Uncapped",0],
[205,28,"UAL4","Ritik Tada","India","AR",30,"Uncapped",0],
[206,28,"UAL4","Sunny Sandhu","India","AR",30,"Uncapped",0],
[207,28,"UAL4","Yash Kadam","India","AR",30,"Uncapped",0],
[208,29,"UFA4","Anshuman Hooda","India","Pace",30,"Uncapped",0],
[209,29,"UFA4","Arbind Rai","India","Pace",30,"Uncapped",0],
[210,29,"UFA4","Atif Mushtaq","India","Pace",30,"Uncapped",0],
[211,29,"UFA4","Ishant Bhardwaj","India","Pace",30,"Uncapped",0],
[212,29,"UFA4","JJ Basson","South Africa","Pace",30,"Uncapped",0],
[213,29,"UFA4","Rakshan Readdi","India","Pace",30,"Uncapped",0],
[214,29,"UFA4","Vidwath Kaverappa","India","Pace",30,"Uncapped",1],
[215,29,"UFA4","Vijay Kumar","India","Pace",30,"Uncapped",0],
[216,30,"FA5","Blair Tickner","New Zealand","Pace",100,"Capped",0],
[217,30,"FA5","Jayden Seales","West Indies","Pace",150,"Capped",0],
[218,30,"FA5","Matthew Potts","England","Pace",75,"Capped",0],
[219,30,"FA5","Reece Topley","England","Pace",75,"Capped",6],
[220,30,"FA5","Richard Gleeson","England","Pace",150,"Capped",3],
[286,30,"FA5","Hasan Mahmud","Bangladesh","Pace",75,"Capped",0],
[287,30,"FA5","Nahid Rana","Bangladesh","Pace",200,"Capped",0],
[288,30,"FA5","Taskin Ahmed","Bangladesh","Pace",75,"Capped",0],
[221,31,"UBA5","Anirudh Singh","India","Bat",30,"Uncapped",0],
[222,31,"UBA5","Anmol Sharma","India","Bat",30,"Uncapped",0],
[223,31,"UBA5","Matthew de Villiers","South Africa","Bat",30,"Uncapped",0],
[224,31,"UBA5","Musaif Ajaz","India","Bat",30,"Uncapped",0],
[225,31,"UBA5","Rahul Raj Namala","India","Bat",30,"Uncapped",0],
[226,32,"UAL5","Atharva Ankolekar","India","AR",30,"Uncapped",0],
[227,32,"UAL5","Daksh Kamra","India","AR",30,"Uncapped",0],
[228,32,"UAL5","Dev Lakra","India","AR",30,"Uncapped",0],
[229,32,"UAL5","Eden Apple Tom","India","AR",30,"Uncapped",0],
[230,32,"UAL5","Jordan Thompson","England","AR",50,"Uncapped",0],
[231,32,"UAL5","Madhav Singh Pathania","India","AR",30,"Uncapped",0],
[232,32,"UAL5","Sairaj Patil","India","AR",30,"Uncapped",0],
[233,32,"UAL5","Swapnil Singh","India","AR",30,"Uncapped",14],
[234,33,"UFA5","Divansh Rawat","India","Pace",50,"Uncapped",0],
[235,33,"UFA5","Ganesh Suthar","India","Pace",30,"Uncapped",0],
[236,33,"UFA5","Jitender Rana","India","Pace",30,"Uncapped",0],
[237,33,"UFA5","Lalit Yadav","India","Pace",30,"Uncapped",0],
[238,33,"UFA5","Manit Jasrotia","India","Pace",30,"Uncapped",0],
[239,33,"UFA5","Parush Mandal","India","Pace",30,"Uncapped",0],
[240,34,"UBA6","Dheeraj Kumar","India","Bat",30,"Uncapped",0],
[241,34,"UBA6","S Sooraj Varma","India","Bat",30,"Uncapped",0],
[242,34,"UBA6","Shubham Khajuria","India","Bat",30,"Uncapped",0],
[243,34,"UBA6","Sumeir Zaveri","India","Bat",30,"Uncapped",0],
[244,34,"UBA6","Yash Bhatia","India","Bat",30,"Uncapped",0],
[289,34,"UBA6","Swastik Chhikara","India","Bat",30,"Uncapped",0],
[291,34,"UBA6","Abhinav Tejrana","India","Bat",30,"Uncapped",0],
[299,34,"UBA6","Joshua Brown","Australia","Bat",40,"Uncapped",0],
[245,35,"UAL6","Aman Khan","India","AR",30,"Uncapped",12],
[246,35,"UAL6","Atit Sheth","India","AR",30,"Uncapped",0],
[247,35,"UAL6","Chiragvir Dhindsa","India","AR",30,"Uncapped",0],
[248,35,"UAL6","Hrithik Shokeen","India","AR",30,"Uncapped",13],
[249,35,"UAL6","Mayank Rawat","India","AR",30,"Uncapped",1],
[250,35,"UAL6","Praveen Dubey","India","AR",30,"Uncapped",5],
[251,35,"UAL6","Tanush Kotian","India","AR",30,"Uncapped",1],
[252,35,"UAL6","Yuvraj Chaudhary","India","AR",30,"Uncapped",0],
[253,36,"UFA6","Ajay Yadav","India","Pace",30,"Uncapped",0],
[254,36,"UFA6","Gideon Peters","South Africa","Pace",30,"Uncapped",0],
[255,36,"UFA6","Harsh Tanna","India","Pace",30,"Uncapped",0],
[256,36,"UFA6","Irfan Umair","India","Pace",30,"Uncapped",0],
[257,36,"UFA6","Sayed Irfan Aftab","India","Pace",30,"Uncapped",0],
[258,36,"UFA6","Sunil Kumar","India","Pace",30,"Uncapped",0],
[292,36,"UFA6","Navdeep Saini","India","Pace",50,"Uncapped",34],
[259,37,"UAL7","Divyansh Joshi","India","AR",30,"Uncapped",0],
[260,37,"UAL7","Kartik Siddhu","India","AR",30,"Uncapped",0],
[261,37,"UAL7","R Rajkumar","India","AR",30,"Uncapped",0],
[262,37,"UAL7","Rajandeep Singh","India","AR",30,"Uncapped",0],
[263,37,"UAL7","Sammar Gajjar","India","AR",30,"Uncapped",0],
[264,37,"UAL7","Shubhang Hegde","India","AR",30,"Uncapped",0],
[265,37,"UAL7","Vanshaj Sharma","India","AR",30,"Uncapped",0],
[266,37,"UAL7","Yash Dabas","India","AR",30,"Uncapped",0],
[267,38,"UAL8","Amshi de Silva","USA","AR",40,"Associate",0],
[268,38,"UAL8","Aryan Pandey","India","AR",30,"Uncapped",0],
[269,38,"UAL8","Ashwanth Valthapa","India","AR",30,"Uncapped",0],
[270,38,"UAL8","Harsh Tyagi","India","AR",30,"Uncapped",0],
[271,38,"UAL8","Luckyraj Vaghela","India","AR",30,"Uncapped",0],
[272,38,"UAL8","Mopada Ravikiran","India","AR",30,"Uncapped",0],
[273,38,"UAL8","Rohit Kumar","India","AR",30,"Uncapped",0],
[274,38,"UAL8","Yash Rathod","India","AR",30,"Uncapped",0],
[275,39,"UAL9","Ankit Dabas","India","AR",30,"Uncapped",0],
[276,39,"UAL9","Irfan ul-Haq","India","AR",30,"Uncapped",0],
[277,39,"UAL9","Jitender Pal","India","AR",30,"Uncapped",0],
[278,39,"UAL9","Jonty Sidhu","India","AR",30,"Uncapped",0],
[279,39,"UAL9","Pavan Shankar","India","AR",30,"Uncapped",0],
[280,39,"UAL9","Rohan Rana","India","AR",30,"Uncapped",0],
[281,39,"UAL9","Siddhant Bansal","India","AR",30,"Uncapped",0],
[282,39,"UAL9","Sumit Sharma","India","AR",30,"Uncapped",0],
[290,39,"UAL9","Utkarsh Singh","India","AR",30,"Uncapped",0],
[293,39,"UAL9","Ajay Kookana","India","AR",30,"Uncapped",0],
[284,40,"BA2","Shamim Hossain","Bangladesh","Bat",75,"Capped",0],
[295,40,"BA2","Jordan Hermann","South Africa","Bat",75,"Capped",0],
[296,40,"BA2","Tim Robinson","New Zealand","Bat",75,"Capped",0],
[1,40,"BA2","Bevon Jacobs","New Zealand","Bat",200,"Capped",0],
[2,40,"BA2","Daryl Mitchell","New Zealand","Bat",200,"Capped",15],
[5,40,"BA2","Pathum Nissanka","Sri Lanka","Bat",75,"Capped",10],
[300,40,"BA2","Pavan Rathnayake","Sri Lanka","Bat",75,"Capped",0],
[301,40,"BA2","Tawhid Hridoy","Bangladesh","Bat",75,"Capped",0]
];
const POOL=ROSTER.map(([serial,group,setCode,name,country,role,lakh,status,iplApps],id)=>({
 id,serial,set:group-1,setCode,name,cty:country,role,os:country!=='India',base:lakh/100,status,
 // Internal scouting estimate, not an official IPL rating.
 rt:Math.min(10,(status==='Capped'?6.2:status==='Associate'?5.2:5.25)+Math.min(2,iplApps/40)+Math.min(1.8,lakh/115))
}));
const SETS=[];
const ROLEN={Bat:'Batter',AR:'All-rounder',WK:'Wicketkeeper',Pace:'Fast bowler',Spin:'Spinner',General:'Retained player'};
const GROUP_ROLE={BA:'Bat',AL:'AR',WK:'WK',FA:'Pace',SP:'Spin'};
for(const p of POOL) {
 const family=p.setCode.replace(/^U/,'').replace(/\d+$/,'');
 SETS[p.set]??=(p.setCode.startsWith('U')?'Uncapped ':'')+(ROLEN[GROUP_ROLE[family]]||'Players')+' · '+p.setCode;
}

const SHORTLIST_COUNT=POOL.length;
const RETENTIONS_SOURCE='https://www.iplt20.com/news/article/tata-ipl-2027-player-retentions-announced';
// Official November retention snapshot; the fantasy reserve price is a game rule.
const RETAINED=[
["Akeal Hosein","CSK",true],
["Anshul Kamboj","CSK",false],
["Ayush Mhatre","CSK",false],
["Dewald Brevis","CSK",true],
["Gurjapneet Singh","CSK",false],
["Jack Edwards","CSK",true],
["Jamie Overton","CSK",true],
["Kartik Sharma","CSK",false],
["Liam Livingstone","CSK",true],
["Mukesh Choudhary","CSK",false],
["Noor Ahmad","CSK",true],
["Rahul Chahar","CSK",false],
["Ramakrishna Ghosh","CSK",false],
["Ruturaj Gaikwad","CSK",false],
["Sanju Samson","CSK",false],
["Sarfaraz Khan","CSK",false],
["Shivam Dube","CSK",false],
["Shreyas Gopal","CSK",false],
["Urvil Patel","CSK",false],
["Ashutosh Sharma","DC",false],
["Auqib Dar","DC",false],
["Axar Patel","DC",false],
["David Miller","DC",true],
["KL Rahul","DC",false],
["Kyle Jamieson","DC",true],
["Lungisani Ngidi","DC",true],
["Madhav Tiwari","DC",false],
["Mukesh Kumar","DC",false],
["Prithvi Shaw","DC",false],
["Rishabh Pant","DC",false],
["Sameer Rizvi","DC",false],
["Tripurana Vijay","DC",false],
["Tristan Stubbs","DC",true],
["Vipraj Nigam","DC",false],
["Zeeshan Ansari","DC",false],
["Anuj Rawat","GT",false],
["Ashok Sharma","GT",false],
["Glenn Phillips","GT",true],
["Gurnoor Singh Brar","GT",false],
["Harshal Patel","GT",false],
["Jason Holder","GT",true],
["Jayant Yadav","GT",false],
["Jos Buttler","GT",true],
["Kagiso Rabada","GT",true],
["Kumar Kushagra","GT",false],
["Manav Suthar","GT",false],
["Mohammad Siraj","GT",false],
["Mohd. Arshad Khan","GT",false],
["Nishant Sindhu","GT",false],
["Prasidh Krishna","GT",false],
["R. Sai Kishore","GT",false],
["Rahul Tewatia","GT",false],
["Rashid Khan","GT",true],
["Sai Sudharsan","GT",false],
["Shubman Gill","GT",false],
["Tom Banton","GT",true],
["Washington Sundar","GT",false],
["Angkrish Raghuvanshi","KKR",false],
["Anukul Roy","KKR",false],
["Cameron Green","KKR",true],
["Finn Allen","KKR",true],
["Harshit Rana","KKR",false],
["Kartik Tyagi","KKR",false],
["Manish Pandey","KKR",false],
["Prashant Solanki","KKR",false],
["Ramandeep Singh","KKR",false],
["Rinku Singh","KKR",false],
["Rovman Powell","KKR",true],
["Sarthak Ranjan","KKR",false],
["Saurabh Dubey","KKR",false],
["Sunil Narine","KKR",true],
["Tim Seifert","KKR",true],
["Vaibhav Arora","KKR",false],
["Varun Chakaravarthy","KKR",false],
["Abdul Samad","LSG",false],
["Aiden Markram","LSG",true],
["Akash Singh","LSG",false],
["Akshat Raghuwanshi","LSG",false],
["Arjun Tendulkar","LSG",false],
["Arshin Kulkarni","LSG",false],
["Ayush Badoni","LSG",false],
["Digvesh Rathi","LSG",false],
["Josh Inglis","LSG",true],
["Kuldeep Yadav","LSG",false],
["Mayank Yadav","LSG",false],
["Mitchell Marsh","LSG",true],
["Mohsin Khan","LSG",false],
["Mukul Choudhary","LSG",false],
["Nicholas Pooran","LSG",true],
["Prince Yadav","LSG",false],
["Sam Curran","LSG",true],
["Shahbaz Ahmed","LSG",false],
["Arshdeep Singh","MI",false],
["Ashwani Kumar","MI",false],
["Corbin Bosch","MI",true],
["Jasprit Bumrah","MI",false],
["Mitchell Santner","MI",true],
["Naman Dhir","MI",false],
["Quinton de Kock","MI",true],
["Raghu Sharma","MI",false],
["Raj Angad Bawa","MI",false],
["Rohit Sharma","MI",false],
["Ryan Rickelton","MI",true],
["Shardul Thakur","MI",false],
["Sherfane Rutherford","MI",true],
["Suryakumar Yadav","MI",false],
["Tilak Varma","MI",false],
["Will Jacks","MI",true],
["Azmatullah Omarzai","PBKS",true],
["Ben Dwarshuis","PBKS",true],
["Cooper Connolly","PBKS",true],
["Hardik Pandya","PBKS",false],
["Harnoor Pannu","PBKS",false],
["Harpreet Brar","PBKS",false],
["Marco Jansen","PBKS",true],
["Marcus Stoinis","PBKS",true],
["Musheer Khan","PBKS",false],
["Prabhsimran Singh","PBKS",false],
["Priyansh Arya","PBKS",false],
["Shashank Singh","PBKS",false],
["Shreyas Iyer","PBKS",false],
["Suryansh Shedge","PBKS",false],
["Vishnu Vinod","PBKS",false],
["Vyshak Vijaykumar","PBKS",false],
["Xavier Bartlett","PBKS",true],
["Yash Thakur","PBKS",false],
["Yuzvendra Chahal","PBKS",false],
["Aman Rao Perala","RR",false],
["Brijesh Sharma","RR",false],
["Dasun Shanaka","RR",true],
["Dhruv Jurel","RR",false],
["Donovan Ferreira","RR",true],
["Jofra Archer","RR",true],
["Lhuan-dre Pretorius","RR",true],
["Manimaran Siddharth","RR",false],
["Mohammed Shami","RR",false],
["Nandre Burger","RR",true],
["Ravi Bishnoi","RR",false],
["Ravindra Jadeja","RR",false],
["Riyan Parag","RR",false],
["Sandeep Sharma","RR",false],
["Shubham Dubey","RR",false],
["Sushant Mishra","RR",false],
["Vaibhav Sooryavanshi","RR",false],
["Yash Raj Punja","RR",false],
["Yashasvi Jaiswal","RR",false],
["Abhinandan Singh","RCB",false],
["Bhuvneshwar Kumar","RCB",false],
["Devdutt Padikkal","RCB",false],
["Jacob Duffy","RCB",true],
["Jitesh Sharma","RCB",false],
["Jordan Cox","RCB",true],
["Josh Hazlewood","RCB",true],
["Kanishk Chouhan","RCB",false],
["Krunal Pandya","RCB",false],
["Nuwan Thushara","RCB",true],
["Phil Salt","RCB",true],
["Rajat Patidar","RCB",false],
["Rasikh Dar","RCB",false],
["Romario Shepherd","RCB",true],
["Suyash Sharma","RCB",false],
["Tim David","RCB",true],
["Venkatesh Iyer","RCB",false],
["Vicky Ostwal","RCB",false],
["Virat Kohli","RCB",false],
["Yash Dayal","RCB",false],
["Abhishek Sharma","SRH",false],
["Aniket Verma","SRH",false],
["Brydon Carse","SRH",true],
["Eshan Malinga","SRH",true],
["Harsh Dubey","SRH",false],
["Heinrich Klaasen","SRH",true],
["Ishan Kishan","SRH",false],
["Khaleel Ahmed","SRH",false],
["Krains Fuletra","SRH",false],
["Nathan Ellis","SRH",true],
["Nitish Kumar Reddy","SRH",false],
["Pat Cummins","SRH",true],
["Praful Hinge","SRH",false],
["Sakib Hussain","SRH",false],
["Salil Arora","SRH",false],
["Shivang Kumar","SRH",false],
["Smaran Ravichandran","SRH",false],
["T. Natarajan","SRH",false]
];
const STAR_ROLES={'Virat Kohli':'Bat','Rohit Sharma':'Bat','Shubman Gill':'Bat','Yashasvi Jaiswal':'Bat','Ruturaj Gaikwad':'Bat','Jasprit Bumrah':'Pace','Arshdeep Singh':'Pace','Suryakumar Yadav':'Bat','Rishabh Pant':'WK','Sanju Samson':'WK','KL Rahul':'WK','Hardik Pandya':'AR','Ravindra Jadeja':'AR','Pat Cummins':'Pace','Rashid Khan':'Spin','Sunil Narine':'AR'};
const marqueeOrder=Object.keys(STAR_ROLES);
const FANTASY_SET=SETS.length;
SETS[FANTASY_SET]='Fantasy · retained players';
for(const [name,franchise,overseas] of RETAINED){
 POOL.push({id:POOL.length,set:FANTASY_SET,name,franchise,cty:overseas?'Overseas':'India',os:overseas,role:STAR_ROLES[name]||'General',retained:true,base:2,status:'Retained',rt:STAR_ROLES[name]?8.8:6.8});
}
function fantasyQueue(){
 const retained=POOL.slice(SHORTLIST_COUNT),stars=marqueeOrder.map(name=>retained.find(p=>p.name===name)).filter(Boolean);
 const known=new Set(stars.map(p=>p.id));
 return [...stars,...retained.filter(p=>!known.has(p.id)),...POOL.slice(0,SHORTLIST_COUNT)].map(p=>p.id);
}
const PHOTOS=new Set(["adilrashid", "akashdeep", "benstokes", "camerongreen", "davidmiller", "fafduplessis", "geraldcoetzee", "glennmaxwell", "jacobduffy", "jakefrasermcgurk", "jamiesmith", "jaspritbumrah", "jonnybairstow", "joshinglis", "karnsharma", "maheeshtheekshana", "mayankagarwal", "mujeeburrahman", "mustafizurrahman", "prithvishaw", "quintondekock", "rachinravindra", "rohitsharma", "shaihope", "umeshyadav", "venkateshiyer", "viratkohli", "waninduhasaranga"]);
const pkey=n=>n.normalize('NFKD').toLowerCase().replace(/[^a-z]/g,'');
const photo=p=>PHOTOS.has(pkey(p.name))?'img/'+pkey(p.name)+'.jpg':null;
const inits=n=>n.split(' ').map(w=>w[0]).slice(0,2).join('');
const IMGC={};function loadImg(p,cb){const u=photo(p);if(!u)return cb(null);if(IMGC[u])return IMGC[u].complete?cb(IMGC[u]):IMGC[u].addEventListener('load',()=>cb(IMGC[u]));const i=new Image();IMGC[u]=i;i.onload=()=>cb(i);i.onerror=()=>cb(null);i.src=u;}
function avatar(p,cls,loading='eager'){const u=photo(p);return u?`<div class="av ${cls||''}"><img src="${u}" loading="${loading}" decoding="async" alt=""></div>`:`<div class="av mono ${cls||''}"><span>${inits(p.name)}</span></div>`;}
const CFG0={purse:50,squad:8,os:3,timer:12,ai:false,fantasy:false};
const QUICK_SOLO={team:'CSK',purse:25,squad:5,os:2,timer:8};
const QUICK_NAMES=["Mayank Agarwal", "Ben Stokes", "Shai Hope", "Rachin Ravindra", "Akash Deep", "Maheesh Theekshana", "Mujeeb Ur Rahman", "Umesh Yadav"];
const CF=()=>(G&&G.cfg)||CFG0;

/* ---------- STYLE ---------- */
const css=`
:root{--gold:#E9C46A;--gold2:#ffdf8a;--bg:#05070d;--glass:rgba(14,18,30,.62);--line:rgba(255,255,255,.09);--txt:#eef1f7;--mut:#8b93a7}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;background:var(--bg);color:var(--txt);font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;overflow:hidden;overscroll-behavior:none}
#gl{position:fixed;inset:0;z-index:0}
#ui{position:fixed;inset:0;z-index:2;display:flex;flex-direction:column;pointer-events:none}
#ui>*{pointer-events:auto}
.scr{position:fixed;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:24px;background:radial-gradient(120% 80% at 50% 0%,rgba(233,196,106,.14),transparent 60%),rgba(3,5,10,.72);backdrop-filter:blur(6px);overflow-y:auto}
.scr>:first-child{margin-top:auto}.scr>:last-child{margin-bottom:auto}.logo{font-weight:900;letter-spacing:-.02em;font-size:clamp(34px,10vw,60px);line-height:.95;text-align:center;background:linear-gradient(180deg,#fff,var(--gold) 70%,#b8862b);-webkit-background-clip:text;background-clip:text;color:transparent;}
.sub{color:var(--mut);font-size:13px;letter-spacing:.28em;text-transform:uppercase;margin:10px 0 26px;text-align:center}
.card{width:min(420px,100%);background:var(--glass);border:1px solid var(--line);border-radius:22px;padding:18px;backdrop-filter:blur(14px);box-shadow:0 30px 80px rgba(0,0,0,.5)}
.inp{width:100%;background:rgba(255,255,255,.05);border:1px solid var(--line);color:var(--txt);border-radius:14px;padding:14px 16px;font-size:16px;outline:none;margin-bottom:12px}
.inp:focus{border-color:var(--gold)}
.btn{appearance:none;border:0;border-radius:14px;padding:14px 18px;font-weight:800;font-size:15px;cursor:pointer;color:#1a1204;background:linear-gradient(180deg,var(--gold2),var(--gold) 55%,#c99a3a);box-shadow:0 8px 30px rgba(233,196,106,.3),inset 0 1px 0 rgba(255,255,255,.6);transition:transform .12s,filter .2s;width:100%}
.btn:active{transform:scale(.97)}
.btn.ghost{background:rgba(255,255,255,.06);color:var(--txt);box-shadow:inset 0 0 0 1px var(--line)}
.btn:disabled{filter:grayscale(1) brightness(.5);cursor:not-allowed}
.row{display:flex;gap:10px}.row>*{flex:1}
.or{display:flex;align-items:center;gap:10px;color:var(--mut);font-size:12px;margin:14px 0}.or:before,.or:after{content:'';flex:1;height:1px;background:var(--line)}
.code{font:900 40px/1 ui-monospace,Menlo,monospace;letter-spacing:.25em;text-align:center;color:var(--gold);margin:6px 0 4px}
.grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:12px 0}
.tm{aspect-ratio:1;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;font-size:13px;cursor:pointer;position:relative;border:2px solid transparent;transition:transform .15s}
.tm small{font-weight:600;font-size:9px;opacity:.85;max-width:90%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tm.me{border-color:#fff;transform:scale(1.06);box-shadow:0 0 24px rgba(255,255,255,.35)}
.tm.taken{opacity:.35;cursor:not-allowed}
.plist{display:flex;flex-direction:column;gap:6px;margin:8px 0 14px;max-height:30vh;overflow:auto}
.pl{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.04);font-size:14px}
.chip{font-size:11px;font-weight:800;padding:3px 8px;border-radius:999px}
.mut{color:var(--mut);font-size:12px}
.err{color:#ff7b7b;font-size:13px;min-height:18px;text-align:center}
/* HUD */
.top{display:flex;justify-content:space-between;align-items:center;padding:calc(10px + env(safe-area-inset-top)) 14px 8px;gap:8px}
.pill{color:var(--txt);font-family:inherit;background:var(--glass);border:1px solid var(--line);backdrop-filter:blur(12px);border-radius:999px;padding:8px 12px;font-size:12px;font-weight:700;display:flex;align-items:center;gap:8px;white-space:nowrap}
.dot{width:8px;height:8px;border-radius:50%;background:#ff4d4d;box-shadow:0 0 10px #ff4d4d;animation:bl 1.2s infinite}
@keyframes bl{50%{opacity:.3}}
.auc{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);padding:2px 14px;min-height:16px;}
.mid{flex:1}
.bidbox{margin:0 12px;background:linear-gradient(180deg,rgba(10,14,24,.55),rgba(6,8,14,.88));border:1px solid var(--line);border-radius:24px;padding:14px;backdrop-filter:blur(16px);box-shadow:0 -10px 60px rgba(0,0,0,.6)}
.pinfo{display:flex;justify-content:space-between;align-items:flex-end;gap:10px}
.pname{font-weight:900;font-size:clamp(20px,6vw,28px);letter-spacing:-.02em;line-height:1.05}
.pmeta{color:var(--mut);font-size:12px;margin-top:4px}
.ring{width:58px;height:58px;flex:none;position:relative}
.ring svg{transform:rotate(-90deg)}
.ring b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 20px ui-monospace,monospace}
.cur{display:flex;align-items:center;gap:12px;margin:12px 0;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.04);transition:background .3s}
.badge{width:46px;height:46px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:12px;flex:none;box-shadow:0 6px 20px rgba(0,0,0,.4)}
.amt{font:900 clamp(28px,9vw,40px)/1 ui-monospace,Menlo,monospace;color:var(--gold);letter-spacing:-.02em}
.amt{transform-origin:left center}.amt.pop{animation:pop .35s}
@keyframes pop{0%{transform:scale(1.25);color:#fff}100%{transform:scale(1)}}
.lbl{font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.14em}
.bigbid{font-size:19px;padding:17px;border-radius:18px;position:relative;overflow:hidden}

@keyframes sh{60%,100%{transform:translateX(100%)}}
.subrow{display:flex;gap:8px;margin-top:8px}
.subrow .btn{padding:10px;font-size:13px}
.strip{display:flex;gap:6px;overflow-x:auto;padding:10px 12px calc(10px + env(safe-area-inset-bottom));scrollbar-width:none}
.strip::-webkit-scrollbar{display:none}
.ts{flex:none;min-width:64px;padding:7px 8px;border-radius:12px;background:var(--glass);border:1px solid var(--line);text-align:center;font-size:11px;backdrop-filter:blur(10px);transition:transform .2s,box-shadow .2s}
.ts b{display:block;font-size:12px}.ts.hi{transform:translateY(-4px);box-shadow:0 0 0 2px var(--gold),0 8px 24px rgba(233,196,106,.4)}
.ts.mine{outline:1px dashed rgba(255,255,255,.5)}
.ts .h{font-size:9px;color:var(--mut)}
.toast{position:fixed;left:50%;top:22%;transform:translate(-50%,-50%) scale(.6);z-index:8;font-weight:900;font-size:clamp(46px,16vw,96px);letter-spacing:-.03em;opacity:0;pointer-events:none;text-align:center;line-height:.9}
.toast.go{animation:tst 2.6s cubic-bezier(.2,.9,.2,1) forwards}
@keyframes tst{0%{opacity:0;transform:translate(-50%,-50%) scale(2.2)}12%{opacity:1;transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-60%) scale(.95)}}
.toast small{display:block;font-size:.24em;letter-spacing:.1em;margin-top:10px;font-weight:800}
.flash{position:fixed;inset:0;z-index:7;pointer-events:none;opacity:0}
.flash.go{animation:fl .7s}
@keyframes fl{0%{opacity:.55}100%{opacity:0}}
.sheet{position:fixed;left:0;right:0;bottom:0;z-index:9;max-height:78vh;background:rgba(8,10,18,.96);border-top:1px solid var(--line);border-radius:24px 24px 0 0;transform:translateY(105%);transition:transform .35s cubic-bezier(.2,.9,.2,1);overflow:auto;padding:16px 16px calc(20px + env(safe-area-inset-bottom))}
.sheet.open{transform:none}
.sheet h3{margin:4px 0 12px}
.trow{padding:10px 0;border-bottom:1px solid var(--line)}
.trow .h{display:flex;justify-content:space-between;align-items:center;font-weight:800}
.trow .sq{font-size:12px;color:var(--mut);margin-top:4px}
.feed{position:fixed;right:10px;top:calc(150px + env(safe-area-inset-top));z-index:3;display:flex;flex-direction:column;gap:6px;align-items:flex-end;pointer-events:none;max-width:60vw}
.fi{background:var(--glass);border:1px solid var(--line);backdrop-filter:blur(10px);border-radius:12px;padding:6px 10px;font-size:12px;font-weight:700;animation:fin .3s;display:flex;gap:6px;align-items:center}
@keyframes fin{from{opacity:0;transform:translateX(20px)}}
.res{width:min(520px,100%)}
.stat{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line);font-size:14px}
.foot{color:#5c6378;font-size:10px;text-align:center;margin-top:16px}
.tlist{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 14px}
.tc{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;background:rgba(255,255,255,.04);border:1.5px solid var(--line);cursor:pointer;transition:transform .15s,border-color .2s,background .2s;text-align:left}
.tc .lg{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:11px;flex:none}
.tc .nm{font-size:12px;font-weight:700;line-height:1.15}.tc .ow{font-size:11px;color:var(--mut);margin-top:2px}
.tc.me{border-color:var(--gold);background:rgba(233,196,106,.1)}.tc.taken{opacity:.4;pointer-events:none}.tc:active{transform:scale(.97)}
.opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0 14px}
.opt{background:rgba(255,255,255,.04);border:1px solid var(--line);border-radius:12px;padding:8px 10px}
.opt label{display:block;font-size:10px;color:var(--mut);text-transform:uppercase;letter-spacing:.12em;margin-bottom:6px}
.seg{display:flex;gap:4px}.seg button{flex:1;border:0;border-radius:8px;padding:7px 0;font-weight:800;font-size:12px;background:rgba(255,255,255,.06);color:var(--txt);cursor:pointer;font-family:inherit}
.seg button.on{background:var(--gold);color:#1a1204}.seg button:disabled{opacity:.6;cursor:default}
.comm{margin:6px 12px 0;display:flex;gap:8px;align-items:flex-start;font-size:13px;line-height:1.35;background:rgba(0,0,0,.45);border:1px solid var(--line);border-radius:14px;padding:8px 10px;backdrop-filter:blur(10px);min-height:38px}
.comm .mic{flex:none;font-size:10px;font-weight:900;color:#05070d;background:var(--gold);border-radius:6px;padding:2px 5px;margin-top:2px}
.comm span.t{animation:fin .35s}
.reacts{display:flex;gap:6px;justify-content:center;margin-top:8px}
.reacts button{flex:1;border:0;background:rgba(255,255,255,.06);border-radius:10px;padding:6px 0;font-size:18px;cursor:pointer}
.reacts button:active{transform:scale(.9)}
.fly{position:fixed;z-index:6;font-size:34px;pointer-events:none;animation:fly 2.2s ease-out forwards}
@keyframes fly{0%{transform:translateY(0) scale(.6);opacity:0}15%{opacity:1;transform:translateY(-30px) scale(1.15)}100%{transform:translateY(-55vh) scale(.9) rotate(var(--r));opacity:0}}
.paused{position:fixed;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:28px;letter-spacing:.2em;background:rgba(0,0,0,.45);pointer-events:none}
.wch{margin-top:2px}.wlog{max-height:118px;overflow:auto;font-size:13px;line-height:1.35;padding:6px 2px 8px;display:flex;flex-direction:column;gap:4px}
.wm{animation:fin .3s}.wm b{color:var(--gold);margin-right:4px}
.intro{position:fixed;inset:0;z-index:7;display:flex;align-items:center;justify-content:center;pointer-events:none}
.intro .ib{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(10,14,26,.82),rgba(3,4,8,.94));backdrop-filter:blur(6px);animation:ifade .35s ease-out}
.intro .iw{position:relative;text-align:center;padding:0 24px;width:100%}
.intro .iw:before{content:'';position:absolute;left:-10%;right:-10%;top:50%;height:2px;background:linear-gradient(90deg,transparent,var(--gold),transparent);animation:iline .6s ease-out both;opacity:.5}
.iset{font-size:12px;letter-spacing:.4em;text-transform:uppercase;color:var(--gold);animation:iup .45s .1s both}
.iname{font-size:clamp(34px,10vw,64px);font-weight:900;line-height:1.02;margin:10px 0 14px;letter-spacing:-.01em}
.iname span{display:inline-block;animation:ilet .5s cubic-bezier(.2,1.4,.4,1) both}
.ichips{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;animation:iup .45s .8s both}
.ichips span{font-size:12px;font-weight:700;padding:5px 10px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12)}
.irate{width:min(260px,70vw);height:6px;border-radius:9px;background:rgba(255,255,255,.08);margin:16px auto 10px;overflow:hidden}
.irate div{height:100%;background:linear-gradient(90deg,#c99a2e,var(--gold));transform-origin:left;animation:ibar .9s 1s cubic-bezier(.2,.8,.2,1) both;border-radius:9px}
.ibase{font-size:14px;color:var(--mut);animation:iup .45s 1.2s both}.ibase b{color:var(--txt);font-size:18px;margin-left:4px}
.intro.out{animation:iout .5s ease-in forwards}
@keyframes ifade{from{opacity:0}}@keyframes iup{from{opacity:0;transform:translateY(14px)}}@keyframes ilet{from{opacity:0;transform:translateY(40px) rotateX(70deg)}}
@keyframes ibar{from{transform:scaleX(0)}}@keyframes iline{from{transform:scaleX(0)}}@keyframes iout{to{opacity:0;transform:scale(1.06)}}
@media (prefers-reduced-motion:reduce){.intro *{animation:none!important}}

/* ===== v3 design ===== */
:root{--gold:#F5C542;--bg:#09090B;--glass:rgba(18,18,22,.78);--line:rgba(255,255,255,.08);--txt:#F4F4F5;--mut:#9A9AA3;--surf:#131316;--surf2:#1B1B20}
html,body{font-family:Inter,system-ui,-apple-system,Roboto,sans-serif;font-feature-settings:'tnum' 1,'ss01' 1}
.scr{background:rgba(9,9,11,.94);backdrop-filter:blur(18px);padding:20px 18px}
.scr.home{background:var(--bg);padding:0;align-items:stretch}.scr>*{flex:none}
.hwrap{width:min(460px,100%);margin:0 auto;padding:0 18px}
.brand{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--mut);margin:calc(28px + env(safe-area-inset-top)) 0 18px;padding:6px 12px 6px 8px;border:1px solid var(--line);border-radius:99px}
.bdot{width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 4px rgba(34,197,94,.15)}
.hero{font-size:clamp(36px,10.5vw,56px);line-height:1.02;letter-spacing:-.035em;font-weight:800;margin:0}
.rot{display:inline-block;height:1.1em;overflow:hidden;vertical-align:bottom;position:relative}
.rot span{display:block;font-family:'Instrument Serif',Georgia,serif;font-style:italic;font-weight:400;letter-spacing:-.01em;color:var(--gold);animation:rot 10s infinite;height:1.1em}
@keyframes rot{0%,20%{transform:translateY(0)}25%,45%{transform:translateY(-100%)}50%,70%{transform:translateY(-200%)}75%,95%{transform:translateY(-300%)}100%{transform:translateY(0)}}
.lede{color:var(--mut);font-size:15px;line-height:1.5;margin:14px 0 22px;max-width:36ch}
.marq{overflow:hidden;padding:4px 0 22px;-webkit-mask:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
.mtrack{display:flex;gap:10px;width:max-content;animation:mq 26s linear infinite}
.mq{width:58px;height:58px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;flex:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
@keyframes mq{to{transform:translateX(-50%)}}
.stats{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--line);border-radius:16px;margin-bottom:14px;overflow:hidden}
.stats div{padding:12px 10px;text-align:center}.stats div+div{border-left:1px solid var(--line)}
.stats b{display:block;font-size:22px;font-weight:800;letter-spacing:-.02em}.stats span{font-size:11px;color:var(--mut)}
.card{background:var(--surf);border:1px solid var(--line);border-radius:20px;box-shadow:none;backdrop-filter:none;width:min(460px,100%)}
.fl{display:block;font-size:12px;font-weight:600;color:var(--mut);margin:0 0 6px 2px}
.inp{background:var(--surf2);border:1px solid transparent;border-radius:12px;font-family:inherit}
.inp:focus{border-color:rgba(255,255,255,.35)}
.codein{text-transform:uppercase;letter-spacing:.35em;text-align:center;font-weight:700}
.btn{background:#fff;color:#09090B;box-shadow:none;border-radius:12px;font-weight:700;font-family:inherit;letter-spacing:-.01em}
.btn.ghost{background:var(--surf2);color:var(--txt);box-shadow:none}
.btn:disabled{filter:none;opacity:.35}
.lnk{display:block;margin:14px auto 0;background:none;border:0;color:var(--mut);font:600 13px Inter,sans-serif;cursor:pointer}
.or{margin:16px 0 10px}
.foot{text-align:center;color:#6b6b74;font-size:12px;margin:18px 0 calc(24px + env(safe-area-inset-bottom))}
.code{font:800 44px/1 Inter,sans-serif;letter-spacing:.18em;color:var(--txt)}
.lbl{letter-spacing:.08em;font-weight:600}
.opt,.tc,.pl{background:var(--surf2);border-color:transparent}
.tc.me{background:var(--surf2);border-color:#fff}
.seg button{background:rgba(255,255,255,.05);font-family:inherit}.seg button.on{background:#fff;color:#09090B}
/* HUD */
.pill{background:rgba(9,9,11,.72);font-family:inherit}
.dot{background:#ef4444;box-shadow:none}
.auc{color:var(--mut);letter-spacing:.14em;font-weight:600}
.comm{background:rgba(9,9,11,.78);border-radius:14px}
.comm .mic{background:#ef4444;color:#fff}
.bidbox{background:rgba(13,13,16,.94);border-radius:26px;box-shadow:0 -20px 60px rgba(0,0,0,.55);backdrop-filter:blur(20px)}
.pname{font-weight:800;letter-spacing:-.03em}
.cur{background:var(--surf2);border-radius:16px}
.amt{font:800 clamp(30px,9.5vw,42px)/1 Inter,sans-serif;color:#fff;letter-spacing:-.03em}
.badge{border-radius:14px;box-shadow:none}
.bigbid{background:var(--gold);color:#09090B;font-size:18px;border-radius:16px}
.bigbid:disabled{background:var(--surf2);color:var(--mut);opacity:1}
.ring circle#rg{stroke:#fff}.ring b{font:800 20px Inter,sans-serif}
.ts{background:rgba(19,19,22,.9);border-radius:14px}.ts.hi{box-shadow:0 0 0 2px #fff}
.reacts button{background:var(--surf2);border-radius:12px}
.toast{font-family:Inter,sans-serif;font-weight:900}
.iname{font-weight:800;letter-spacing:-.04em}.iset{color:var(--gold);font-weight:700}
.irate div{background:var(--gold)}

.av{width:56px;height:56px;border-radius:16px;overflow:hidden;flex:none;background:#1f1f24;position:relative}
.av img{width:100%;height:100%;object-fit:cover;display:block}
.av.mono{display:flex;align-items:center;justify-content:center;background:linear-gradient(160deg,#2b2b33,#18181c)}
.av.mono span{font-weight:800;color:#e4e4e7;letter-spacing:-.02em}
.av.sm{width:54px;height:66px;border-radius:14px}.av.sm.mono span{font-size:20px}
.pinfo{align-items:center;gap:12px}
.av.xl{width:min(62vw,300px);height:min(77vw,375px);border-radius:28px;box-shadow:0 40px 80px rgba(0,0,0,.6)}.av.xl.mono span{font-size:96px}
.av.lg{width:150px;height:186px;border-radius:22px;margin:0 auto}.av.lg.mono span{font-size:56px}
.hero .rot{display:inline;height:auto;overflow:visible;font-family:inherit;font-style:normal;color:var(--gold)}
.hero{font-size:clamp(52px,16vw,84px);line-height:.92;letter-spacing:-.05em;font-weight:900}
.lede{margin:12px 0 24px}
.intro .ib{background:rgba(6,6,8,.9);backdrop-filter:blur(14px)}
.intro .iw{display:flex;flex-direction:column;align-items:center;gap:22px}
.intro .iw:before{display:none}
.iph{animation:iph .9s cubic-bezier(.16,1,.3,1) both}
@keyframes iph{from{opacity:0;transform:translateY(40px) scale(.92);filter:blur(8px)}}
.iph .av:after{content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.22) 50%,transparent 60%);transform:translateX(-120%);animation:glint 1.2s .7s ease-out forwards}
@keyframes glint{to{transform:translateX(120%)}}
.itx{text-align:center}
.iset{animation:iup .5s .25s both;font-size:11px;letter-spacing:.24em}
.iname{font-size:clamp(32px,9vw,52px);margin:8px 0 12px;animation:iup .6s .35s cubic-bezier(.16,1,.3,1) both}
.ichips{animation:iup .5s .5s both}
.ibase{display:flex;gap:10px;justify-content:center;align-items:baseline;margin-top:14px;animation:iup .5s .65s both}.ibase span{font-size:13px;color:var(--mut)}.ibase b{font-size:22px;margin:0}
.intro.out{animation:iout .55s cubic-bezier(.7,0,.84,0) forwards}
@keyframes iout{to{opacity:0;transform:translateY(-30px)}}
.sold{position:fixed;inset:0;z-index:7;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:center;pointer-events:none}
.sold .sw{position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,var(--tc) 0%,rgba(8,8,10,.96) 62%);opacity:0;animation:sw .8s ease-out forwards}
@keyframes sw{0%{opacity:1;clip-path:circle(0% at 50% 42%)}100%{opacity:1;clip-path:circle(120% at 50% 42%)}}

.sc{position:relative;text-align:center;animation:sc .7s cubic-bezier(.16,1,.3,1) both}
@keyframes sc{from{opacity:0;transform:scale(.85) translateY(30px)}}
.stamp{display:inline-block;margin:-26px 0 12px;position:relative;padding:6px 18px;border:3px solid #fff;border-radius:10px;font-weight:900;font-size:26px;letter-spacing:.2em;background:rgba(0,0,0,.35);transform:rotate(-6deg);animation:stamp .5s .35s cubic-bezier(.2,1.6,.4,1) both}
@keyframes stamp{from{opacity:0;transform:rotate(-6deg) scale(2.4)}}
.sn{font-size:30px;font-weight:800;letter-spacing:-.03em}
.st{display:flex;gap:8px;justify-content:center;align-items:center;font-weight:600;margin:8px 0 6px;font-size:14px}
.sa{font-size:44px;font-weight:900;letter-spacing:-.04em}
.sold.out{animation:iout .55s ease-in forwards}
.amt{font-variant-numeric:tabular-nums}
.bidbox{animation:bbin .6s cubic-bezier(.16,1,.3,1)}@keyframes bbin{from{transform:translateY(40px);opacity:0}}
.cur{transition:background .4s,transform .2s}.cur.bump{transform:scale(1.02)}
.bigbid:not(:disabled):active{transform:scale(.97);filter:brightness(.92)}
.ts{transition:transform .35s cubic-bezier(.16,1,.3,1),box-shadow .3s}
@media(min-width:900px){.bidbox{width:460px;margin:0 auto}.strip{justify-content:center}}
`;
document.head.appendChild(el('style',null,css));
document.body.innerHTML='<canvas id="gl"></canvas><div id="ui"></div><div class="flash" id="flash"></div><div class="toast" id="toast"></div><div class="feed" id="feed"></div><dialog class="sheet" id="sheet" aria-labelledby="roster-title"></dialog>';
const UI=$('#ui');
document.addEventListener('load',e=>{
 if(e.target.matches?.('.team-mark img'))e.target.parentElement.classList.add('loaded');
},true);

/* ---------- AUDIO ---------- */
let AC=null,soundOn=true,voiceOn=true,voiceStatus='';
const auctionAudio=window.createAuctionAudio?.({
 onStatus(status){
  voiceStatus=status.voiceAvailable?'':'Spoken commentary is unavailable on this device. Captions are still on.';
  const b=$('#vc');if(b){b.title=voiceStatus||(status.voiceName?'Dynamic commentary: '+status.voiceName:'Choose a voice or mute commentary'); if(voiceStatus&&voiceOn)feed(esc(voiceStatus));}
 }
});
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});return AC;}
function tone(f,d,type='sine',v=.15,slide){const a=ac();if(!a||!soundOn)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,a.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(slide,a.currentTime+d);g.gain.setValueAtTime(v,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+d);}
const SND={bid(){tone(880,.09,'triangle',.12);tone(1320,.12,'sine',.06);},tick(){tone(1000,.05,'square',.04);},gavel(){if(soundOn)auctionAudio?.cue('sold');},unsold(){if(soundOn)auctionAudio?.cue('unsold');},lot(){if(soundOn)auctionAudio?.cue('intro');}};

/* ---------- 3D ---------- */
let R,S,CAM,cardMesh,cardTex,cardCv,paddles={},gavel,parts,shake=0,clock;
function init3D(){
 if(!window.THREE){return;}
 const cv=$('#gl');
 R=new THREE.WebGLRenderer({canvas:cv,antialias:true});
 R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(innerWidth,innerHeight);
 R.outputEncoding=THREE.sRGBEncoding;
 S=new THREE.Scene();S.fog=new THREE.Fog(0x05070d,14,40);S.background=new THREE.Color(0x05070d);
 CAM=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,100);
 S.add(new THREE.AmbientLight(0x6070a0,.55));
 const spot=new THREE.SpotLight(0xffe2a8,2.2,40,.5,.5);spot.position.set(0,12,6);spot.target.position.set(0,1.5,0);S.add(spot,spot.target);
 const rim=new THREE.PointLight(0x3a6cff,1.2,30);rim.position.set(-8,6,-6);S.add(rim);
 const rim2=new THREE.PointLight(0xff3a6c,.8,30);rim2.position.set(8,5,-6);S.add(rim2);
 // floor with grid glow
 const fl=new THREE.Mesh(new THREE.CircleGeometry(30,64),new THREE.MeshStandardMaterial({color:0x0a0d16,roughness:.35,metalness:.6}));fl.rotation.x=-Math.PI/2;S.add(fl);
 const gr=new THREE.GridHelper(60,60,0x1d2540,0x111628);gr.position.y=.01;S.add(gr);
 // stage
 const st=new THREE.Mesh(new THREE.CylinderGeometry(4.2,4.6,.5,48),new THREE.MeshStandardMaterial({color:0x121726,metalness:.7,roughness:.3}));st.position.set(0,.25,-1);S.add(st);
 const ringM=new THREE.Mesh(new THREE.TorusGeometry(4.45,.04,8,96),new THREE.MeshBasicMaterial({color:0xF5C542}));ringM.rotation.x=Math.PI/2;ringM.position.set(0,.5,-1);S.add(ringM);
 // backdrop LED wall
 const wc=document.createElement('canvas');wc.width=1024;wc.height=256;const wx=wc.getContext('2d');
 const g=wx.createLinearGradient(0,0,1024,0);g.addColorStop(0,'#0c0c0f');g.addColorStop(.5,'#17171c');g.addColorStop(1,'#0c0c0f');wx.fillStyle=g;wx.fillRect(0,0,1024,256);
 wx.font='800 84px Inter,Arial';wx.textAlign='center';wx.fillStyle='#F4F4F5';wx.fillText('IPL AUCTION',512,148);wx.font='600 24px Inter,Arial';wx.fillStyle='#F5C542';wx.fillText('BIDDING HALL',512,200);
 for(let i=0;i<1024;i+=6){wx.fillStyle='rgba(0,0,0,.12)';wx.fillRect(i,0,2,256);}
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(16,4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(wc)}));wall.position.set(0,5.2,-8);S.add(wall);
 // podium
 const pod=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.3,.8),new THREE.MeshStandardMaterial({color:0x1b2133,metalness:.5,roughness:.35}));pod.position.set(2.6,1.15,-1.2);S.add(pod);
 const podT=new THREE.Mesh(new THREE.BoxGeometry(1.5,.08,.9),new THREE.MeshStandardMaterial({color:0xE9C46A,metalness:.9,roughness:.25}));podT.position.set(2.6,1.84,-1.2);S.add(podT);
 // gavel
 gavel=new THREE.Group();
 const hd=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.5,20),new THREE.MeshStandardMaterial({color:0x6b3b1d,roughness:.5}));hd.rotation.z=Math.PI/2;hd.position.set(0,.0,0);
 const hn=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.7,10),new THREE.MeshStandardMaterial({color:0x8a5530}));hn.position.set(0,0,.35);hn.rotation.x=Math.PI/2;
 gavel.add(hd,hn);gavel.position.set(2.6,2.25,-1.25);gavel.rotation.x=-.9;S.add(gavel);
 // card
 cardCv=document.createElement('canvas');cardCv.width=512;cardCv.height=720;cardTex=new THREE.CanvasTexture(cardCv);cardTex.encoding=THREE.sRGBEncoding;
 const cm=new THREE.MeshStandardMaterial({map:cardTex,metalness:.25,roughness:.4,emissive:0x222222,emissiveMap:cardTex});
 const back=new THREE.MeshStandardMaterial({color:0x1b2133,metalness:.8,roughness:.3});
 cardMesh=new THREE.Mesh(new THREE.BoxGeometry(2.1,2.95,.06),[back,back,back,back,cm,back]);cardMesh.position.set(0,2.7,-1);S.add(cardMesh);
 drawCard(null);
 // paddles arc
 TEAMS.forEach((t,i)=>{const a=Math.PI*(.12+.76*i/9);const x=-Math.cos(a)*6.4,z=Math.sin(a)*2.2+2.2;
  const grp=new THREE.Group();
  const stick=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.9,8),new THREE.MeshStandardMaterial({color:0x777777}));stick.position.y=.45;
  const pc=document.createElement('canvas');pc.width=128;pc.height=128;const px=pc.getContext('2d');px.fillStyle=t.col;px.beginPath();px.arc(64,64,62,0,7);px.fill();px.fillStyle=t.fg;px.font='900 '+(t.c.length>3?34:42)+'px Inter,Arial';px.textAlign='center';px.textBaseline='middle';px.fillText(t.c,64,66);
  const pm=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(pc),emissive:new THREE.Color(t.col),emissiveIntensity:.08,side:THREE.DoubleSide});
  const head=new THREE.Mesh(new THREE.CircleGeometry(.38,32),pm);head.position.y=1.15;
  grp.add(stick,head);grp.position.set(x,0,z);grp.lookAt(0,1,-1);grp.userData={up:0,m:pm,base:0};S.add(grp);paddles[t.c]=grp;});
 // particles
 const N=420,geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));
 parts={pts:new THREE.Points(geo,new THREE.PointsMaterial({color:0xffd36b,size:.09,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false})),v:new Float32Array(N*3),life:0,N};S.add(parts.pts);
 clock=new THREE.Clock();
 addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);CAM.aspect=innerWidth/innerHeight;CAM.updateProjectionMatrix();});
 loop();
}
let cardSpin=0,cardTarget=0,gavelT=0;
function drawCard(p,sold){
 if(!cardCv)return;const x=cardCv.getContext('2d'),W=512,H=720;
 const paint=img=>{
 x.fillStyle='#111114';x.fillRect(0,0,W,H);
 if(!p){x.fillStyle='#F5C542';x.textAlign='center';x.font='800 72px Inter,Arial';x.fillText('IPL',W/2,330);x.fillStyle='#fff';x.font='700 32px Inter,Arial';x.fillText('AUCTION',W/2,380);cardTex.needsUpdate=true;return;}
 if(img){const ih=520,iw=ih*img.width/img.height;x.drawImage(img,(W-iw)/2,0,iw,ih);}
 else{const g=x.createLinearGradient(0,0,0,520);g.addColorStop(0,'#2a2a31');g.addColorStop(1,'#16161a');x.fillStyle=g;x.fillRect(0,0,W,520);x.fillStyle='rgba(255,255,255,.9)';x.textAlign='center';x.font='800 170px Inter,Arial';x.fillText(inits(p.name),W/2,330);}
 const f=x.createLinearGradient(0,300,0,560);f.addColorStop(0,'rgba(17,17,20,0)');f.addColorStop(1,'#111114');x.fillStyle=f;x.fillRect(0,300,W,260);
 x.textAlign='left';x.fillStyle='#F5C542';x.font='700 22px Inter,Arial';x.fillText(SETS[p.set].toUpperCase(),36,48);
 x.fillStyle='#fff';let fs=54;x.font=`800 ${fs}px Inter,Arial`;while(x.measureText(p.name).width>W-72&&fs>30){fs-=2;x.font=`800 ${fs}px Inter,Arial`;}x.fillText(p.name,36,560);
 x.fillStyle='#a1a1aa';x.font='600 26px Inter,Arial';x.fillText(ROLEN[p.role]+' · '+(CTY[p.cty]||p.cty),36,602);
 x.fillStyle='rgba(255,255,255,.12)';x.fillRect(36,632,W-72,2);
 x.fillStyle='#a1a1aa';x.font='600 22px Inter,Arial';x.fillText(sold?'SOLD FOR':'BASE PRICE',36,680);
 x.textAlign='right';x.fillStyle=sold?'#F5C542':'#fff';x.font='800 36px Inter,Arial';x.fillText(fmt(sold||p.base),W-36,684);
 x.strokeStyle='rgba(255,255,255,.14)';x.lineWidth=4;x.strokeRect(2,2,W-4,H-4);
 cardTex.needsUpdate=true;};
 paint(null);if(p)loadImg(p,img=>{if(img&&G.lot===p||img&&sold)paint(img);});
}
function burst(col){if(!parts)return;const p=parts.pts.geometry.attributes.position.array;for(let i=0;i<parts.N;i++){p[i*3]=0;p[i*3+1]=2.7;p[i*3+2]=-.9;const a=Math.random()*6.28,b=Math.random()*3.14,s=rnd(.04,.16);parts.v[i*3]=Math.cos(a)*Math.sin(b)*s;parts.v[i*3+1]=Math.cos(b)*s+.05;parts.v[i*3+2]=Math.sin(a)*Math.sin(b)*s;}parts.pts.material.color.set(col||0xffd36b);parts.life=1;}
function loop(){
 requestAnimationFrame(loop);if(document.hidden||G?.phase!=='auction')return;const t=clock.getElapsedTime();
 const cx=Math.sin(t*.15)*1.4,cy=4.2+Math.sin(t*.21)*.25;
 const por=innerWidth<innerHeight;CAM.position.set(cx*(por?.6:1)+(Math.random()-.5)*shake,(por?3.2:cy)+(Math.random()-.5)*shake,por?11.5:9.5);CAM.lookAt(0,por?1.15:2.4,-1);shake*=.9;
 cardSpin+=(cardTarget-cardSpin)*.08;cardMesh.rotation.y=cardSpin+Math.sin(t*.8)*.12;cardMesh.position.y=2.7+Math.sin(t*1.3)*.06;
 if(gavelT>0){gavelT-=.04;gavel.rotation.x=-.9+Math.sin(Math.min(1,(1-gavelT)*2.2)*Math.PI)*1.0;}
 for(const c in paddles){const p=paddles[c];p.userData.up+=(p.userData.base-p.userData.up)*.15;p.position.y=p.userData.up;p.userData.m.emissiveIntensity=.08+p.userData.up*1.2;p.userData.base*=.96;}
 if(parts.life>0){parts.life-=.012;const p=parts.pts.geometry.attributes.position.array;for(let i=0;i<parts.N*3;i++){p[i]+=parts.v[i];if(i%3===1)parts.v[i]-=.002;}parts.pts.geometry.attributes.position.needsUpdate=true;parts.pts.material.opacity=Math.max(0,parts.life);}
 R.render(S,CAM);
}

/* ---------- NET / STATE ---------- */
let amWatcher=false,wchat=[],peer=null,conns=[],isHost=false,myId='me',myName='',roomCode='',hostConn=null,timeOff=0;
let G=null; // authoritative state on host, mirror on clients
let lastEv=-1;
const PFX='iplauction27v2-'; // Different player IDs from earlier releases.
function newState(){return{phase:'lobby',humans:[],teams:Object.fromEntries(TEAMS.map(t=>[t.c,{purse:0,squad:[],os:0,owner:null}])),queue:[],lotIdx:-1,lot:null,bid:0,hi:null,deadline:0,ev:{id:0},log:[],sold:[],code:'',solo:false,watch:[],cfg:Object.assign({},CFG0),nb:0,paused:0};}
function genCode(){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[Math.floor(Math.random()*A.length)];return s;}
function now(){return Date.now()+timeOff;}
function broadcast(){if(!isHost)return;const {val,...publicState}=G;const m={t:'state',s:publicState,now:Date.now()};conns.forEach(c=>{try{c.open&&c.send(m);}catch(e){}});render();}
function hostCreate(solo,quick=false,fantasy=false){
 if(solo&&peer){const previous=peer;peer=null;previous.destroy();}
 if(solo){hostConn=null;conns=[];roomCode='';amWatcher=false;timeOff=0;}
 isHost=true;G=newState();G.solo=!!solo;myId='host';
 if(solo){
  G.quick=quick;G.code='SOLO';G.cfg.ai=true;G.cfg.fantasy=fantasy;
  if(fantasy)Object.assign(G.cfg,{purse:120,squad:11,os:4});
  if(quick)Object.assign(G.cfg,{purse:QUICK_SOLO.purse,squad:QUICK_SOLO.squad,os:QUICK_SOLO.os,timer:QUICK_SOLO.timer});
  G.humans=[{id:myId,name:myName,team:quick?QUICK_SOLO.team:null}];
  if(quick)startAuction();else showLobby();
  return;
 }
 if(!window.Peer){err('Live rooms need internet. Try Solo.');return;}
 const tryOpen=()=>{roomCode=genCode();peer=new Peer(PFX+roomCode);
  const host=peer;
  peer.on('open',()=>{if(peer!==host)return;G.code=roomCode;G.humans=[{id:myId,name:myName,team:null}];showLobby();});
  peer.on('error',e=>{if(peer!==host)return;if(e.type==='unavailable-id'){peer.destroy();tryOpen();}else if(G.phase==='lobby'&&!G.code)err('Could not create room ('+e.type+'). Check your connection.');});
  peer.on('connection',c=>{if(peer!==host){c.close();return;}c.on('open',()=>{if(peer===host)conns.push(c);});c.on('data',d=>{if(peer===host)onHostMsg(c,d);});c.on('close',()=>{if(peer!==host)return;conns=conns.filter(x=>x!==c);if(G.watch&&G.watch.some(w=>w.id===c.peer)){G.watch=G.watch.filter(w=>w.id!==c.peer);broadcast();return;}const h=G.humans.find(h=>h.id===c.peer);if(h){if(G.phase==='lobby'){G.humans=G.humans.filter(x=>x!==h);}else{h.left=true;if(h.team){G.teams[h.team].owner=null;feed(esc(h.name)+' left');} }broadcast();}});});
 };tryOpen();
}
function watchConns(){const ids=new Set((G.watch||[]).map(w=>w.id));return conns.filter(c=>ids.has(c.peer));}
function onHostMsg(c,d){
 if(!d||typeof d!=='object')return;
 const isW=(G.watch||[]).some(w=>w.id===c.peer);
 if(d.t==='join'&&d.watch){if(G.watch.length>=60){c.send({t:'nojoin',why:'Watch gallery is full'});return;}G.watch.push({id:c.peer,name:String(d.name).slice(0,16)||'Fan'});broadcast();return;}
 if(isW){if(d.t==='wchat'||d.t==='wreact'){const w=G.watch.find(x=>x.id===c.peer);const t=Date.now();if(lastReact['w'+c.peer]&&t-lastReact['w'+c.peer]<700)return;lastReact['w'+c.peer]=t;
   const m=d.t==='wchat'?{t:'wchat',n:w.name,m:String(d.m||'').slice(0,120)}:{t:'wreact',e:REACTS.includes(d.e)?d.e:'🔥'};if(m.t==='wchat'&&!m.m.trim())return;watchConns().forEach(x=>{try{x.open&&x.send(m);}catch(e){}});}
  return;}
 if(d.t==='join'){const nm=String(d.name).slice(0,16)||'Player';
  if(G.phase!=='lobby'){const old=G.humans.find(h=>h.left&&h.name===nm);if(old){old.id=c.peer;old.left=false;if(old.team&&!G.teams[old.team].owner)G.teams[old.team].owner=c.peer;feed(esc(nm)+' rejoined');}else G.humans.push({id:c.peer,name:nm,team:null,spec:true});broadcast();return;}
  if(G.humans.length>=10){c.send({t:'nojoin',why:'Room is full (10 players)'});return;}
  G.humans.push({id:c.peer,name:nm,team:null});broadcast();}
 else if(d.t==='react'){relayReact(d.e,c.peer);}
 else if(d.t==='pick')pickTeam(c.peer,d.team);
 else if(d.t==='bid')placeBid(c.peer,d);
}
function clientJoin(code,watch){amWatcher=!!watch;
 if(!window.Peer){err('Live rooms need internet.');return;}
 roomCode=code.toUpperCase().trim();peer=new Peer();
 const client=peer;
 peer.on('open',id=>{if(peer!==client)return;myId=id;hostConn=client.connect(PFX+roomCode,{reliable:true});
  const to=setTimeout(()=>{if(peer===client)err('Room '+roomCode+' not found. Check the code.');},9000);
  hostConn.on('open',()=>{clearTimeout(to);if(peer!==client)return;hostConn.send({t:'join',name:myName,watch:amWatcher});});
  hostConn.on('data',d=>{if(peer!==client)return;if(d.t==='react'){showReact(d.e,d.team);return;}if(d.t==='wreact'){showReact(d.e,'');return;}if(d.t==='wchat'){wchat.push(d);wchat=wchat.slice(-30);drawChat();return;}if(d.t==='state'){timeOff=d.now-Date.now();G=d.s;if(G.phase==='lobby')showLobby();else render();}else if(d.t==='nojoin')err(d.why);});
  hostConn.on('close',()=>{if(peer!==client)return;toast('HOST LEFT','#ff7b7b','Room closed');});});
 peer.on('error',e=>{if(peer!==client)return;err(e.type==='peer-unavailable'?'Room '+roomCode+' not found.':'Connection error: '+e.type);});
}
function send(m){if(isHost){if(m.t==='pick')pickTeam(myId,m.team);else if(m.t==='bid')placeBid(myId,m);else if(m.t==='react')relayReact(m.e,myId);}else if(hostConn&&hostConn.open)hostConn.send(m);}
const REACTS=['🔥','😱','😂','👏','💸','🤯'];
let lastReact={};
function relayReact(e,id){if(!REACTS.includes(e))return;const t=Date.now();if(lastReact[id]&&t-lastReact[id]<500)return;lastReact[id]=t;const team=Object.keys(G.teams).find(k=>G.teams[k].owner===id)||'';const m={t:'react',e,team};conns.forEach(c=>{try{c.open&&c.send(m);}catch(x){}});showReact(e,team);}
function togglePause(){
 if(!isHost||G.phase!=='auction'||!G.lot||now()>=G.deadline&&!G.paused)return;
 if(G.paused){const delay=now()-G.paused;G.opensAt+=delay;G.deadline+=delay;G.hardClose+=delay;G.paused=0;scheduleAI();}
 else {G.paused=now();stopAI();}
 ev('pause',{on:!!G.paused});broadcast();
}
function pickTeam(id,team){if(G.phase!=='lobby'||!TM[team])return;if(G.humans.some(h=>h.team===team&&h.id!==id))return;const h=G.humans.find(h=>h.id===id);if(h){h.team=team;broadcast();}}

/* ---------- AUCTION ENGINE (host) ---------- */
let tickT=null,aiT=null,nextLotT=null,aiTicket=0;
const INTRO_MS=2800, RIVAL_CLOSE_MS=1900, MAX_RIVAL_BIDS=8;
function stopAI(){clearTimeout(aiT);aiT=null;aiTicket++;}
function bidOpen(at=now()){return G.phase==='auction'&&!!G.lot&&!G.paused&&at>=G.opensAt&&at<G.deadline;}
function setBidButton(){
 const b=$('#bb');if(!b)return;
 const me=myTeam(),p=G.lot;
 let label='Watching live',enabled=false;
 if(me){
  if(G.paused)label='Paused';
  else if(!p)label='Next player…';
  else if(now()<G.opensAt)label='Bidding opens after intro';
  else if(now()>=G.deadline)label='Hammer down';
  else if(G.hi===me)label='Highest bidder ✓';
  else {const tm=G.teams[me],amt=nextAmt();enabled=canBuy(me,p,amt);label=enabled?'BID '+fmt(amt):tm.squad.length>=CF().squad?'Squad full':p.os&&tm.os>=CF().os?'Overseas cap reached':'Not enough purse';}
 }
 if(b.textContent!==label)b.textContent=label;if(b.disabled===enabled)b.disabled=!enabled;
}
function startAuction(){
 if(!isHost||G.phase!=='lobby')return;
 G.phase='auction';
 TEAMS.forEach(t=>{const tm=G.teams[t.c];tm.purse=G.cfg.purse;tm.squad=[];tm.os=0;tm.owner=null;tm.plan=makeTeamPlan();tm.off=!G.cfg.ai;});
 G.humans.forEach(h=>{if(h.team){G.teams[h.team].owner=h.id;G.teams[h.team].off=false;}});
 const quickIds=QUICK_NAMES.map(name=>POOL.find(p=>p.name===name)?.id).filter(Number.isInteger);
 G.queue=G.quick?quickIds:CF().fantasy?fantasyQueue():POOL.slice(0,SHORTLIST_COUNT).map(p=>p.id);G.lotIdx=-1;G.sold=[];G.log=[];nextLot();
 clearInterval(tickT);tickT=setInterval(hostTick,250);
}
function makeTeamPlan(){
 const roles=['Bat','AR','WK','Pace','Spin'];
 // A franchise backs two roles more strongly and keeps its approach for the whole auction.
 const first=roles.splice(Math.floor(Math.random()*roles.length),1)[0];
 const second=roles[Math.floor(Math.random()*roles.length)];
 return {priority:[first,second],tempo:rnd(.9,1.12),risk:rnd(.92,1.1)};
}
function ev(kind,extra){G.ev=Object.assign({id:G.ev.id+1,kind,at:now()},extra||{});}
function nextLot(){
 if(G.phase!=='auction')return;
 stopAI();G.lotIdx++;
 if(G.lotIdx>=G.queue.length||TEAMS.every(t=>G.teams[t.c].off||G.teams[t.c].squad.length>=CF().squad)){endAuction();return;}
 const p=POOL[G.queue[G.lotIdx]];G.lot=p;G.bid=0;G.hi=null;G.nb=0;G.war=[];G.aiBids=0;G.opensAt=now()+INTRO_MS;
 G.deadline=G.opensAt+CF().timer*1000;
 G.hardClose=G.opensAt+3*CF().timer*1000;
 const prev=G.lotIdx>0?POOL[G.queue[G.lotIdx-1]].set:-1;G.say=(p.set!==prev?'Set '+(p.set+1)+': '+SETS[p.set]+' · ':'')+'Lot '+(G.lotIdx+1)+' — '+p.name;
 // AI valuations
 scoutLot(p);
 ev('lot');broadcast();scheduleAI();
}
function canBuy(team,p,amt){const tm=G.teams[team];if(tm.off||G.paused)return false;if(tm.squad.length>=CF().squad)return false;if(p.os&&tm.os>=CF().os)return false;return amt<=tm.purse+1e-9;}
function aiValue(team,p){
 const tm=G.teams[team], cfg=CF(), slots=cfg.squad-tm.squad.length;
 if(tm.off||tm.owner||slots<=0||(p.os&&tm.os>=cfg.os))return 0;
 const booked=tm.squad.filter(s=>POOL[s.p].role===p.role).length;
 const priority=tm.plan.priority.includes(p.role);
 // Never spend the whole purse on one player if the team still has places to fill.
 const reserve=(slots-1)*Math.max(.3,Math.min(1.25,(cfg.purse/cfg.squad)*.18));
 const allocation=tm.purse/slots;
 const quality=1.02+(Math.max(1,Math.min(10,p.rt))-5)*.24;
 const fit=booked===0?(priority?1.24:1.07):booked===1?.88:.65;
 const overseas=p.os&&cfg.os-tm.os===1?.81:1;
 const market=p.base*quality*fit*overseas*tm.plan.risk*rnd(.85,1.16)*(p.set===0?1.26:1);
 const cap=Math.min(market,allocation*(priority?1.9:1.55),tm.purse-reserve);
 return cap<p.base?0:Math.floor((cap+1e-9)*100)/100;
}
function scoutLot(p){
 G.val=Object.fromEntries(TEAMS.map(t=>[t.c,aiValue(t.c,p)]));
}
function rivalCandidates(amt){
 if(!CF().ai||G.aiBids>=MAX_RIVAL_BIDS)return [];
 return TEAMS.map(t=>t.c).filter(c=>!G.teams[c].owner&&c!==G.hi&&G.val[c]>=amt&&canBuy(c,G.lot,amt));
}
function nextAmt(){return G.hi?r2(G.bid+inc(G.bid)):G.lot.base;}
function placeBid(id,quote){
 if(!bidOpen()||quote.lotIdx!==G.lotIdx||quote.amount!==nextAmt())return;
 const team=Object.keys(G.teams).find(k=>G.teams[k].owner===id);if(!team)return;
 doBid(team,false);
}
function doBid(team,isAI){
 const at=now();if(!bidOpen(at)||G.hi===team)return;
 const amt=nextAmt();if(!canBuy(team,G.lot,amt))return;
 if(isAI&&(G.deadline-at<=RIVAL_CLOSE_MS||!rivalCandidates(amt).includes(team)))return;
 const prev=G.hi;G.nb++;if(isAI)G.aiBids++;
 if(!G.war.includes(team))G.war.push(team);
 G.war=G.war.slice(-2);if(prev&&!G.war.includes(prev))G.war.unshift(prev);
 G.bid=amt;G.hi=team;
 // Rivals cannot prolong a lot. A human paddle gets a full reply window, up to the hard close.
 if(!isAI)G.deadline=Math.min(G.hardClose,Math.max(G.deadline,at+CF().timer*1000));
 G.log.unshift({team,amt});G.log=G.log.slice(0,6);
 ev('bid',{team,amt,prev,nb:G.nb});broadcast();scheduleAI();
}
function scheduleAI(){
 stopAI();
 if(G.phase!=='auction'||!G.lot||G.paused)return;
 const at=now(),quote=nextAmt(), candidates=rivalCandidates(quote);
 if(!candidates.length)return;
 const ranked=candidates.map(team=>{
  const headroom=(G.val[team]-quote)/Math.max(quote,.3);
  // The most convinced scout usually raises first, without a fixed team order.
  const response=rnd(960,2060)*G.teams[team].plan.tempo/(1+Math.min(.55,headroom*.35));
  return {team,response};
 }).sort((a,b)=>a.response-b.response);
 const {team,response}=ranked[0];
 const delay=Math.max(0,G.opensAt-at)+response;
 if(at+delay>=G.deadline-RIVAL_CLOSE_MS)return;
 const ticket=aiTicket,lotIdx=G.lotIdx;
 aiT=setTimeout(()=>{
  if(ticket!==aiTicket||G.lotIdx!==lotIdx||!bidOpen()||nextAmt()!==quote)return;
  doBid(team,true);
 },delay);
}
function hostTick(){
 if(G.phase!=='auction'||!G.lot||G.paused)return;
 if(now()>=G.deadline){
  stopAI();const p=G.lot;
  if(G.hi){const tm=G.teams[G.hi];tm.purse=r2(tm.purse-G.bid);tm.squad.push({p:p.id,amt:G.bid});if(p.os)tm.os++;const rec=!G.sold.some(x=>x.amt>=G.bid);G.sold.push({p:p.id,team:G.hi,amt:G.bid});ev('sold',{team:G.hi,amt:G.bid,p:p.id,nb:G.nb,rec,base:p.base});}
  else ev('unsold',{p:p.id});
  G.lot=null;broadcast();nextLotT=setTimeout(nextLot,4200);
 }
}
function endAuction(){G.phase='done';G.lot=null;clearInterval(tickT);clearTimeout(nextLotT);stopAI();ev('done');broadcast();}
function simRest(){ // solo only: fast-forward
 if(!isHost||!G.solo||G.phase!=='auction'||G.paused)return;stopAI();clearInterval(tickT);clearTimeout(nextLotT);
 const run=()=>{while(G.phase==='auction'){const p=G.lot;if(!p){G.lotIdx++;if(G.lotIdx>=G.queue.length)break;G.lot=POOL[G.queue[G.lotIdx]];G.bid=0;G.hi=null;G.aiBids=0;scoutLot(G.lot);}
   while(true){
    const amt=nextAmt(), candidates=rivalCandidates(amt);if(!candidates.length)break;
    G.hi=candidates[Math.floor(Math.random()*candidates.length)];G.bid=amt;G.aiBids++;
   }
   const L=G.lot;if(G.hi){const tm=G.teams[G.hi];tm.purse=r2(tm.purse-G.bid);tm.squad.push({p:L.id,amt:G.bid});if(L.os)tm.os++;G.sold.push({p:L.id,team:G.hi,amt:G.bid});}
   G.lot=null;if(G.lotIdx+1>=G.queue.length)break;}
  endAuction();};run();
}

/* ---------- RENDER ---------- */
function err(m){const e=$('#err');if(e)e.textContent=m;else toast('!', '#ff7b7b', m);}
function myTeam(){return G?Object.keys(G.teams).find(k=>G.teams[k].owner===myId):null;}
function showHome(){
 const s=el('div','scr home','');
 const tiles=TEAMS.map(t=>`<li title="${t.n}">${teamMark(t)}<span>${t.c}</span></li>`).join('');
 s.setAttribute('role','main');s.setAttribute('aria-labelledby','floor-title');
 s.innerHTML=`<div class="floor-width">
 <header class="floor-mast"><span class="mast-name"><i aria-hidden="true"></i> The auction book</span><span>Player edition / 2027</span></header>
 <div class="floor-spread"><div class="floor-copy"><h1 id="floor-title">IPL <em>Auction</em></h1>
 <p>Take the Chennai paddle. Bid against nine rival franchises and build your squad before the clock runs out.</p>
 <div class="floor-actions"><button type="button" class="floor-start" id="so">Play Solo Auction <span aria-hidden="true"></span></button><button id="player-list" class="floor-text" aria-haspopup="dialog">Browse <b>${POOL.length} players</b></button></div></div>
 <div class="floor-art" aria-hidden="true"><img src="img/auction-paddle.svg" width="420" height="250" alt=""><span>Franchise paddle / Chennai</span></div></div>
 <ul class="floor-clubs" aria-label="Participating franchises">${tiles}</ul>
 <div class="floor-modes">
 <section class="floor-quick" aria-labelledby="solo-title"><p class="floor-number">01 / Single player</p><h2 id="solo-title">The quick auction</h2>
 <dl class="floor-rules"><div><dt>Player lots</dt><dd>8</dd></div><div><dt>Team purse</dt><dd>₹25 Cr</dd></div><div><dt>Bid clock</dt><dd>8 sec</dd></div></dl>
 <button type="button" class="floor-text" id="solo-custom">Choose team and rules</button></section>
 <section class="floor-room" aria-labelledby="room-title"><p class="floor-number">02 / Multiplayer</p><h2 id="room-title">Play with friends</h2>
 <label for="nm">Your display name <span>(optional)</span></label><input id="nm" maxlength="16" placeholder="e.g. Arjun" value="${localName()}" autocomplete="nickname">
 <button type="button" class="floor-room-create" id="cr">Create a live room</button>
 <div class="floor-code"><label for="cd">Already have a room code?</label><div><input id="cd" maxlength="5" value="${qRoom}" placeholder="5 characters" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-describedby="err"><button type="button" id="jn">Join &amp; bid</button><button type="button" id="wt">Watch</button></div></div>
 <div class="err" id="err" role="status"></div></section>
 <section class="floor-fantasy" aria-labelledby="fantasy-title"><p class="floor-number">03 / Fantasy draft</p><h2 id="fantasy-title">Draft the retained stars</h2><p>Play with the retained players as well as the official shortlist. Prices in this mode are fictional.</p><button type="button" class="floor-text" id="fantasy-start">Set up Fantasy Draft</button></section>
 </div><footer class="floor-foot"><button id="voice-sample" type="button" aria-haspopup="dialog">Commentary voices</button><a href="credits.html">Photo and audio credits</a><span>Unofficial game. Not affiliated with the IPL or BCCI.</span></footer></div>`;
 document.body.appendChild(s);
 const roomInput=$('#cd');
 roomInput.oninput=()=>{roomInput.removeAttribute('aria-invalid');$('#err').textContent='';};
 roomInput.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#jn').click();}};
 if(qRoom){roomInput.focus({preventScroll:true});roomInput.scrollIntoView({block:'center'});}
 const nm=()=>{myName=($('#nm').value||'').trim()||'Player';saveName(myName);unlockVoice();return true;};
 $('#cr').onclick=()=>{ac();nm();$('#err').textContent='Creating room…';hostCreate(false);};
 $('#player-list').onclick=()=>openPlayerPool();
 $('#voice-sample').onclick=e=>openCommentary(e.currentTarget);
 $('#so').onclick=()=>{myName='You';ac();unlockVoice();hostCreate(true,true);};
 $('#fantasy-start').onclick=()=>{myName='You';ac();unlockVoice();hostCreate(true,false,true);};
 $('#solo-custom').onclick=()=>{myName='You';ac();unlockVoice();hostCreate(true);};
 $('#wt').onclick=()=>{ac();nm();const c=$('#cd').value;if(c.trim().length!==5){roomInput.setAttribute('aria-invalid','true');roomInput.focus();err('Enter the 5-character room code to watch.');return;}$('#err').textContent='Opening the gallery…';clientJoin(c,true);};
 $('#jn').onclick=()=>{ac();nm();const c=$('#cd').value;if(c.trim().length!==5){roomInput.setAttribute('aria-invalid','true');roomInput.focus();err('Enter the 5-character room code.');return;}$('#err').textContent='Joining '+c.toUpperCase()+'…';clientJoin(c);};
}
function openCommentary(trigger){
 const dlg=el('dialog','player-pool voice-dialog');dlg.setAttribute('aria-labelledby','commentary-title');
 dlg.innerHTML=`<div class="pool-head"><div><div class="solo-kicker">AUCTION AUDIO</div><h2 id="commentary-title">Commentary</h2></div><form method="dialog"><button class="btn ghost">Close</button></form></div>
 <div class="pool-search"><label for="commentary-style">Voice style</label><select class="inp" id="commentary-style"><option value="matchday">Matchday · clear and measured</option><option value="radio">Radio · warm and lively</option></select></div>
 <div class="row"><button class="btn ghost" type="button" id="commentary-preview">Play sample bid</button><button class="btn ghost" type="button" id="commentary-toggle"></button></div><p>Free, original synthetic voices. Live bids use the voice you choose. Names without a recording may use your device’s voice. Captions stay on.</p>`;
 document.body.append(dlg);
 const style=$('#commentary-style',dlg),preview=$('#commentary-preview',dlg),toggle=$('#commentary-toggle',dlg);
 style.value=auctionAudio?.getProfile()||'matchday';
 function paint(){toggle.textContent=voiceOn?'Mute commentary':'Unmute commentary';const b=$('#vc');if(b)b.textContent=voiceOn?'Commentary':'Commentary off';}
 style.onchange=()=>auctionAudio?.setProfile(style.value);
 preview.onclick=()=>{const selected=style.value;void auctionAudio?.unlock()?.then(()=>{if(dlg.open&&auctionAudio.getProfile()===selected){auctionAudio.stopSpeech();auctionAudio.bid('CSK',2.25);}});};
 toggle.onclick=()=>{voiceOn=!voiceOn;if(!voiceOn)auctionAudio?.stopSpeech();else unlockVoice();paint();};
 dlg.addEventListener('close',()=>{dlg.remove();trigger?.focus();},{once:true});paint();dlg.showModal();style.focus();
}
function openPlayerPool(){
 const dlg=el('dialog','player-pool');
 dlg.setAttribute('aria-labelledby','pool-title');
 dlg.innerHTML=`<div class="pool-head"><div><div class="solo-kicker">2027 AUCTION</div><h2 id="pool-title">Player pool</h2></div><form method="dialog"><button class="btn ghost" aria-label="Close player pool">Close</button></form></div>
 <div class="pool-search"><label for="pool-q">Find a player</label><input class="inp" id="pool-q" type="search" placeholder="Name or country" autocomplete="off"></div>
 <label class="pool-scope" for="pool-scope">List <select id="pool-scope"><option value="all">All players</option><option value="official">Official shortlist</option><option value="retained">Retained players</option></select></label>
 <p><span id="pool-count" aria-live="polite"></span> · <a href="${ROSTER_SOURCE}" target="_blank" rel="noopener">Official shortlist ↗</a> · <a href="${RETENTIONS_SOURCE}" target="_blank" rel="noopener">Retentions ↗</a></p>
 <ol class="pool-results" aria-label="Shortlisted players"></ol>
 <button class="btn ghost" id="pool-more" type="button">Show more players</button>`;
 document.body.append(dlg);
 const input=$('#pool-q',dlg),more=$('#pool-more',dlg),list=$('.pool-results',dlg);
 const scope=$('#pool-scope',dlg);
 let limit=24;
 function draw(){
  const q=input.value.toLowerCase().trim();
  const universe=scope.value==='retained'?POOL.slice(SHORTLIST_COUNT):scope.value==='official'?POOL.slice(0,SHORTLIST_COUNT):POOL;
  const items=universe.filter(p=>!q||`${p.name} ${p.cty} ${ROLEN[p.role]} ${p.franchise||''}`.toLowerCase().includes(q));
  list.innerHTML=items.slice(0,limit).map(p=>`<li>${avatar(p,'sm','lazy')}<span><strong>${esc(p.name)}</strong><small>${p.retained?'Retained · '+p.franchise:esc(p.cty)+' · '+ROLEN[p.role]}</small></span><b>${p.retained?'Fantasy':fmt(p.base)}</b></li>`).join('');
  $('#pool-count',dlg).textContent=items.length+' of '+universe.length+' players';
  more.hidden=items.length<=limit;
 }
 const reset=()=>{limit=24;draw();};input.addEventListener('input',reset);scope.addEventListener('change',reset);
 more.addEventListener('click',()=>{const before=limit;limit+=24;draw();const next=list.children[before];if(next){next.tabIndex=-1;next.focus();}});
 // Search inputs consume Escape to clear their text. Make this dialog dismiss in one press.
 dlg.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dlg.close();}});
 dlg.addEventListener('close',()=>{dlg.remove();$('#player-list')?.focus();},{once:true});
 draw();dlg.showModal();input.focus();
}
function localName(){try{return esc(localStorage.getItem('ipl_name')||'');}catch(e){return '';}}
function saveName(n){try{localStorage.setItem('ipl_name',n);}catch(e){}}
const qRoom=(()=>{try{return (new URLSearchParams(location.search).get('room')||'').toUpperCase().replace(/[^A-Z2-9]/g,'').slice(0,5);}catch(e){return '';}})();
let lobbyEl=null;
function showLobby(){
 document.querySelectorAll('.scr').forEach(x=>x!==lobbyEl&&x.remove());
 if(!lobbyEl){lobbyEl=el('div','scr');document.body.appendChild(lobbyEl);}
 const sc=lobbyEl.scrollTop;
 if(amWatcher){lobbyEl.innerHTML=`<div class="card" style="text-align:center"><div class="lbl">Watching room</div><div class="code">${G.code}</div><div class="mut">${G.humans.length} players getting ready · ${G.watch.length} watching</div><div class="plist" style="margin-top:12px;text-align:left">${G.humans.map(h=>`<div class="pl"><span style="flex:1">${esc(h.name)}</span>${h.team?`<span class="chip" style="background:${TM[h.team].col};color:${TM[h.team].fg}">${h.team}</span>`:'<span class="mut">choosing…</span>'}</div>`).join('')}</div><div class="mut" style="margin-top:10px">Waiting for the host to start.</div></div>`;return;}
 const taken=Object.fromEntries(G.humans.filter(h=>h.team).map(h=>[h.team,h]));
 const picked=G.humans.filter(h=>h.team).length,allPicked=G.humans.every(h=>h.team);
 const cfg=G.cfg,canStart=allPicked&&(cfg.ai||picked>=2);
 const seg=(k,vals,lab)=>`<div class="seg" data-k="${k}">${vals.map(v=>`<button data-v="${v}" class="${cfg[k]===v?'on':''}" ${isHost?'':'disabled'}>${lab?lab(v):v}</button>`).join('')}</div>`;
 lobbyEl.innerHTML=`<div class="card">
 ${G.solo?'<div class="solo-setup"><button type="button" class="lnk" id="solo-back">Back to modes</button><div><div class="lbl">Choose your settings</div><h2>Solo Auction</h2></div><p class="mut">Choose your franchise and player pool.</p></div>':`<div class="lbl" style="text-align:center">Room code</div><div class="code">${G.code}</div><button class="btn ghost" id="shr" style="padding:10px;font-size:13px">Share invite</button><div class="mut" style="text-align:center;margin-top:8px">${G.humans.length}/10 players · ${G.watch.length} watching</div>`}
 <div class="lbl" style="margin-top:16px">Rules ${isHost?'':'(set by host)'}</div>
 <div class="opts">
  <div class="opt" style="grid-column:1/-1"><label>Player pool</label>${seg('fantasy',[false,true],v=>v?'Fantasy Draft':'Official 2027')}</div>
  <div class="opt" style="grid-column:1/-1"><label>Purse · same for every team</label>${seg('purse',[25,50,90,120],v=>'₹'+v)}</div>
  <div class="opt"><label>Squad size</label>${seg('squad',[5,8,11])}</div>
  <div class="opt"><label>Overseas max</label>${seg('os',[2,3,4])}</div>
  <div class="opt"><label>Bid timer</label>${seg('timer',[8,12,15],v=>v+'s')}</div>
  ${G.solo?'':`<div class="opt" style="grid-column:1/-1"><label>Fill empty teams</label>${seg('ai',[false,true],v=>v?'On':'Off')}</div>`}
 </div>
 <div class="lbl">Choose your franchise</div>
 <div class="tlist">${TEAMS.map(t=>{const tk=taken[t.c];const me=tk&&tk.id===myId;return `<div class="tc ${me?'me':''} ${tk&&!me?'taken':''}" data-t="${t.c}"><div class="lg" style="background:${t.col};color:${t.fg}" >${teamMark(t)}</div><div><div class="nm">${t.n}</div><div class="ow">${tk?(me?'You':esc(tk.name)):'Open'}</div></div></div>`;}).join('')}</div>
 <div class="lbl">In the room</div><div class="plist">${G.humans.map(h=>`<div class="pl"><span style="flex:1">${esc(h.name)}${h.id===myId?' (you)':''}${h.id==='host'?' · host':''}</span>${h.team?`<span class="chip" style="background:${TM[h.team].col};color:${TM[h.team].fg}">${h.team}</span>`:'<span class="mut">choosing…</span>'}</div>`).join('')}</div>
 ${isHost?`<button class="btn" id="go" ${canStart?'':'disabled'}>${canStart?'Start auction':(!allPicked?'Waiting for everyone to pick':'Need at least 2 players')}</button>`:'<div class="mut" style="text-align:center">Waiting for the host to start…</div>'}
 </div><div class="foot">A game inspired by the IPL auction. Not affiliated with the IPL or BCCI.</div>`;
 lobbyEl.scrollTop=sc;
 lobbyEl.querySelectorAll('.tc').forEach(d=>d.onclick=()=>{ac();send({t:'pick',team:d.dataset.t});tone(660,.08,'triangle',.1);});
 if(isHost)lobbyEl.querySelectorAll('.seg').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=g.dataset.k;let v=b.dataset.v;v=v==='true'?true:v==='false'?false:+v;G.cfg[k]=v;tone(520,.05,'triangle',.08);broadcast();}));
 const back=$('#solo-back',lobbyEl);if(back)back.onclick=()=>{lobbyEl.remove();lobbyEl=null;G=null;showHome();$('#solo-custom').focus();};
 const go=$('#go',lobbyEl);if(go)go.onclick=()=>{ac();unlockVoice();startAuction();};
 const sh=$('#shr',lobbyEl);if(sh)sh.onclick=()=>{const txt=`Join my IPL Auction room! Room code: ${G.code}`;const url=(location.protocol.startsWith('http')&&!/hark/.test(location.host))?location.origin+location.pathname+'?room='+G.code:'';
  if(navigator.share)navigator.share({title:'IPL Auction',text:txt,url:url||undefined}).catch(()=>{});else{try{navigator.clipboard.writeText(txt+(url?' '+url:''));sh.textContent='Copied!';}catch(e){sh.textContent='Code: '+G.code;}}};
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
let hudBuilt=false,arenaRequested=false;
function requestArena(){
 if(arenaRequested)return;arenaRequested=true;
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const script=document.createElement('script');script.src='three.min.js';script.async=true;
 script.onload=()=>{if(G?.phase!=='auction')return;try{init3D();if(G.lot)drawCard(G.lot);}catch(e){console.warn('3D off',e);}};
 document.head.appendChild(script);
}
function buildHUD(){
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#080f1b');
 hudBuilt=true;document.querySelectorAll('.scr').forEach(x=>x.remove());lobbyEl=null;
 UI.innerHTML=`<div class="top"><div class="pill"><span class="dot"></span>${G.solo?(CF().fantasy?'FANTASY DRAFT':'SOLO AUCTION'):'LIVE · '+G.code}</div><div class="pill" id="wc">👀 0</div><div class="pill" id="lotn">Lot 1/${G.queue.length||POOL.length}</div><div class="row" style="flex:none;gap:6px"><button class="pill" id="vc" aria-haspopup="dialog" title="Choose a voice or mute commentary">${voiceOn?'Commentary':'Commentary off'}</button><button class="pill" id="snd" aria-pressed="true" title="Turn sound effects on or off">Sound</button><button class="pill" id="tms" style="cursor:pointer">Teams</button></div></div>
 <div class="auc" id="say"></div><div class="comm"><span class="mic">LIVE</span><span class="t" id="cm" aria-live="polite">—</span></div><div class="mid"></div>
 <div class="bidbox"><div class="pinfo"><div id="pav"></div><div style="flex:1;min-width:0"><div class="pname" id="pn">—</div><div class="pmeta" id="pm"></div></div>
 <div class="ring"><svg width="58" height="58"><circle cx="29" cy="29" r="25" stroke="rgba(255,255,255,.1)" stroke-width="5" fill="none"/><circle id="rg" cx="29" cy="29" r="25" stroke="#E9C46A" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="157" stroke-dashoffset="0"/></svg><b id="cd">10</b></div></div>
 <div class="cur" id="cur" data-stage="intro"><div class="badge" id="hb" style="background:#222">—</div><div style="flex:1"><div class="lbl" id="hl">Opening bid</div><div class="amt" id="am">—</div></div></div>
 ${amWatcher?`<div class="wch"><div class="wlog" id="wl"><div class="mut">Fan chat</div></div><div class="row" style="gap:6px"><input class="inp" id="wi" maxlength="120" placeholder="Cheer or comment…" style="margin:0;padding:10px 12px;font-size:14px"><button class="btn" id="ws" style="flex:none;width:auto;padding:10px 16px">Send</button></div></div>`:'<button class="btn bigbid" id="bb">BID</button>'}
 <div class="subrow"><div class="mut" id="mp" style="flex:1;align-self:center"></div>${isHost?'<button class="btn ghost" id="pz" style="flex:none;width:auto">Pause</button>':''}${G.solo?'<button class="btn ghost" id="sim" style="flex:none;width:auto">Finish lots</button>':''}</div>
 ${G.solo?'':`<div class="reacts">${REACTS.map(e=>`<button data-e="${e}">${e}</button>`).join('')}</div>`}</div>
 <div class="strip" id="strip"></div>`;
 if(amWatcher){const sendC=()=>{const v=$('#wi').value.trim();if(!v)return;hostConn&&hostConn.open&&hostConn.send({t:'wchat',m:v});$('#wi').value='';};$('#ws').onclick=sendC;$('#wi').onkeydown=e=>{if(e.key==='Enter')sendC();};drawChat();}
 else $('#bb').onclick=()=>{ac();if(bidOpen())send({t:'bid',lotIdx:G.lotIdx,amount:nextAmt()});if(navigator.vibrate)navigator.vibrate(15);};
 $('#tms').onclick=()=>openTeams(myTeam());
 $('#strip').onclick=e=>{const b=e.target.closest('[data-roster]');if(b)openTeams(b.dataset.roster);};
 $('#vc').onclick=e=>openCommentary(e.currentTarget);
 const pz=$('#pz');if(pz)pz.onclick=()=>togglePause();
 UI.querySelectorAll('.reacts button').forEach(b=>b.onclick=()=>{if(amWatcher)send({t:'wreact',e:b.dataset.e});else send({t:'react',e:b.dataset.e});if(navigator.vibrate)navigator.vibrate(8);});
 $('#snd').onclick=e=>{
  soundOn=!soundOn;const b=e.currentTarget;
  b.setAttribute('aria-pressed',String(soundOn));b.textContent=soundOn?'Sound':'Sound off';
  auctionAudio?.setEffectsMuted?.(!soundOn);if(soundOn){ac();auctionAudio?.unlock();}
 };
 const sm=$('#sim');if(sm)sm.onclick=()=>{if(sm.dataset.c){simRest();}else{sm.dataset.c=1;sm.textContent='Tap again';setTimeout(()=>{sm.dataset.c='';sm.textContent='Finish lots';},2500);}};
}
function render(){
 if(!G)return;
 if(G.phase==='lobby'){showLobby();return;}
 if(G.phase==='done'){handleEv();showResults();return;}
 if(!hudBuilt){buildHUD();requestArena();uiLoop();}
 handleEv();
 const p=G.lot,me=myTeam();
 $('#say').textContent=G.say||'';const wc=$('#wc');if(wc){wc.textContent='👀 '+(G.watch||[]).length;wc.style.display=(G.watch||[]).length?'':'none';}
 const total=G.queue.length||POOL.length;$('#lotn').textContent='Lot '+Math.min(G.lotIdx+1,total)+'/'+total;
 if(p&&$('#pav').dataset.p!=p.id){$('#pav').dataset.p=p.id;$('#pav').innerHTML=avatar(p,'sm');}
 if(p){$('#pn').textContent=p.name;$('#pm').textContent=ROLEN[p.role]+' · '+p.cty+(p.os?' · Overseas':'')+' · Base '+fmt(p.base);}
 const hb=$('#hb'),am=$('#am');
 if(p&&G.hi){const t=TM[G.hi];hb.style.background=t.col;hb.style.color=t.fg;hb.textContent=t.c;$('#hl').textContent=(G.hi===me?'You lead':t.n);rollTo(am,G.bid);$('#cur').style.background=hexA(t.col,.18);}
 else if(p){hb.style.background='#222';hb.style.color='#aaa';hb.textContent='—';$('#hl').textContent='Opening bid';cancelAnimationFrame(am._r);am._v=p.base;am.textContent=fmt(p.base);$('#cur').style.background='';}
 setBidButton();
 if(me){const tm=G.teams[me];$('#mp').innerHTML=`<b style="color:${TM[me].col==='#1B2133'?'#C9A64B':TM[me].col}">${me}</b> · Purse ${fmt(tm.purse)} · ${tm.squad.length}/${CF().squad} · ✈${tm.os}/${CF().os}`;}
 const pz=$('#pz');if(pz){pz.textContent=G.paused?'Resume':'Pause';pz.disabled=!p;}
 const sim=$('#sim');if(sim)sim.disabled=!!G.paused;
 let po=$('#pov');if(G.paused&&!po){po=el('div','paused','PAUSED');po.id='pov';document.body.appendChild(po);}else if(!G.paused&&po)po.remove();
 const strip=$('#strip'), scroll=strip.scrollLeft;
 const stripHTML=TEAMS.filter(t=>!G.teams[t.c].off).map(t=>{
  const tm=G.teams[t.c];const own=G.humans.find(h=>h.id===tm.owner);
  return `<button type="button" class="ts ${G.hi===t.c&&p?'hi':''} ${t.c===me?'mine':''}" data-roster="${t.c}" aria-label="View ${t.n} squad" style="border-top:3px solid ${t.col}">${teamMark(t)}<b>${t.c}</b>${fmt(tm.purse)}<span class="h">${own?esc(own.name):'Computer'} · ${tm.squad.length}</span></button>`;
 }).join('');
 if(strip._markup!==stripHTML){const focused=strip.contains(document.activeElement)?document.activeElement.dataset.roster:null;strip.innerHTML=strip._markup=stripHTML;strip.scrollLeft=scroll;if(focused)$('[data-roster="'+focused+'"]',strip)?.focus({preventScroll:true});}
 if($('#sheet').open)paintRoster();

}
function hexA(h,a){const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`;}
let lastTickSec=-1;
function uiLoop(){
 requestAnimationFrame(uiLoop);
 if(!G||G.phase!=='auction'||!hudBuilt)return;
 const rg=$('#rg'),cd=$('#cd');if(!rg)return;
 setBidButton();
 const cur=$('#cur'), nowMs=now();
 const left=Math.max(0,(G.deadline-nowMs)/1000);
 const stage=!G.lot?'settled':G.paused?'paused':nowMs<G.opensAt?'intro':left<=2?'closing':'open';
 if(cur.dataset.stage!==stage)cur.dataset.stage=stage;
 if(!G.lot){cd.textContent='';rg.style.strokeDashoffset=157;return;}
 if(G.paused){cd.textContent='II';return;}
 if(nowMs<G.opensAt){cd.textContent='—';rg.style.strokeDashoffset=0;return;}
 const shown=Math.min(CF().timer,left);
 cd.textContent=Math.ceil(shown);rg.style.strokeDashoffset=157*(1-shown/CF().timer);
 rg.style.stroke=shown<3?'#ff5a5a':shown<6?'#ffb347':'#E9C46A';
 const sec=Math.ceil(shown);if(sec!==lastTickSec){lastTickSec=sec;if(sec<=3&&sec>0){SND.tick();}
  if(G.hi){if(sec===3){say('Going once…');speak('Going once.','count','going-once');}if(sec===2){say('Going twice…');speak('Going twice.','count','going-twice');}}}
}
function say(t){const s=$('#say');if(s){s.textContent=t;}}
function handleEv(){
 const e=G.ev;if(!e||e.id===lastEv)return;if(e.kind==='lot')lastTickSec=-1;const first=lastEv===-1;lastEv=e.id;if(first&&e.kind!=='lot'&&e.kind!=='bid')return;
 if(e.kind==='lot'){SND.lot();drawCard(G.lot);if(G.lot&&now()-e.at<2500)intro(G.lot);cardTarget+=Math.PI*2;comm(lineLot(G.lot),true,null,'intro',QUICK_NAMES.includes(G.lot.name)?G.lot.name.toLowerCase().replace(/ /g,'-'):null);}
 else if(e.kind==='pause'){comm(e.on?'We will take a short break.':'And we are back. Paddles up!',true,null,'intro',e.on?'pause':'resume');}
 else if(e.kind==='bid'){SND.bid();const pd=paddles[e.team];if(pd)pd.userData.base=.9;const am=$('#am');if(am){am.classList.remove('pop');void am.offsetWidth;am.classList.add('pop');}const bidCard=$('#cur');if(bidCard){bidCard.classList.remove('bid-hit');void bidCard.offsetWidth;bidCard.classList.add('bid-hit');}feed(`<span class="chip" style="background:${TM[e.team].col};color:${TM[e.team].fg}">${e.team}</span>${fmt(e.amt)}`);const L=lineBid(e);comm(L.t,false);if(voiceOn)auctionAudio?.bid(e.team,e.amt);}
 else if(e.kind==='sold'){SND.gavel();gavelT=1;shake=.35;burst(TM[e.team].col);const p=POOL[e.p];drawCard(p,e.amt);const me=myTeam();
  const saleLine=lineSold(e);comm(saleLine,false);if(voiceOn)auctionAudio?.bid(e.team,e.amt,true);soldCard(p,e.team,e.amt);flash(TM[e.team].col);if(e.team===me&&navigator.vibrate)navigator.vibrate([40,40,120]);}
 else if(e.kind==='unsold'){SND.unsold();toast('UNSOLD','#ff6b6b',POOL[e.p].name);comm(pick([`No paddles go up. ${POOL[e.p].name} goes unsold.`,`Silence in the hall. ${POOL[e.p].name} is unsold at ${words(POOL[e.p].base)}.`]),true,null,'outcome');flash('#ff2d2d');}
}
/* ---------- COMMENTARY ---------- */
const pick=a=>a[Math.floor(Math.random()*a.length)];
function words(v){v=Math.round(v*100);const cr=Math.floor(v/100),l=v%100;if(!cr)return l+' lakh';return cr+(cr===1?' crore':' crore')+(l?' '+l+' lakh':'');}
function unlockVoice(welcome){auctionAudio?.unlock(voiceOn?welcome:undefined);}
const spokenAmounts=t=>t.replace(/(\d+) crore (\d+) lakh/g,'$1 crore and $2 lakh');
function speak(t,kind='bid',clip=null,after=''){if(voiceOn)auctionAudio?.say(spokenAmounts(t),{kind,clip,after:spokenAmounts(after)});}
function comm(t,spk,say2,kind='intro',clip=null,after=''){const c=$('#cm');if(c)c.textContent=t;if(spk)speak(t,kind,clip,after);else if(say2)speak(say2,'bid');}
function lineLot(p){if(p.retained)return `Next up. ${p.name}, from the ${TM[p.franchise].n} retention list. Fantasy opening price: two crore rupees.`;const r=ROLEN[p.role].toLowerCase(),o=p.os?`overseas ${r} from ${CTY[p.cty]||p.cty}`:`Indian ${r}`;
 const open=pick(['Next up.','Here comes our next player.','Lot number '+(G.lotIdx+1)+'.']);
 return `${open} ${p.name}, ${o}. Opening price: ${words(p.base)} rupees.`;}
function lineBid(e){
 const team=TM[e.team].n,amount=fmt(e.amt);
 if(e.nb===1)return {t:`${team} open at ${amount}.`};
 return {t:`${amount} with ${team}.`};
}
function lineSold(e){const p=POOL[e.p],T=TM[e.team].n;let t=`Sold! ${p.name} goes to ${T} for ${words(e.amt)}.`;
 if(e.rec&&G.sold.length>1)t+=' Biggest buy of the day!';else if(e.amt<=e.base*1.05)t+=pick([' What a steal!',' Bargain at the base price.']);else if(e.nb>=8)t+=' After a proper bidding war.';
 if(e.team===myTeam())t+=' Great buy for you!';return t;}
const CTY={IND:'India',AUS:'Australia',ENG:'England',SA:'South Africa',NZ:'New Zealand',SL:'Sri Lanka',AFG:'Afghanistan',BAN:'Bangladesh',WI:'West Indies'};
function drawChat(){const l=$('#wl');if(!l)return;l.innerHTML='<div class="mut">Fan chat</div>'+wchat.slice(-12).map(c=>`<div class="wm"><b>${esc(c.n)}</b> ${esc(c.m)}</div>`).join('');l.scrollTop=l.scrollHeight;}
function rollTo(node,v){if(node._v===v)return;if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){cancelAnimationFrame(node._r);node._v=v;node.textContent=fmt(v);return;}const from=node._v||v*0.9,t0=performance.now();node._v=v;cancelAnimationFrame(node._r);const st=k=>{const q=Math.min(1,(k-t0)/380),e=1-Math.pow(1-q,3);node.textContent=fmt(Math.round((from+(v-from)*e)*100)/100);if(q<1)node._r=requestAnimationFrame(st);};node._r=requestAnimationFrame(st);}
function soldCard(p,team,amt){const t=TM[team];const o=el('div','sold');o.style.setProperty('--tc',t.col);
 o.innerHTML=`<div class="sw"></div><div class="sc">${avatar(p,'lg')}<div class="stamp">SOLD</div><div class="sn">${esc(p.name)}</div><div class="st"><span class="chip" style="background:${t.col};color:${t.fg}">${teamMark(t)}</span>${t.n}</div><div class="sa">${fmt(amt)}</div></div>`;
 document.body.appendChild(o);setTimeout(()=>o.classList.add('out'),2600);setTimeout(()=>o.remove(),3200);}
function intro(p){const o=el('div','intro');
 o.innerHTML=`<div class="ib"></div><div class="iw"><div class="iph">${avatar(p,'xl')}</div><div class="itx"><div class="iset">${SETS[p.set]} · Lot ${G.lotIdx+1}</div><div class="iname">${esc(p.name)}</div>
 <div class="ichips"><span>${ROLEN[p.role]}</span><span>${CTY[p.cty]||p.cty}</span>${p.os?'<span>Overseas</span>':''}</div>
 <div class="ibase"><span>Base price</span><b>${fmt(p.base)}</b></div></div></div>`;
 document.body.appendChild(o);if(navigator.vibrate)navigator.vibrate([10,40,10]);setTimeout(()=>o.classList.add('out'),2400);setTimeout(()=>o.remove(),3000);}
function showReact(e,team){const f=el('div','fly',e);f.style.left=(10+Math.random()*75)+'vw';f.style.bottom='28vh';f.style.setProperty('--r',(Math.random()*40-20)+'deg');if(team&&TM[team])f.style.filter=`drop-shadow(0 0 6px ${TM[team].col})`;document.body.appendChild(f);setTimeout(()=>f.remove(),2300);}
function toast(t,c,s){const e=$('#toast');e.innerHTML=t+(s?`<small style="color:#fff">${esc(s)}</small>`:'');e.style.color=c;e.style.textShadow=`0 0 40px ${c}, 0 6px 0 rgba(0,0,0,.4)`;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');}
function flash(c){const f=$('#flash');f.style.background=`radial-gradient(circle at 50% 40%,${c},transparent 70%)`;f.classList.remove('go');void f.offsetWidth;f.classList.add('go');}
function feed(h){const f=$('#feed');const d=el('div','fi',h);f.prepend(d);while(f.children.length>4)f.lastChild.remove();setTimeout(()=>d.remove(),4000);}
let rosterTeam=null,rosterOpener=null;
function openTeams(team){
 const sh=$('#sheet');
 rosterTeam=TM[team]?team:TEAMS.find(t=>!G.teams[t.c].off)?.c;
 if(!rosterTeam)return;
 rosterOpener=document.activeElement;
 sh.innerHTML='<header class="roster-head"><div><div class="lbl">Franchises</div><h3 id="roster-title">Team squads</h3></div><button type="button" class="pill" id="cls" autofocus>Close</button></header><div class="team-picks" role="group" aria-label="Choose a team"></div><div id="roster-detail"></div>';
 $('.team-picks',sh).innerHTML=TEAMS.filter(t=>!G.teams[t.c].off).map(t=>`<button type="button" class="team-pick" data-team="${t.c}" aria-label="${t.n}" aria-pressed="false">${teamMark(t)} ${t.c}</button>`).join('');
 $('.team-picks',sh).onclick=e=>{const tab=e.target.closest('[data-team]');if(tab){rosterTeam=tab.dataset.team;paintRoster();}};
 $('#cls',sh).onclick=()=>sh.close();
 sh.onclick=e=>{if(e.target===sh){const r=sh.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sh.close();}};
 sh.onclose=()=>{sh.classList.remove('open');(rosterOpener?.isConnected?rosterOpener:$('#tms'))?.focus({preventScroll:true});};
 sh.classList.add('open');paintRoster();if(!sh.open)sh.showModal();
}
function paintRoster(){
 const sh=$('#sheet'),t=TM[rosterTeam],out=$('#roster-detail',sh);if(!t||!out)return;
 const tm=G.teams[t.c],spend=tm.squad.reduce((sum,s)=>sum+s.amt,0);
 const own=G.humans.find(h=>h.id===tm.owner);
 sh.querySelectorAll('[data-team]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.team===t.c)));
 const markup=`<div class="roster-summary" style="--tc:${t.col}"><h4>${t.n}</h4><p>${own?esc(own.name):'Computer'} · ${tm.squad.length}/${CF().squad} players · ${tm.os}/${CF().os} overseas</p><div><strong>${fmt(tm.purse)}</strong> remaining <span>· ${fmt(spend)} spent</span></div></div>
 ${tm.squad.length?`<ol class="roster-list" aria-label="Players bought">${[...tm.squad].reverse().map(s=>{
  const p=POOL[s.p];return `<li class="roster-signing">${avatar(p,'sm')}<span><strong>${esc(p.name)}</strong><small>${ROLEN[p.role]} · ${p.cty}${p.os?' · Overseas':''}</small></span><b>${fmt(s.amt)}</b></li>`;
 }).join('')}</ol>`:'<p class="roster-empty">No signings yet.</p>'}`;
 if(out._markup!==markup)out.innerHTML=out._markup=markup;
}
let resShown=false;
function showResults(){
 if(resShown)return;resShown=true;UI.innerHTML='';if($('#sheet').open)$('#sheet').close();
 const me=myTeam();const top=[...G.sold].sort((a,b)=>b.amt-a.amt)[0];
 let best=null;G.sold.forEach(s=>{const p=POOL[s.p];const sc=p.rt/s.amt;if(!best||sc>best.sc)best={...s,sc};});
 const mine=me?G.teams[me]:null;const spent=mine?mine.squad.reduce((a,s)=>a+s.amt,0):0;
 const s=el('div','scr closing-sheet');s.innerHTML=`<h1 class="close-heading">Auction <em>closed.</em></h1><div class="sub">${G.sold.length} sold · ${G.queue.length-G.sold.length} unsold</div>
 <div class="card res">${mine?`<div class="lbl">Your squad · ${me}</div>${mine.squad.length?mine.squad.map(x=>`<div class="stat"><span>${POOL[x.p].name} <span class="mut">${ROLEN[POOL[x.p].role]}</span></span><b style="color:var(--gold)">${fmt(x.amt)}</b></div>`).join(''):'<div class="mut" style="padding:10px 0">You didn\'t buy anyone.</div>'}<div class="stat"><span>Total spent</span><b>${fmt(r2(spent))}</b></div><div class="stat"><span>Purse left</span><b>${fmt(mine.purse)}</b></div>`:''}
 ${top?`<div class="stat"><span>💰 Most expensive</span><b>${POOL[top.p].name} · ${top.team} · ${fmt(top.amt)}</b></div>`:''}
 ${best?`<div class="stat"><span>💎 Best value</span><b>${POOL[best.p].name} · ${best.team} · ${fmt(best.amt)}</b></div>`:''}
 <div class="lbl" style="margin-top:14px">Every team's haul</div>${TEAMS.filter(t=>!G.teams[t.c].off).map(t=>{const tm=G.teams[t.c];return `<div class="trow"><div class="h"><span><span class="chip" style="background:${t.col};color:${t.fg}">${t.c}</span></span><span class="mut">${tm.squad.length} players · ${fmt(r2(tm.squad.reduce((a,s)=>a+s.amt,0)))}</span></div><div class="sq">${tm.squad.map(x=>POOL[x.p].name).join(' · ')||'—'}</div></div>`;}).join('')}
 <button class="btn" style="margin-top:16px" onclick="location.reload()">${G.solo?'Back to modes':'Play again'}</button></div>`;
 document.body.appendChild(s);
 if(top){burst(0xffd36b);SND.gavel();}
}

/* ---------- BOOT ---------- */
showHome();
})();
