/* IPL Auction — the host owns the clock, quotes and final sales. */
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
 id,serial,set:group-1,setCode,name,cty:country,role,os:country!=='India',base:lakh/100,status,iplApps,
 // Internal scouting estimate, not an official IPL rating.
 rt:Math.min(10,(status==='Capped'?6.2:status==='Associate'?5.2:5.25)+Math.min(2,iplApps/40)+Math.min(1.8,lakh/115))
}));
const SETS=[];
const ROLEN={Bat:'Batter',AR:'All-rounder',WK:'Wicketkeeper',Pace:'Fast bowler',Spin:'Spinner'};
const GROUP_ROLE={BA:'Bat',AL:'AR',WK:'WK',FA:'Pace',SP:'Spin'};
for(const p of POOL) {
 const family=p.setCode.replace(/^U/,'').replace(/\d+$/,'');
 SETS[p.set]??=(p.setCode.startsWith('U')?'Uncapped ':'')+(ROLEN[GROUP_ROLE[family]]||'Players')+' · '+p.setCode;
}

const SHORTLIST_COUNT=POOL.length;
const RETENTIONS_SOURCE='https://www.iplt20.com/news/article/tata-ipl-2027-player-retentions-announced';
// Official November retention snapshot; the mega reserve price is a game rule.
// The position column is a playing role for squad planning.
const RETAINED=[
["Akeal Hosein","CSK",true,"Spin"],
["Anshul Kamboj","CSK",false,"Pace"],
["Ayush Mhatre","CSK",false,"Bat"],
["Dewald Brevis","CSK",true,"Bat"],
["Gurjapneet Singh","CSK",false,"Pace"],
["Jack Edwards","CSK",true,"AR"],
["Jamie Overton","CSK",true,"AR"],
["Kartik Sharma","CSK",false,"WK"],
["Liam Livingstone","CSK",true,"AR"],
["Mukesh Choudhary","CSK",false,"Pace"],
["Noor Ahmad","CSK",true,"Spin"],
["Rahul Chahar","CSK",false,"Spin"],
["Ramakrishna Ghosh","CSK",false,"AR"],
["Ruturaj Gaikwad","CSK",false,"Bat"],
["Sanju Samson","CSK",false,"WK"],
["Sarfaraz Khan","CSK",false,"Bat"],
["Shivam Dube","CSK",false,"AR"],
["Shreyas Gopal","CSK",false,"Spin"],
["Urvil Patel","CSK",false,"WK"],
["Ashutosh Sharma","DC",false,"Bat"],
["Auqib Dar","DC",false,"Pace"],
["Axar Patel","DC",false,"AR"],
["David Miller","DC",true,"Bat"],
["KL Rahul","DC",false,"WK"],
["Kyle Jamieson","DC",true,"Pace"],
["Lungisani Ngidi","DC",true,"Pace"],
["Madhav Tiwari","DC",false,"AR"],
["Mukesh Kumar","DC",false,"Pace"],
["Prithvi Shaw","DC",false,"Bat"],
["Rishabh Pant","DC",false,"WK"],
["Sameer Rizvi","DC",false,"Bat"],
["Tripurana Vijay","DC",false,"AR"],
["Tristan Stubbs","DC",true,"WK"],
["Vipraj Nigam","DC",false,"AR"],
["Zeeshan Ansari","DC",false,"Spin"],
["Anuj Rawat","GT",false,"WK"],
["Ashok Sharma","GT",false,"Pace"],
["Glenn Phillips","GT",true,"AR"],
["Gurnoor Singh Brar","GT",false,"Pace"],
["Harshal Patel","GT",false,"Pace"],
["Jason Holder","GT",true,"AR"],
["Jayant Yadav","GT",false,"Spin"],
["Jos Buttler","GT",true,"WK"],
["Kagiso Rabada","GT",true,"Pace"],
["Kumar Kushagra","GT",false,"WK"],
["Manav Suthar","GT",false,"Spin"],
["Mohammad Siraj","GT",false,"Pace"],
["Mohd. Arshad Khan","GT",false,"AR"],
["Nishant Sindhu","GT",false,"AR"],
["Prasidh Krishna","GT",false,"Pace"],
["R. Sai Kishore","GT",false,"Spin"],
["Rahul Tewatia","GT",false,"AR"],
["Rashid Khan","GT",true,"Spin"],
["Sai Sudharsan","GT",false,"Bat"],
["Shubman Gill","GT",false,"Bat"],
["Tom Banton","GT",true,"WK"],
["Washington Sundar","GT",false,"AR"],
["Angkrish Raghuvanshi","KKR",false,"Bat"],
["Anukul Roy","KKR",false,"AR"],
["Cameron Green","KKR",true,"AR"],
["Finn Allen","KKR",true,"WK"],
["Harshit Rana","KKR",false,"Pace"],
["Kartik Tyagi","KKR",false,"Pace"],
["Manish Pandey","KKR",false,"Bat"],
["Prashant Solanki","KKR",false,"Spin"],
["Ramandeep Singh","KKR",false,"AR"],
["Rinku Singh","KKR",false,"Bat"],
["Rovman Powell","KKR",true,"Bat"],
["Sarthak Ranjan","KKR",false,"Bat"],
["Saurabh Dubey","KKR",false,"Pace"],
["Sunil Narine","KKR",true,"AR"],
["Tim Seifert","KKR",true,"WK"],
["Vaibhav Arora","KKR",false,"Pace"],
["Varun Chakaravarthy","KKR",false,"Spin"],
["Abdul Samad","LSG",false,"Bat"],
["Aiden Markram","LSG",true,"Bat"],
["Akash Singh","LSG",false,"Pace"],
["Akshat Raghuwanshi","LSG",false,"Bat"],
["Arjun Tendulkar","LSG",false,"AR"],
["Arshin Kulkarni","LSG",false,"AR"],
["Ayush Badoni","LSG",false,"Bat"],
["Digvesh Rathi","LSG",false,"Spin"],
["Josh Inglis","LSG",true,"WK"],
["Kuldeep Yadav","LSG",false,"Spin"],
["Mayank Yadav","LSG",false,"Pace"],
["Mitchell Marsh","LSG",true,"AR"],
["Mohsin Khan","LSG",false,"Pace"],
["Mukul Choudhary","LSG",false,"WK"],
["Nicholas Pooran","LSG",true,"WK"],
["Prince Yadav","LSG",false,"Pace"],
["Sam Curran","LSG",true,"AR"],
["Shahbaz Ahmed","LSG",false,"AR"],
["Arshdeep Singh","MI",false,"Pace"],
["Ashwani Kumar","MI",false,"Pace"],
["Corbin Bosch","MI",true,"AR"],
["Jasprit Bumrah","MI",false,"Pace"],
["Mitchell Santner","MI",true,"AR"],
["Naman Dhir","MI",false,"AR"],
["Quinton de Kock","MI",true,"WK"],
["Raghu Sharma","MI",false,"Spin"],
["Raj Angad Bawa","MI",false,"AR"],
["Rohit Sharma","MI",false,"Bat"],
["Ryan Rickelton","MI",true,"WK"],
["Shardul Thakur","MI",false,"AR"],
["Sherfane Rutherford","MI",true,"Bat"],
["Suryakumar Yadav","MI",false,"Bat"],
["Tilak Varma","MI",false,"Bat"],
["Will Jacks","MI",true,"AR"],
["Azmatullah Omarzai","PBKS",true,"AR"],
["Ben Dwarshuis","PBKS",true,"Pace"],
["Cooper Connolly","PBKS",true,"AR"],
["Hardik Pandya","PBKS",false,"AR"],
["Harnoor Pannu","PBKS",false,"Bat"],
["Harpreet Brar","PBKS",false,"AR"],
["Marco Jansen","PBKS",true,"AR"],
["Marcus Stoinis","PBKS",true,"AR"],
["Musheer Khan","PBKS",false,"AR"],
["Prabhsimran Singh","PBKS",false,"WK"],
["Priyansh Arya","PBKS",false,"Bat"],
["Shashank Singh","PBKS",false,"Bat"],
["Shreyas Iyer","PBKS",false,"Bat"],
["Suryansh Shedge","PBKS",false,"AR"],
["Vishnu Vinod","PBKS",false,"WK"],
["Vyshak Vijaykumar","PBKS",false,"Pace"],
["Xavier Bartlett","PBKS",true,"Pace"],
["Yash Thakur","PBKS",false,"Pace"],
["Yuzvendra Chahal","PBKS",false,"Spin"],
["Abhinandan Singh","RCB",false,"Pace"],
["Bhuvneshwar Kumar","RCB",false,"Pace"],
["Devdutt Padikkal","RCB",false,"Bat"],
["Jacob Duffy","RCB",true,"Pace"],
["Jitesh Sharma","RCB",false,"WK"],
["Jordan Cox","RCB",true,"WK"],
["Josh Hazlewood","RCB",true,"Pace"],
["Kanishk Chouhan","RCB",false,"AR"],
["Krunal Pandya","RCB",false,"AR"],
["Nuwan Thushara","RCB",true,"Pace"],
["Phil Salt","RCB",true,"WK"],
["Rajat Patidar","RCB",false,"Bat"],
["Rasikh Dar","RCB",false,"Pace"],
["Romario Shepherd","RCB",true,"AR"],
["Suyash Sharma","RCB",false,"Spin"],
["Tim David","RCB",true,"Bat"],
["Venkatesh Iyer","RCB",false,"AR"],
["Vicky Ostwal","RCB",false,"Spin"],
["Virat Kohli","RCB",false,"Bat"],
["Yash Dayal","RCB",false,"Pace"],
["Aman Rao Perala","RR",false,"Bat"],
["Brijesh Sharma","RR",false,"Pace"],
["Dasun Shanaka","RR",true,"AR"],
["Dhruv Jurel","RR",false,"WK"],
["Donovan Ferreira","RR",true,"AR"],
["Jofra Archer","RR",true,"Pace"],
["Lhuan-dre Pretorius","RR",true,"WK"],
["Manimaran Siddharth","RR",false,"Spin"],
["Mohammed Shami","RR",false,"Pace"],
["Nandre Burger","RR",true,"Pace"],
["Ravi Bishnoi","RR",false,"Spin"],
["Ravindra Jadeja","RR",false,"AR"],
["Riyan Parag","RR",false,"AR"],
["Sandeep Sharma","RR",false,"Pace"],
["Shubham Dubey","RR",false,"Bat"],
["Sushant Mishra","RR",false,"Pace"],
["Vaibhav Sooryavanshi","RR",false,"Bat"],
["Yash Raj Punja","RR",false,"Spin"],
["Yashasvi Jaiswal","RR",false,"Bat"],
["Abhishek Sharma","SRH",false,"AR"],
["Aniket Verma","SRH",false,"Bat"],
["Brydon Carse","SRH",true,"Pace"],
["Eshan Malinga","SRH",true,"Pace"],
["Harsh Dubey","SRH",false,"Spin"],
["Heinrich Klaasen","SRH",true,"WK"],
["Ishan Kishan","SRH",false,"WK"],
["Khaleel Ahmed","SRH",false,"Pace"],
["Krains Fuletra","SRH",false,"Spin"],
["Nathan Ellis","SRH",true,"Pace"],
["Nitish Kumar Reddy","SRH",false,"AR"],
["Pat Cummins","SRH",true,"Pace"],
["Praful Hinge","SRH",false,"Pace"],
["Sakib Hussain","SRH",false,"Pace"],
["Salil Arora","SRH",false,"WK"],
["Shivang Kumar","SRH",false,"Spin"],
["Smaran Ravichandran","SRH",false,"Bat"],
["T. Natarajan","SRH",false,"Pace"]
];
const MARQUEE=['Virat Kohli','Jasprit Bumrah','Rohit Sharma','Ben Stokes','Quinton de Kock',
 'Cameron Green','Rachin Ravindra','David Miller','Akash Deep','Wanindu Hasaranga'];
const STARS=new Set([...MARQUEE,'Shubman Gill','Yashasvi Jaiswal','Ruturaj Gaikwad','Arshdeep Singh',
 'Suryakumar Yadav','Rishabh Pant','Sanju Samson','KL Rahul','Hardik Pandya','Ravindra Jadeja',
 'Pat Cummins','Rashid Khan','Sunil Narine','Jos Buttler','Nicholas Pooran','Jofra Archer',
 'Trent Boult','Matheesha Pathirana','Heinrich Klaasen','Shreyas Iyer']);
for(const [name,franchise,overseas,role] of RETAINED){
 POOL.push({id:POOL.length,name,franchise,cty:overseas?'Overseas':'India',os:overseas,role,
  retained:true,base:2,status:'Retained',rt:STARS.has(name)?9.5:6.8});
}
// Marquee players open the room, then cycle through sets by position. Every
// player appears once. The host sends this exact order to connected clients.
function megaQueue(){
 const first=MARQUEE.map(name=>POOL.find(p=>p.name===name));
 const groups=['Bat','AR','WK','Pace','Spin'].map(role=>POOL
  .filter(p=>p.role===role&&!first.includes(p))
  .sort((a,b)=>Number(STARS.has(b.name))-Number(STARS.has(a.name))||b.rt-a.rt));
 const order=[...first];
 while(groups.some(group=>group.length)){
  for(const group of groups)order.push(...group.splice(0,6));
 }
 return order.map(p=>p.id);
}
const PHOTOS=new Set(["aidenmarkram", "arshdeepsingh", "bhuvneshwarkumar", "hardikpandya", "jofraarcher", "josbuttler", "klrahul", "krunalpandya", "kuldeepyadav", "mitchellmarsh", "mohammedshami", "mohammadsiraj", "rashidkhan", "ravindrajadeja", "rishabhpant", "ruturajgaikwad", "sanjusamson", "shreyasiyer", "shubmangill", "sunilnarine", "suryakumaryadav", "yashasvijaiswal", "yuzvendrachahal","adilrashid", "akashdeep", "benstokes", "camerongreen", "davidmiller", "fafduplessis", "geraldcoetzee", "glennmaxwell", "jacobduffy", "jakefrasermcgurk", "jamiesmith", "jaspritbumrah", "jonnybairstow", "joshinglis", "karnsharma", "maheeshtheekshana", "mayankagarwal", "mujeeburrahman", "mustafizurrahman", "prithvishaw", "quintondekock", "rachinravindra", "rohitsharma", "shaihope", "umeshyadav", "venkateshiyer", "viratkohli", "waninduhasaranga"]);
const pkey=n=>n.normalize('NFKD').toLowerCase().replace(/[^a-z]/g,'');
const photo=p=>PHOTOS.has(pkey(p.name))?'img/'+pkey(p.name)+'.jpg':null;
const inits=n=>n.split(' ').map(w=>w[0]).slice(0,2).join('');
function avatar(p,cls,loading='eager'){const u=photo(p);return u?`<div class="av ${cls||''}"><img src="${u}" loading="${loading}" decoding="async" alt=""></div>`:`<div class="av mono ${cls||''}"><span>${inits(p.name)}</span></div>`;}
// Opening balances from the IPL's 18 November retention announcement.
// The mega auction is a separate game with equal budgets and no retentions.
const PURSES={CSK:28.05,DC:39.5,GT:8.75,KKR:41.65,LSG:47.45,MI:32.6,PBKS:18.6,RCB:14.15,RR:27.05,SRH:40.15};
const KEPT=Object.fromEntries(TEAMS.map(t=>[t.c,POOL.filter(p=>p.franchise===t.c).map(p=>p.id)]));
const CFG0={purse:120,squad:25,os:8,timer:12,ai:true,mega:true};
const RECORDED_NAMES=["Mayank Agarwal","Ben Stokes","Shai Hope","Rachin Ravindra","Akash Deep","Maheesh Theekshana","Mujeeb Ur Rahman","Umesh Yadav"];
const CF=()=>(G&&G.cfg)||CFG0;
const sizeOf=tm=>tm.kept.length+tm.squad.length;
const opening=(team,draft)=>{
 const kept=draft?[]:KEPT[team],purse=draft?CFG0.purse:PURSES[team];
 return {kept,purse,startPurse:purse,os:kept.filter(id=>POOL[id].os).length,squad:[]};
};
const reduced=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

document.body.innerHTML='<main id="ui"></main><div id="feed" role="status"></div><dialog class="sheet" id="sheet" aria-labelledby="roster-title"></dialog>';

const UI=$('#ui');
document.addEventListener('load',e=>{
 if(e.target.matches?.('.team-mark img'))e.target.parentElement.classList.add('loaded');
},true);

/* ---------- AUDIO ---------- */
function preference(key,fallback){
 try{return JSON.parse(localStorage.getItem('ipl-'+key))??fallback;}catch{return fallback;}
}
function remember(key,value){
 try{localStorage.setItem('ipl-'+key,JSON.stringify(value));return true;}catch{return false;}
}
let AC=null,soundOn=preference('effects',true),voiceOn=preference('speech',true),voiceStatus='';
const auctionAudio=window.createAuctionAudio?.({
 onStatus(status){
  voiceStatus=status.voiceAvailable?'':'Spoken commentary is unavailable on this device. Captions are still on.';
  const b=$('#vc');if(b){b.title=voiceStatus||(status.voiceName?'Dynamic commentary: '+status.voiceName:'Choose a voice or mute commentary'); if(voiceStatus&&voiceOn)feed(voiceStatus);}
 }
});
auctionAudio?.setEffectsMuted(!soundOn);
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});return AC;}
function tone(f,d,type='sine',v=.15,slide){const a=ac();if(!a||!soundOn)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,a.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(slide,a.currentTime+d);g.gain.setValueAtTime(v,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+d);}
const SND={bid(){tone(880,.09,'triangle',.12);tone(1320,.12,'sine',.06);},tick(){tone(1000,.05,'square',.04);},gavel(){if(soundOn)auctionAudio?.cue('sold');},unsold(){if(soundOn)auctionAudio?.cue('unsold');},lot(){if(soundOn)auctionAudio?.cue('intro');}};

const paths={
 share:'M12 15V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2',
 star:'m12 2 3.1 6.4 7 1-5.05 4.95 1.2 7L12 18l-6.25 3.35 1.2-7L1.9 9.4l7-1z',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 hammer:'M14 13 4 23l-3-3 10-10M10 6l7 7m-9-5 6-6m-1 12 6-6M12 1l9 9M6 7l9 9M12 22h11',
 play:'M6 4v16l14-8z',
 users:'M14 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M8 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8M16 3a4 4 0 0 1 0 7m6 10v-2a4 4 0 0 0-4-4',
 sound:'M11 4 5 9H2v6h3l6 5z M15 8a6 6 0 0 1 0 8M18 4a11 11 0 0 1 0 16',
 arrow:'M4 12h16m-6-6 6 6-6 6',
 close:'M6 6l12 12M6 18 18 6',
 check:'m5 12 4 4 10-10',
 pause:'M8 5v14M16 5v14',
 mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10a7 7 0 0 0 14 0M12 18v4M9 22h6',
 next:'M5 5l10 7-10 7zM19 5v14',
 book:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
 shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 live:'M6 6a9 9 0 0 0 0 12M18 6a9 9 0 0 1 0 12M9 9a4 4 0 0 0 0 6M15 9a4 4 0 0 1 0 6M12 12h.01'
};
const icon=k=>`<svg aria-hidden="true" class="icon i-${k}" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const brand=()=>`<div class="brand">${icon('hammer')}<span>Auction <em>Room</em></span></div>`;
const audioButton=()=>`<button class="square" id="vc" aria-label="Commentary voices" title="Commentary and sound" aria-haspopup="dialog">${icon('sound')}</button>`;
const foot='<footer>Unofficial fan game · <a href="credits.html">Credits &amp; sources</a></footer>';

/* ---------- NET / STATE ---------- */
let amWatcher=false,wchat=[],peer=null,conns=[],isHost=false,myId='me',myName='',roomCode='',hostConn=null,timeOff=0;
let G=null; // authoritative state on host, mirror on clients
let lastEv=-1;
const PFX='iplauction27v4-';
let chosen='CSK',megaMode=true,disconnected=false,bestRTT=Infinity;
const seats=new Map();
const broadcastMic=window.createRoomMic?.({onChange(){
 if(broadcastMic.live())auctionAudio?.stopSpeech();
 const b=$('#mic-live');if(b)b.hidden=!broadcastMic.live();
}});
// Keep only solo progress. Rooms, seat tokens and guest names are never written here.
const SAVE_KEY='ipl-solo-v4';
function saveSolo(){
 if(!G?.solo)return;
 try{
  if(G.phase==='done'){localStorage.removeItem(SAVE_KEY);return;}
  const at=G.paused||now();
  localStorage.setItem(SAVE_KEY,JSON.stringify({state:G,at}));return true;
 }catch{return false;}
}
function savedSolo(){
 try{
  const saved=JSON.parse(localStorage.getItem(SAVE_KEY));
  const s=saved?.state;
  if(s?.solo&&s.phase==='auction'&&Number.isInteger(s.lotIdx)&&s.queue?.[s.lotIdx]!=null&&
    s.humans.length===1&&Object.hasOwn(TM,s.humans[0].team))return saved;
 }catch{}
 return null;
}
function resumeSolo(saved){
 leavePeer();isHost=true;myId='host';myName='You';G=saved.state;
 const lag=now()-saved.at;G.paused=0;
 G.opensAt+=lag;G.deadline+=lag;G.hardClose+=lag;
 ac();unlockVoice();lastEv=-1;
 tickT=setInterval(hostTick,100);
 if(!G.lot){nextLot();return;}
 lastEv=G.ev.id;
 // Restore the current quote without recharging an already settled lot.
 render();scheduleAI();saveSolo();
}

function newState(){
 return {phase:'lobby',humans:[],teams:{},queue:[],lotIdx:-1,lot:null,bid:0,hi:null,deadline:0,
  ev:{id:0},log:[],sold:[],code:'',solo:false,watch:[],cfg:{...CFG0},nb:0,paused:0,offered:0};
}
function genCode(){
 const alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
 return Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>alphabet[n%alphabet.length]).join('');
}
function now(){return Date.now()+timeOff;}
function broadcast(){
 if(!isHost)return;
 if(G.solo){saveSolo();render();return;}
 const {val,...state}=G;
 const message={t:'state',s:state,now:Date.now()};
 for(const c of conns)if(c.open&&c.joined)c.send(message);
 render();
}
function leavePeer(){
 broadcastMic?.stop();
 const previous=peer;peer=null;previous?.destroy();
 hostConn=null;conns=[];seats.clear();roomCode='';amWatcher=false;timeOff=0;bestRTT=Infinity;disconnected=false;
}
function hostCreate(solo,team=chosen,mega=megaMode,demo=false){
 leavePeer();isHost=true;G=newState();G.solo=solo;myId='host';
 G.cfg.timer=bidSeconds;G.demo=solo&&demo;G.cfg.mega=G.demo||mega;G.humans=[{id:myId,name:myName,team}];
 if(solo){G.code='SOLO';startAuction();return;}
 if(!window.Peer){err('Live rooms need an internet connection.');return;}
 function openRoom(){
  roomCode=genCode();const host=peer=new Peer(PFX+roomCode);
  host.on('open',()=>{if(peer===host){G.code=roomCode;showLobby();}});
  host.on('error',e=>{
   if(peer!==host)return;
   if(e.type==='unavailable-id'&&!G.code){peer=null;host.destroy();openRoom();}
   else if(!G.code)err('Could not create a room. Check your connection and retry.');
   else if(e.type==='network')feed('Connection interrupted. Keep this tab open.');
  });
  host.on('connection',c=>{
   if(peer!==host){c.close();return;}
   c.on('open',()=>{if(peer===host)conns.push(c);});
   c.on('data',d=>{if(peer===host)onHostMsg(c,d);});
   c.on('close',()=>{
    if(peer!==host)return;
    broadcastMic?.drop(c);conns=conns.filter(x=>x!==c);
    if(!c.joined)return;
    G.watch=G.watch.filter(w=>w.id!==c.peer);
    const h=G.humans.find(h=>h.id===c.peer);
    if(h){
     if(G.phase==='lobby'){G.humans=G.humans.filter(x=>x!==h);seats.delete(h);}
     else{h.left=true;feed(h.name+' disconnected');}
    }
    broadcast();
   });
  });
 }
 openRoom();
}
function onHostMsg(c,d){
 if(!d||typeof d!=='object')return;
 if(d.t==='join'&&!c.joined){
  const name=String(d.name||'').trim().slice(0,16)||'Player';
  const token=typeof d.token==='string'?d.token.slice(0,64):'';
  if(d.watch){
   if(G.watch.length>=60){c.send({t:'nojoin',why:'The gallery is full.'});return;}
   G.watch.push({id:c.peer,name});
  }else if(G.phase==='lobby'){
   if(G.humans.length>=10){c.send({t:'nojoin',why:'All ten seats are taken. You can still watch.'});return;}
   const h={id:c.peer,name,team:null};G.humans.push(h);seats.set(h,token);
  }else{
   const h=G.humans.find(h=>h.left&&token&&seats.get(h)===token);
   if(!h){c.send({t:'nojoin',why:'The auction has started. Join as a watcher.'});return;}
   h.id=c.peer;h.left=false;G.teams[h.team].owner=c.peer;feed(h.name+' rejoined');
  }
  c.joined=true;broadcast();broadcastMic?.send(peer,c);return;
 }
 if(!c.joined)return;
 if(d.t==='ping'){c.send({t:'pong',sent:d.sent,now:Date.now()});return;}
 const watcher=G.watch.find(w=>w.id===c.peer);
 if(watcher){
  if(d.t!=='wchat'||Date.now()-(c.lastChat||0)<700)return;
  const m=String(d.m||'').trim().slice(0,120);if(!m)return;
  c.lastChat=Date.now();
  for(const x of conns)if(x.open&&G.watch.some(w=>w.id===x.peer))x.send({t:'wchat',n:watcher.name,m});
  return;
 }
 if(d.t==='pick')pickTeam(c.peer,d.team);
 if(d.t==='bid'&&!placeBid(c.peer,d))c.send({t:'miss'});
}
// Reclaim a disconnected seat from the original browser tab only. Never broadcast tokens.
function seatToken(code){
 const key='ipl-seat-'+code;
 const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 try{const saved=sessionStorage.getItem(key);if(saved)return saved;sessionStorage.setItem(key,token);}catch{}
 return token;
}
function clientJoin(code,watch){
 if(!window.Peer){err('Live rooms need internet.');return;}
 leavePeer();isHost=false;amWatcher=watch;roomCode=code;G=null;
 const client=peer=new Peer();
 broadcastMic?.mute(!voiceOn);
 client.on('call',call=>{
  if(!broadcastMic){call.close();return;}
  const expected=peer===client&&hostConn?.open&&G?.phase!=='done'?PFX+code:null;
  broadcastMic.receive(call,expected);
 });
 const fail=msg=>{if(peer!==client)return;leavePeer();err(msg);};
 const timeout=setTimeout(()=>{if(!G)fail('Room unavailable. Check the code and try again.');},13000);
 client.on('open',id=>{
  if(peer!==client)return;
  myId=id;const c=hostConn=client.connect(PFX+code,{reliable:true});
  let sync;
  const ping=()=>{if(c.open&&peer===client)c.send({t:'ping',sent:Date.now()});};
  c.on('open',()=>{
   c.send({t:'join',name:myName,watch,token:seatToken(code)});
   ping();sync=setInterval(ping,12000);
  });
  c.on('data',d=>{
   if(peer!==client)return;
   if(d.t==='pong'){
    const rtt=Date.now()-d.sent;
    if(rtt>=0&&rtt<=bestRTT+15){bestRTT=Math.min(bestRTT,rtt);timeOff=d.now+rtt/2-Date.now();}
   }else if(d.t==='miss')feed('Bid missed. Check the price and try again.');
   else if(d.t==='wchat'){wchat.push(d);wchat=wchat.slice(-30);drawChat();}
   else if(d.t==='state'){
    clearTimeout(timeout);if(bestRTT===Infinity)timeOff=d.now-Date.now();
    G=d.s;render();
   }else if(d.t==='nojoin')fail(d.why);
  });
  c.on('close',()=>{
   clearInterval(sync);if(peer!==client)return;
   if(!G){fail('Room closed. Check the code.');return;}
   if(G.phase==='done')return;
   if($('#sheet').open)$('#sheet').close();
   $('.scouting')?.close();$('.voice-dialog')?.close();
   broadcastMic?.stop();disconnected=true;
   UI.innerHTML='<div class="center"><div class="card"><h2>Connection lost</h2><p>Rejoin if the host still has the room open.</p><button class="btn" id="rejoin">Rejoin room</button><div id="err" role="status"></div><a href="./">Back home</a></div></div>';
   hudBuilt=false;lobbyEl=null;
   $('#rejoin').onclick=()=>{err('Rejoining…');clientJoin(code,watch);};
  });
 });
 client.on('error',()=>{if(!G)fail('Room not found. Check the code and your connection.');});
}
function send(m){
 if(isHost){
  if(m.t==='pick')pickTeam(myId,m.team);
  if(m.t==='bid')placeBid(myId,m);
 }else if(hostConn?.open)hostConn.send(m);
}
function togglePause(){
 if(!isHost||G.phase!=='auction'||!G.lot||now()>=G.deadline&&!G.paused)return;
 if(G.paused){const delay=now()-G.paused;G.opensAt+=delay;G.deadline+=delay;G.hardClose+=delay;G.paused=0;scheduleAI();}
 else {G.paused=now();stopAI();broadcastMic?.stop();}
 ev('pause',{on:!!G.paused});broadcast();
}
function pickTeam(id,team){
 if(G.phase!=='lobby'||!Object.hasOwn(TM,team)||G.humans.some(h=>h.team===team&&h.id!==id))return;
 const h=G.humans.find(h=>h.id===id);if(h){h.team=team;broadcast();}
}

/* ---------- AUCTION ENGINE (host) ---------- */
let tickT=null,aiT=null,nextLotT=null,aiTicket=0;
const INTRO_MS=2400, RIVAL_CLOSE_MS=2000, MAX_RIVAL_BIDS=12;
function stopAI(){clearTimeout(aiT);aiT=null;aiTicket++;}
function bidOpen(at=now()){return G.phase==='auction'&&!!G.lot&&!G.paused&&at>=G.opensAt&&at<G.deadline;}
function setBidButton(){
 const b=$('#bb');if(!b)return;
 const me=myTeam(),p=G.lot,tm=G.teams[me];
 let label='Watching',enabled=false;
 if(me){
  if(G.paused)label='Paused';
  else if(!p)label=G.lotIdx===G.queue.length-1?'Calculating results…':'Next player…';
  else if(now()<G.opensAt)label='Get ready';
  else if(now()>=G.deadline)label='Hammer down';
  else if(G.hi===me)label='You lead';
  else{
   const amt=nextAmt();enabled=canBuy(me,p,amt);
   label=enabled?'Bid '+fmt(amt):sizeOf(tm)>=CF().squad?'Squad full':p.os&&tm.os>=CF().os?'Overseas limit reached':'Not enough purse';
  }
 }
 if(b.textContent!==label)b.textContent=label;
 if(b.disabled===enabled)b.disabled=!enabled;
 const pass=$('#pass');if(pass)pass.disabled=!bidOpen()||me===G.hi;
}
function startAuction(){
 if(!isHost||G.phase!=='lobby'||!G.humans.every(h=>h.team)||(!CF().ai&&G.humans.length<2))return;
 G.phase='auction';
 for(const t of TEAMS){
  const owner=G.humans.find(h=>h.team===t.c)?.id||null;
  G.teams[t.c]={...opening(t.c,CF().mega),owner,off:!owner&&!CF().ai,plan:makeTeamPlan()};
 }
 G.queue=CF().mega?megaQueue():POOL.slice(0,SHORTLIST_COUNT).map(p=>p.id);
 if(G.demo)G.queue=G.queue.slice(0,MARQUEE.length);
 nextLot();clearInterval(tickT);tickT=setInterval(hostTick,100);
}

function makeTeamPlan(){
 const roles=['Bat','AR','WK','Pace','Spin'];
 // A franchise backs two roles more strongly and keeps its approach for the whole auction.
 const first=roles.splice(Math.floor(Math.random()*roles.length),1)[0];
 const second=roles[Math.floor(Math.random()*roles.length)];
 return {priority:[first,second],tempo:rnd(.9,1.12),risk:rnd(.92,1.1)};
}
function ev(kind,extra){G.ev=Object.assign({id:G.ev.id+1,kind,at:now()},extra||{});}
function hasMarket(){
 return TEAMS.some(t=>{
  const tm=G.teams[t.c];
  return !tm.off&&sizeOf(tm)<CF().squad&&G.queue.some((id,i)=>i>G.lotIdx&&canBuy(t.c,POOL[id],POOL[id].base));
 });
}
function nextLot(){
 if(G.phase!=='auction')return;
 stopAI();
 if(!hasMarket()){endAuction();return;}
 G.lotIdx++;
 const p=POOL[G.queue[G.lotIdx]];G.lot=p;G.bid=0;G.hi=null;G.nb=0;G.log=[];G.aiBids=0;G.opensAt=now()+INTRO_MS;
 G.deadline=G.opensAt+CF().timer*1000;
 G.hardClose=G.opensAt+3*CF().timer*1000;
 // AI valuations
 scoutLot(p);
 ev('lot');broadcast();scheduleAI();
}
function canBuy(team,p,amt){const tm=G.teams[team];if(tm.off||G.paused)return false;if(sizeOf(tm)>=CF().squad)return false;if(p.os&&tm.os>=CF().os)return false;return amt<=tm.purse+1e-9;}
function aiValue(team,p){
 const tm=G.teams[team], cfg=CF(), slots=cfg.squad-sizeOf(tm);
 if(tm.off||tm.owner||slots<=0||(p.os&&tm.os>=cfg.os))return 0;
 const booked=tm.kept.filter(id=>POOL[id].role===p.role).length+
  tm.squad.filter(s=>POOL[s.p].role===p.role).length;
 const priority=tm.plan.priority.includes(p.role);
 // Never spend the whole purse on one player if the team still has places to fill.
 const reserve=(slots-1)*Math.max(.3,Math.min(1.25,(tm.startPurse/(cfg.squad-tm.kept.length))*.18));
 const allocation=tm.purse/slots;
 const quality=1.02+(Math.max(1,Math.min(10,p.rt))-5)*.24;
 // Diminishing returns apply after a role is covered. As the board thins
 // out, a solvent team will at least consider the reserve for an open slot.
 const target={WK:2,Bat:6,Pace:6,Spin:5,AR:6}[p.role];
 const fit=booked<target?(priority?1.22:1.05):booked===target?.93:.80;
 const overseas=p.os&&cfg.os-tm.os===1?.81:1;
 const star=cfg.mega&&STARS.has(p.name);
 const market=(star?rnd(10,17):p.base*quality*rnd(.79,1.28)*(p.set===0?1.26:1))*fit*overseas*tm.plan.risk;
 const floor=(G.demo?POOL.length:G.queue.length)-G.lotIdx<=slots*10?p.base:0;
 const cap=Math.min(Math.max(floor,market),allocation*(star?(priority?4.8:3.35):priority?1.9:1.55),tm.purse-reserve);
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
 if(!bidOpen()||quote.lotIdx!==G.lotIdx||quote.amount!==nextAmt())return false;
 const team=Object.keys(G.teams).find(k=>G.teams[k].owner===id);if(!team)return false;
 return doBid(team,false);
}
// Rival teams can make a jump bid when they have ample headroom on a star.
// A human always pays exactly the amount offered on the button.
function rivalOffer(team){
 const next=nextAmt();
 if(!G.hi||!CF().mega||!STARS.has(G.lot.name))return next;
 const margin=G.val[team]-G.bid;
 const jump=margin>=6?pick([1,1.5,2]):margin>=2?pick([.5,1]):0;
 return Math.max(next,r2(G.bid+jump));
}
function doBid(team,isAI){
 const at=now();if(!bidOpen(at)||G.hi===team)return;
 const amt=isAI?rivalOffer(team):nextAmt();if(!canBuy(team,G.lot,amt))return;
 if(isAI&&(G.deadline-at<=RIVAL_CLOSE_MS||!rivalCandidates(amt).includes(team)))return;
 const prev=G.hi;G.nb++;if(isAI)G.aiBids++;
 G.bid=amt;G.hi=team;
 // Rivals cannot prolong a lot. A human paddle gets a full reply window, up to the hard close.
 if(!isAI)G.deadline=Math.min(G.hardClose,Math.max(G.deadline,at+CF().timer*1000));
 G.log.unshift({team,amt,number:G.nb});G.log.length=Math.min(5,G.log.length);
 ev('bid',{team,amt,prev,nb:G.nb});broadcast();scheduleAI();return true;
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
function settle(){
 stopAI();const p=G.lot;
 G.offered++;
 if(G.hi){
  const tm=G.teams[G.hi];tm.purse=r2(tm.purse-G.bid);
  tm.squad.push({p:p.id,amt:G.bid});if(p.os)tm.os++;
  const rec=!G.sold.some(x=>x.amt>=G.bid);
  G.sold.push({p:p.id,team:G.hi,amt:G.bid});
  ev('sold',{team:G.hi,amt:G.bid,p:p.id,nb:G.nb,rec,base:p.base});
 }else ev('unsold',{p:p.id});
 G.lot=null;
}
function hostTick(){
 if(G.phase!=='auction'||!G.lot||G.paused||now()<G.deadline)return;
 settle();broadcast();nextLotT=setTimeout(nextLot,3100);
}
function endAuction(){
 G.phase='done';G.lot=null;G.paused=0;clearInterval(tickT);clearTimeout(nextLotT);stopAI();ev('done');broadcast();
}
function resolveRivals(){
 stopAI();
 for(let candidates=rivalCandidates(nextAmt());candidates.length;candidates=rivalCandidates(nextAmt())){
  const team=pick(candidates);G.bid=rivalOffer(team);G.hi=team;G.aiBids++;G.nb++;
  G.log.unshift({team:G.hi,amt:G.bid,number:G.nb});G.log=G.log.slice(0,5);
 }
}
function passLot(){
 if(!isHost||!G.solo||!bidOpen()||G.hi===myTeam())return;
 if(G.deadline-now()>RIVAL_CLOSE_MS)resolveRivals();
 G.deadline=now();hostTick();
}
function nextTarget(){
 return G.queue.findIndex((id,i)=>i>G.lotIdx&&watchlist.has(id));
}
function simRest(stopAt=-1){
 if(!isHost||!G.solo||G.phase!=='auction'||!G.paused)return;
 if(stopAt!==-1&&(stopAt<=G.lotIdx||stopAt!==nextTarget()))return;
 const at=G.paused;G.paused=0;clearTimeout(nextLotT);stopAI();
 if(G.lot){if(G.deadline-at>RIVAL_CLOSE_MS)resolveRivals();settle();}
 // Leave the selected lot to nextLot so it gets a fresh introduction and full clock.
 while(hasMarket()){
  if(G.lotIdx+1===stopAt){nextLot();return;}
  G.lot=POOL[G.queue[++G.lotIdx]];G.bid=0;G.hi=null;G.aiBids=0;G.nb=0;G.log=[];
  scoutLot(G.lot);resolveRivals();settle();
 }
 endAuction();
}

/* ---------- RENDER ---------- */
function err(m){const e=$('#err');if(e)e.textContent=m;else feed(m);}
function myTeam(){return G?Object.keys(G.teams).find(k=>G.teams[k].owner===myId):null;}
function franchise(t,selected,owner){
 return `<button type="button" class="club" style="--club:${t.col}" data-t="${t.c}" aria-label="${esc(t.n)}" aria-pressed="${selected}" ${owner&&!selected?'disabled':''}>
  ${teamMark(t)}<b>${t.c}</b>${selected?icon('check'):''}${owner?`<small>${esc(owner)}</small>`:''}</button>`;
}
const clocks=[8,12,20];
let bidSeconds=CFG0.timer;
function clockPicker(){
 return `<label class="clock-picker">${icon('clock')}<select id="speed" aria-label="Bid clock">
 ${clocks.map(n=>`<option value="${n}" ${bidSeconds===n?'selected':''}>${n}s clock</option>`).join('')}</select></label>`;
}
function selectClock(event){
 const seconds=Number(event.target.value);
 if(!clocks.includes(seconds))return;
 bidSeconds=seconds;
 if(isHost&&G?.phase==='lobby'){G.cfg.timer=seconds;broadcast();}
}
function modes(mega){
 return `<div class="modes" role="group" aria-label="Auction format">
 <button data-mode="draft" aria-pressed="${mega}">Mega auction</button><button data-mode="season" aria-pressed="${!mega}">2027 squads</button></div>`;
}
function description(team,draft){
 const tm=opening(team,draft);
 return `<strong>${TM[team].n}</strong><span>${fmt(tm.purse)} purse</span><span>${CFG0.squad-sizeOf(tm)} open slots</span>`;
}
function showHome(){
 const saved=savedSolo();
 UI.innerHTML=`<div class="home">
 <header><div class="wrap nav">${brand()}<nav>
 <button id="player-list" aria-label="Browse ${POOL.length} players">${icon('users')}Player pool</button>
 <button id="help" aria-label="How to play">${icon('book')}<span>How to play</span></button>${audioButton()}
 <button id="join-link" class="pill">Join room ${icon('arrow')}</button></nav></div></header>
 <section class="hero">
  <div class="embers" aria-hidden="true">${Array.from({length:14},(_,i)=>`<i style="left:${36+i*23%63}%;animation-delay:-${i*1.1}s;animation-duration:${6+i%6}s"></i>`).join('')}</div>
  <div class="wrap">
   <div class="eyebrow"><i></i>Season 2027</div>
   <h1>IPL <em>Auction</em></h1>
   <div class="format">${modes(megaMode)}${clockPicker()}</div>
   <p id="edition"></p>
   ${saved?`<button id="recover">${icon('play')}Resume ${saved.state.humans[0].team} · ${saved.state.demo?'Demo':saved.state.cfg.mega?'Mega auction':'2027 squads'} · Lot ${saved.state.lotIdx+1}</button>`:''}
  </div>
 </section>
 <section class="pick wrap">
  <div class="pick-title"><h2>Choose your franchise</h2><button id="demo">${icon('clock')}<b id="demo-label"></b> <span>· 10 lots</span>${icon('arrow')}</button></div>
  <div class="clubs"></div>
  <div class="launch">
   <div class="choice" aria-live="polite"></div>
   <div class="actions"><button class="btn" id="so">${icon('play')}Play vs AI</button><button class="btn ghost" id="friends">${icon('users')}Play with friends</button></div>
  </div>
 </section>
 <section class="openers wrap">
  <div class="pick-title"><h2>Opening lots</h2>
  <div class="rail-nav"><button id="back-lots" class="square" aria-label="Previous lots">${icon('arrow')}</button>
  <button id="more-lots" class="square" aria-label="Next lots">${icon('arrow')}</button>
  <button id="all-lots">View all ${icon('arrow')}</button></div></div>
  <div class="lot-rail"></div>
 </section>${foot}</div>`;
 function draw(){
  $('.clubs').innerHTML=TEAMS.map(t=>franchise(t,t.c===chosen)).join('');
  $('.choice').innerHTML=teamMark(TM[chosen])+description(chosen,megaMode);
  $('#demo-label').textContent=megaMode?'Demo vs AI':'Mega demo vs AI';
  $('#edition').textContent=megaMode?'Start with ₹120 Cr. Build a squad of 25 from 479 players.':'Keep your retained squad. Bid on 295 shortlisted players.';
  for(const button of UI.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(megaMode===(button.dataset.mode==='draft')));
 }
 function drawLots(){
  const order=megaMode?megaQueue():POOL.map(p=>p.id);
  $('.lot-rail').innerHTML=order.slice(0,10).map((id,i)=>{
   const p=POOL[id];
   return `<article>${avatar(p,'sm')}<div><small>Lot ${i+1} · ${ROLEN[p.role]}</small><strong>${esc(p.name)}</strong><span>${fmt(p.base)}</span></div>${starButton(p)}</article>`;
  }).join('');
  $('.lot-rail').scrollLeft=0;
 }
 draw();drawLots();
 $('#speed').onchange=selectClock;
 $('.clubs').onclick=e=>{
  const b=e.target.closest('[data-t]');if(!b||b.dataset.t===chosen)return;
  chosen=b.dataset.t;draw();$('[data-t="'+chosen+'"]').focus({preventScroll:true});tone(640,.07);
 };
 $('.modes').onclick=e=>{if(e.target.dataset.mode){megaMode=e.target.dataset.mode==='draft';draw();drawLots();}};
 const rail=$('.lot-rail');
 rail.onclick=toggleStar;
 function arrows(){
  $('#back-lots').disabled=rail.scrollLeft<1;
  $('#more-lots').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1;
 }
 function slide(direction){
  const step=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
  rail.scrollBy({left:direction*step*Math.max(1,Math.floor((rail.clientWidth+12)/step)),behavior:reduced()?'instant':'smooth'});
 }
 $('#back-lots').onclick=()=>slide(-1);
 $('#more-lots').onclick=()=>slide(1);
 rail.onscroll=arrows;
 arrows();
 $('#all-lots').onclick=$('#player-list').onclick=()=>openPlayerPool();
 $('#help').onclick=howToPlay;
 $('#vc').onclick=e=>openCommentary(e.currentTarget);
 if(saved)$('#recover').onclick=()=>resumeSolo(saved);
 function solo(demo){
  if(saved&&!window.confirm('Start a new auction and replace the saved solo game?'))return;
  myName='You';ac();unlockVoice();hostCreate(true,chosen,megaMode,demo);
 }
 $('#so').onclick=()=>solo(false);
 $('#demo').onclick=()=>solo(true);
 $('#friends').onclick=()=>openRoomDialog(false);
 $('#join-link').onclick=()=>openRoomDialog(true);
 if(qRoom)openRoomDialog(true);
}
function howToPlay(){
 const dlg=el('dialog','player-pool');
 dlg.innerHTML=`<div class="pool-head"><h2>How to play</h2><form method="dialog"><button class="square" aria-label="Close">${icon('close')}</button></form></div>
 <p><b>2027 squads</b> starts with each franchise’s retained players and remaining purse. Bid on 295 shortlisted players.</p>
 <p><b>Mega auction</b> starts with an empty squad and ₹120 Cr. All 479 players are in play, with a game price of ₹2 Cr for retained stars.</p>
 <p>In <b>Demo vs AI</b>, face nine computer teams for ten marquee players. Continue with your purchases or start again. Invite friends with a room code to play together. The host picks the format. Each team can sign up to <b>25 players</b>, including eight overseas players.</p>
 <p>Choose an 8, 12 or 20 second clock. A human bid resets the timer, up to three times the original window. Computer bids never extend it.</p>
 <p>Tap <b>Bid</b> or press <kbd>Space</kbd> to offer the displayed price. The highest bid at zero wins. In solo play, pass to let rivals settle a lot, or pause to simulate the remaining lots.</p>
 <p>Use the star in <b>Player pool</b> to save targets on this device. In solo play, pause to simulate up to your next saved player. Rivals can still win the current lot. Opening the pool pauses solo bidding. In a live room the clock keeps running.</p>
 <p>These are simulated sales. <a href="credits.html">See data sources</a>.</p>`;
 document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal();
}
function openRoomDialog(join){
 const dlg=el('dialog','player-pool room');
 dlg.innerHTML=`<div class="pool-head"><h2>Play with friends</h2><form method="dialog"><button class="square" aria-label="Close">${icon('close')}</button></form></div>
 <div class="modes"><button id="new-room">Create room</button><button id="existing-room">Join room</button></div>
 <form id="connect"><label for="nm">Display name</label><input class="inp" id="nm" maxlength="16" placeholder="Your name" value="${localName()}" autocomplete="nickname">
 <div id="new-panel"><p>Invite up to nine friends. Keep this tab open while you host.</p><button class="btn" id="cr">Create live room ${icon('arrow')}</button></div>
 <div id="join-panel"><label for="cd">Room code</label><input id="cd" maxlength="5" class="inp" placeholder="5 characters" value="${qRoom}" autocomplete="off">
 <div class="row"><button class="btn" id="jn">Join &amp; bid</button><button class="btn ghost" type="button" id="wt">Watch</button></div></div>
 <div id="err" role="status"></div></form>`;
 document.body.append(dlg);
 function tab(v){
  join=v;$('#new-panel').hidden=v;$('#join-panel').hidden=!v;
  $('#new-room').setAttribute('aria-pressed',String(!v));$('#existing-room').setAttribute('aria-pressed',String(v));err('');
 }
 tab(join);
 $('#new-room').onclick=()=>tab(false);$('#existing-room').onclick=()=>tab(true);
 $('#cd').oninput=e=>e.target.value=e.target.value.toUpperCase().replace(/[^A-Z2-9]/g,'');
 function enter(watch){
  myName=$('#nm').value.trim()||(watch?'Fan':'Player');saveName(myName);
  const code=$('#cd').value.toUpperCase();
  if(join&&code.length!==5){err('Enter the five-character code.');$('#cd').focus();return;}
  ac();unlockVoice();err(join?'Joining room…':'Opening room…');
  if(join)clientJoin(code,watch);else hostCreate(false);
 }
 $('#connect').onsubmit=e=>{e.preventDefault();enter(false);};
 $('#wt').onclick=()=>enter(true);
 dlg.onclose=()=>{if(!hudBuilt&&!lobbyEl&&!resShown){leavePeer();G=null;}dlg.remove();};dlg.showModal();$('#nm').focus();
}

function openCommentary(trigger){
 const room=G?.phase==='auction'&&!G.solo&&broadcastMic;
 const dlg=el('dialog','player-pool voice-dialog');dlg.setAttribute('aria-labelledby','commentary-title');
 dlg.innerHTML=`<div class="pool-head"><div><div class="solo-kicker">AUCTION AUDIO</div><h2 id="commentary-title">Commentary</h2></div><form method="dialog"><button class="btn ghost">Close</button></form></div>
 <div class="pool-search"><label for="commentary-style">Voice style</label><select class="inp" id="commentary-style"><option value="matchday">Matchday · clear and measured</option><option value="radio">Radio · warm and lively</option></select></div>
 <div class="row"><button class="btn ghost" type="button" id="commentary-preview">Play sample bid</button><button class="btn ghost" type="button" id="commentary-toggle"></button></div><button class="btn ghost" id="sounds"></button><p>Both synthetic voices use Kokoro. Captions stay on. Your device can read names if a clip fails.</p>
 ${room?`<div class="mic-zone">${isHost?`<p>Broadcast your microphone to everyone in this room, including watchers and new arrivals. The game does not record it. Use headphones to prevent echo.</p><button class="btn" id="talk"></button>`:'<p>When the host speaks live, their microphone replaces the automatic auctioneer. You can mute commentary independently.</p><button class="btn" id="hear-host" hidden>Play host audio</button>'}<div role="status" id="mic-status"></div></div>`:''}`;
 document.body.append(dlg);
 const style=$('#commentary-style',dlg),preview=$('#commentary-preview',dlg),toggle=$('#commentary-toggle',dlg);
 style.value=auctionAudio?.getProfile()||'matchday';
 function paint(){toggle.textContent=voiceOn?'Mute commentary':'Unmute commentary';$('#sounds').textContent=soundOn?'Mute effects':'Unmute effects';}
 $('#sounds',dlg).onclick=()=>{soundOn=!soundOn;remember("effects",soundOn);auctionAudio?.setEffectsMuted(!soundOn);if(soundOn){ac();unlockVoice();}paint();};
 style.onchange=()=>auctionAudio?.setProfile(style.value);
 preview.onclick=()=>{const selected=style.value;void auctionAudio?.unlock()?.then(()=>{if(dlg.open&&auctionAudio.getProfile()===selected){auctionAudio.stopSpeech();auctionAudio.bid('CSK',2.25);}});};
 toggle.onclick=()=>{voiceOn=!voiceOn;remember("speech",voiceOn);broadcastMic?.mute(!voiceOn);if(!voiceOn)auctionAudio?.stopSpeech();else unlockVoice();paint();};
 if(room){
  broadcastMic.paint();
  if(isHost){
   const talk=$('#talk');
   talk.onclick=async()=>{
    if(broadcastMic.broadcasting()){broadcastMic.stop();return;}
    const owner=peer,status=$('#mic-status');
    status.textContent='';talk.disabled=true;
    try{await broadcastMic.start(owner,conns,()=>dlg.open&&peer===owner&&G?.phase==='auction');}
    catch{status.textContent='Microphone unavailable. Check browser permissions and use HTTPS.';}
    finally{talk.disabled=false;}
   };
  }else $('#hear-host').onclick=broadcastMic.listen;
 }
 dlg.addEventListener('close',()=>{dlg.remove();trigger?.focus();},{once:true});paint();dlg.showModal();style.focus();
}
// Watchlists stay on this device. No scouting preferences travel with room state.
const savedTargets=preference('targets-v4',[]);
const watchlist=new Set(Array.isArray(savedTargets)?savedTargets.filter(id=>Number.isInteger(id)&&POOL[id]):[]);
function starButton(p){
 return `<button type="button" class="star" aria-label="Watch ${esc(p.name)}" aria-pressed="${watchlist.has(p.id)}" data-star="${p.id}">${icon('star')}</button>`;
}
function toggleStar(event){
 const button=event.target.closest('[data-star]');if(!button)return;
 const id=Number(button.dataset.star);
 if(watchlist.has(id))watchlist.delete(id);else watchlist.add(id);
 const stored=remember('targets-v4',[...watchlist]);
 document.querySelectorAll('[data-star="'+id+'"]').forEach(b=>b.setAttribute('aria-pressed',String(watchlist.has(id))));
 if(!stored){
  const message='Storage unavailable. Watchlist changes last until you leave this page.';
  if($('#pool-note'))$('#pool-note').textContent=message;else feed(message);
 }
 refreshTargets();
}
function exportLots(){
 const sales=new Map(G.sold.map(x=>[x.p,x]));
 const rows=[['Lot','Player','Role','Base (lakh)','Status','Team','Price (lakh)']];
 G.queue.slice(0,G.offered).forEach((id,index)=>{
  const p=POOL[id],sale=sales.get(id);
  rows.push([index+1,p.name,ROLEN[p.role],Math.round(p.base*100),sale?'Sold':'Unsold',sale?.team||'',sale?Math.round(sale.amt*100):'']);
 });
 const csv=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const link=el('a');
 link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
 link.download='ipl-2027-'+(G.demo?'demo':CF().mega?'mega':'squads')+'.csv';
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}

let refreshPool=null;
function openPlayerPool(history=false){
 const live=G?.phase==='auction',autoPause=live&&G.solo&&!G.paused;
 const opener=document.activeElement;
 if(autoPause)togglePause();
 const dlg=el('dialog','player-pool scouting');
 dlg.setAttribute('aria-labelledby','pool-title');
 const order=G?G.queue:megaMode?megaQueue():POOL.slice(0,SHORTLIST_COUNT).map(p=>p.id);
 const lots=new Map(order.map((id,i)=>[id,i+1]));
 const pool=G?order.slice(0,history?G.offered:order.length).map(id=>POOL[id]):POOL;
 const note=live?(G.solo?'Solo auction paused.':'Live room · The clock follows the host.'):'Star players to save them on this device.';
 dlg.innerHTML=`<div class="pool-head"><div><div class="solo-kicker">2027 AUCTION</div><h2 id="pool-title">${history?'Lot history':'Player pool'}</h2></div><form method="dialog"><button class="square" aria-label="Close player pool">${icon('close')}</button></form></div>
 <div class="pool-search"><input class="inp" aria-label="Find a player" id="pool-q" type="search" placeholder="Find a player" autocomplete="off">
 <button class="pill" id="saved-only" aria-pressed="false">${icon('star')}<span>Watchlist</span></button></div>
 <div class="filters">
 <select aria-label="List" id="pool-scope"><option value="all">All players</option>
 ${G?`${history?'':'<option value="next">Upcoming</option>'}<option value="sold">Sold</option><option value="unsold">Unsold</option>`:'<option value="official">Official shortlist</option><option value="retained">Retained players</option>'}</select>
 <select aria-label="Role" id="role"><option value="">All roles</option>${Object.entries(ROLEN).map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select>
 <select aria-label="Sort players" id="sort"><option value="lot">Lot order</option><option value="low">Base ↑</option><option value="high">Base ↓</option><option value="name">Name A–Z</option>${G?'<option value="price">Top sales</option>':''}</select>
 </div>
 <div class="pool-meta"><span id="pool-count" aria-live="polite"></span><button id="reset-pool">Reset</button></div>
 <div id="pool-note">${note}</div>
 <div class="matches"><ol class="pool-results" aria-label="Players"></ol>
 <button class="btn ghost" id="pool-more" type="button">Show more players</button></div>`;
 document.body.append(dlg);
 const input=$('#pool-q',dlg),more=$('#pool-more',dlg),list=$('.pool-results',dlg),scroll=$('.matches',dlg);
 const scope=$('#pool-scope',dlg),role=$('#role',dlg),sort=$('#sort',dlg),saved=$('#saved-only',dlg);
 let limit=24,onlySaved=false;
 if(live)scope.value='next';
 function draw(){
  const q=input.value.toLowerCase().trim();
  const sales=new Map(G?.sold.map(x=>[x.p,x]));
  const settled=id=>G&&lots.get(id)<=G.offered;
  const universe=pool.filter(p=>{
   switch(scope.value){
    case 'official':return !p.retained;
    case 'retained':return p.retained;
    case 'next':return !settled(p.id)&&p.id!==G.lot?.id;
    case 'sold':return sales.has(p.id);
    case 'unsold':return settled(p.id)&&!sales.has(p.id);
    default:return true;
   }
  });
  const items=universe.filter(p=>{
   const team=sales.get(p.id)?.team;
   const terms=[p.name,p.cty,ROLEN[p.role],p.franchise,TM[p.franchise]?.n,team,TM[team]?.n];
   return (!onlySaved||watchlist.has(p.id))&&(!role.value||p.role===role.value)&&terms.join(' ').toLowerCase().includes(q);
  });
  const price=p=>sales.get(p.id)?.amt||0;
  const lot=p=>lots.get(p.id)??Infinity;
  const compare={lot:(a,b)=>lot(a)-lot(b),low:(a,b)=>a.base-b.base,high:(a,b)=>b.base-a.base,
   name:(a,b)=>a.name.localeCompare(b.name),price:(a,b)=>price(b)-price(a)};
  items.sort(compare[sort.value]);
  list.innerHTML=items.slice(0,limit).map(p=>{
   const sale=sales.get(p.id),number=lots.get(p.id);
   const label=number?'Lot '+number:'2027 squads';
   const info=p.retained?'Retained · '+p.franchise:p.cty;
   const status=sale?sale.team+' · Sold':settled(p.id)?'Unsold':G?.lot?.id===p.id?'Current lot':number?'Base':'Retained';
   return `<li>${avatar(p,'sm','lazy')}<div><strong>${esc(p.name)}</strong><small>${label} · ${ROLEN[p.role]}</small><small>${esc(info)}</small></div><div class="quote"><small>${status}</small><b>${sale?fmt(sale.amt):number?fmt(p.base):'—'}</b></div>${starButton(p)}</li>`;
  }).join('')||`<li class="no-match">${onlySaved&&!watchlist.size?'Star a player to start your watchlist.':'No players match these filters.'}</li>`;
  $('#pool-count',dlg).textContent=items.length+' of '+universe.length+' players';
  saved.setAttribute('aria-pressed',String(onlySaved));
  more.hidden=items.length<=limit;
 }
 const reset=()=>{limit=24;scroll.scrollTop=0;draw();};
 input.oninput=scope.onchange=role.onchange=sort.onchange=reset;
 saved.onclick=()=>{onlySaved=!onlySaved;reset();};
 $('#reset-pool').onclick=()=>{input.value=role.value='';sort.value='lot';scope.value='all';onlySaved=false;reset();};
 list.onclick=e=>{
  const button=e.target.closest('[data-star]');if(!button)return;
  const index=[...list.children].indexOf(button.parentElement);
  toggleStar(e);
  if(onlySaved){
   draw();
   (list.children[index]?.querySelector('button')||list.lastElementChild?.querySelector('button')||saved).focus({preventScroll:true});
  }
 };
 more.onclick=()=>{const before=limit;limit+=24;draw();list.children[before]?.querySelector('button')?.focus();};
 let previous=G?.lotIdx+'-'+G?.offered;
 refreshPool=()=>{
  const key=G.lotIdx+'-'+G.offered;
  if(key!==previous){
   const focused=document.activeElement?.dataset.star;
   previous=key;draw();
   if(focused)(list.querySelector('[data-star="'+focused+'"]')||saved).focus({preventScroll:true});
  }
 };
 dlg.onclose=()=>{
  refreshPool=null;dlg.remove();
  if(live&&G?.phase==='auction'&&G.solo&&G.paused){
   if(autoPause)togglePause();
   else{$('#pov')?.remove();paintPause();$('#plan')?.focus();return;}
  }
  opener?.focus({preventScroll:true});
 };
 draw();dlg.showModal();input.focus();
}
function localName(){try{return esc(localStorage.getItem('ipl_name')||'');}catch(e){return '';}}
function saveName(n){try{localStorage.setItem('ipl_name',n);}catch(e){}}
const qRoom=(()=>{try{return (new URLSearchParams(location.search).get('room')||'').toUpperCase().replace(/[^A-Z2-9]/g,'').slice(0,5);}catch(e){return '';}})();
let lobbyEl=null;
function showLobby(){
 $('.room')?.close();
 if(!lobbyEl){window.scrollTo(0,0);UI.innerHTML='<div class="center"><section class="lobby card"></section></div>';lobbyEl=$('.lobby');}
 const me=G.humans.find(h=>h.id===myId)?.team;
 const ready=G.humans.every(h=>h.team)&&(G.cfg.ai||G.humans.length>=2);
 const players=G.humans.map(h=>`<li><span>${esc(h.name)}${h.id===myId?' (you)':''}${h.id==='host'?' · host':''}</span><b>${h.team||'Choosing…'}</b></li>`).join('');
 lobbyEl.innerHTML=`<div class="pool-head"><div><div class="lbl">Room code</div><h2 class="roomcode">${G.code}</h2></div>
 <button class="btn ghost" id="shr">${location.protocol==='file:'?'Copy code':'Copy invite'}</button></div>
 <div class="pick-title"><h3>${amWatcher?'Watching':'Choose your franchise'}</h3>
 ${isHost?modes(G.cfg.mega):`<b>${G.cfg.mega?'Mega auction':'2027 squads'}</b>`}</div>
 ${amWatcher?'':`<div class="clubs">${TEAMS.map(t=>franchise(t,t.c===me,G.humans.find(h=>h.team===t.c)?.name)).join('')}</div>
 <div class="choice">${me?description(me,G.cfg.mega):'Pick an available team above'}</div>`}
 <div class="room-rules"><div class="lbl">${G.humans.length} of 10 players · ${G.watch.length} watching</div>
 ${isHost?clockPicker():`<small>${G.cfg.timer}s clock</small>`}</div>
 <ul class="players">${players}</ul>
 ${isHost?`<label class="fill"><input type="checkbox" id="fill" ${G.cfg.ai?'checked':''}> Fill open teams with computer bidders</label>
 <button class="btn" id="go" ${ready?'':'disabled'}>${ready?'Start auction':G.humans.some(h=>!h.team)?'Waiting for team picks':'Waiting for another player'}</button>`:'<p>Waiting for the host to start…</p>'}
 <a class="exit" href="./">${isHost?'Close room':'Leave room'}</a>`;
 lobbyEl.onclick=e=>{
  const team=e.target.closest('[data-t]')?.dataset.t;
  if(team&&!amWatcher)send({t:'pick',team});
  if(isHost&&e.target.dataset.mode){G.cfg.mega=e.target.dataset.mode==='draft';broadcast();}
 };
 if(isHost){
  $('#speed').onchange=selectClock;
  $('#fill').onchange=e=>{G.cfg.ai=e.target.checked;broadcast();};
  $('#go').onclick=()=>{unlockVoice();startAuction();};
 }
 $('#shr').onclick=async e=>{
  const b=e.currentTarget,url=location.protocol==='file:'?G.code:location.origin+location.pathname+'?room='+G.code;
  try{await navigator.clipboard.writeText(url);b.textContent='Invite copied';}
  catch{b.textContent='Code '+G.code;}
 };
}

function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
let hudBuilt=false,lastTickSec=-1;
function buildHUD(){
 window.scrollTo(0,0);$('.room')?.close();hudBuilt=true;lobbyEl=null;
 UI.innerHTML=`<div class="arena">
 <header><div class="wrap nav">${brand()}<div class="live"><i></i>${G.solo?(G.demo?'Demo vs AI':'Vs AI'):'Room '+G.code}</div>
 <nav>${G.solo?'':`<button hidden id="mic-live" title="${isHost?'Stop broadcasting':'Host audio settings'}">${icon('mic')}${isHost?'Stop mic':'Host mic'}</button>`}<button id="scout" aria-label="Player pool" title="Player pool">${icon('star')}<span>Player pool</span></button><button id="tms">${icon('shield')}Teams</button>${audioButton()}
 ${isHost?`<button id="pz" class="square" aria-label="Pause" title="Pause">${icon('pause')}</button>`:''}</nav></div></header>
 <section class="wrap game">
  <div class="matchline"><div><strong>${CF().mega?'Mega auction':'2027 auction'}</strong><span id="lotn"></span></div><span id="upnext"></span></div>
  <div class="progress" aria-hidden="true"><i></i></div>
  <div class="floor">
   <section class="stage">
    <div class="stage-top"><span id="set"></span><span id="saved-flag" hidden>★ Watchlist</span><span id="say"></span></div>
    <div id="pav"></div><div class="nameplate"><h1 id="pn"></h1><div id="pm"></div></div>
    <div id="facts"></div>
   </section>
   <section id="cur" data-stage="intro">
    <div class="price"><div><div id="hl" class="lbl"></div><div id="am"></div></div>
     <div class="ring"><svg viewBox="0 0 58 58" aria-hidden="true"><circle cx="29" cy="29" r="25" stroke="#ffffff20"/><circle id="rg" cx="29" cy="29" r="25" stroke="currentColor" stroke-dasharray="157"/></svg><b id="clock"></b></div>
    </div>
    <div class="leader" id="leader"></div>
    <div class="history"><div class="lbl">Bid history <span id="count"></span></div><ol id="bids"></ol></div>
    ${amWatcher?`<div class="wch"><div class="wlog" id="wl"></div><div class="row"><input class="inp" id="wi" maxlength="120" aria-label="Fan chat" placeholder="Cheer or comment…"><button class="btn" id="ws">Send</button></div></div>`
    :`<div id="mp"></div><div id="balance"></div><div class="bid-actions"><button id="bb" class="btn" disabled>Get ready</button>${G.solo?'<button class="btn ghost" id="pass" title="Let the other teams settle this lot">Pass</button>':''}</div>`}
   </section>
  </div>
  <div class="comment"><span>${icon('mic')}Auctioneer</span><div id="cm" aria-live="polite"></div></div>
  <div class="standings"><h3>Franchises</h3><span id="sold-total"></span></div>
  <div id="strip"></div>
 </section></div>`;
 if(amWatcher){
  const sendC=()=>{const v=$('#wi').value.trim();if(v)send({t:'wchat',m:v});$('#wi').value='';};
  $('#ws').onclick=sendC;$('#wi').onkeydown=e=>{if(e.key==='Enter')sendC();};drawChat();
 }else{
  const bid=$('#bb');
  let pressed;
  bid.onpointerdown=()=>{pressed=bidOpen()?{lotIdx:G.lotIdx,amount:nextAmt()}:null;};
  bid.onclick=e=>{
   ac();if(!bidOpen())return;
   // Don't silently raise the user's bid when an opponent bids between down and up.
   if(e.detail&&pressed&&(pressed.lotIdx!==G.lotIdx||pressed.amount!==nextAmt())){
    feed('Price changed. Check the new bid.');pressed=null;return;
   }
   pressed=null;send({t:'bid',lotIdx:G.lotIdx,amount:nextAmt()});navigator.vibrate?.(15);
  };
  if(G.solo)$('#pass').onclick=passLot;
 }
 if($('#mic-live')){
  $('#mic-live').onclick=e=>isHost?broadcastMic?.stop():openCommentary(e.currentTarget);
  broadcastMic?.paint();
 }
 $('#scout').onclick=()=>openPlayerPool();
 $('#tms').onclick=()=>openTeams(myTeam());
 $('#strip').onclick=e=>{const b=e.target.closest('[data-roster]');if(b)openTeams(b.dataset.roster);};
 $('#vc').onclick=e=>openCommentary(e.currentTarget);
 if(isHost)$('#pz').onclick=togglePause;
}
document.addEventListener('keydown',e=>{
 if(e.code!=='Space'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||!hudBuilt||G?.phase!=='auction'||amWatcher||
    $('dialog[open]')||e.target.closest('input,select,button:not(#bb),a,textarea,[contenteditable]'))return;
 e.preventDefault();$('#bb')?.click();
});
function paintStage(p){
 if($('#pav').dataset.p==p.id)return;
 $('.sold')?.remove();$('.paddle')?.remove();
 $('#pav').dataset.p=p.id;$('#pav').innerHTML=avatar(p,'portrait');
 $('#pn').textContent=p.name;$('#pn').classList.toggle('long',p.name.length>19);
 $('#pm').textContent=[p.cty,ROLEN[p.role],p.os&&p.cty!=='Overseas'?'Overseas':''].filter(Boolean).join('  ·  ');
 $('#set').textContent=CF().mega?(G.lotIdx<MARQUEE.length?'Marquee set':ROLEN[p.role]+' set'):'Set '+(p.set+1)+' / '+p.setCode;
 const facts=[['Base price',fmt(p.base)],[p.retained?'2027 list':'IPL matches',p.retained?p.franchise:p.iplApps],['Status',CF().mega&&G.lotIdx<MARQUEE.length?'Marquee':p.status]];
 $('#facts').innerHTML=facts.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('');
 refreshTargets();
}
function refreshTargets(){
 if(!hudBuilt)return;
 $('#saved-flag').hidden=!watchlist.has(G.queue[G.lotIdx]);
 const next=POOL[G.queue[G.lotIdx+1]];
 $('#upnext').textContent=next?'Up next · '+(watchlist.has(next.id)?'★ ':'')+next.name:'Final lot';
 if(next&&photo(next)){const preload=new Image();preload.src=photo(next);}
}
function paintDesk(me){
 const p=G.lot,leader=TM[G.hi],amount=$('#am');
 $('#hl').textContent=!p?(leader?'Sold for':'Unsold'):leader?'Current bid':'Opening bid';
 $('#leader').innerHTML=leader?`${teamMark(leader)}<div><small>${p?(G.hi===me?'You lead':'Highest bidder'):'Winning team'}</small><strong>${leader.n}</strong></div><b id="hb">${leader.c}</b>`:
  `${icon('hammer')}<span>${p?'Waiting for the first bid':'No bids'}</span><b id="hb">—</b>`;
 $('#leader').style.setProperty('--club',leader?.col||'#628bd2');
 // Quotes must agree with the bid log even midway through a visual transition.
 amount.textContent=fmt(leader?G.bid:(p||POOL[G.queue[G.lotIdx]]).base);
 $('#count').textContent=G.nb+' bid'+(G.nb===1?'':'s');
 const list=$('#bids');
 if(list.dataset.event!==G.lotIdx+'-'+G.nb){
  list.dataset.event=G.lotIdx+'-'+G.nb;
  list.innerHTML=G.log.length?G.log.slice(0,3).map(x=>`<li>${teamMark(TM[x.team])}<span>${x.team}${me===x.team?' · You':''}</span><small>#${x.number}</small><b>${fmt(x.amt)}</b></li>`).join(''):'<li class="empty">Bids appear here as paddles go up.</li>';
 }
 if(me){
  const tm=G.teams[me];
  const offer=p?(G.hi===me?G.bid:nextAmt()):0;
  const balance=$('#balance');
  balance.hidden=!p||G.paused||(G.hi!==me&&!canBuy(me,p,offer));
  balance.textContent='If you win at '+fmt(offer)+' · '+fmt(tm.purse-offer)+' left';
  $('#mp').innerHTML=`<span><strong>${me}</strong> · ${fmt(tm.purse)}</span><span>Squad <b>${sizeOf(tm)}/${CF().squad}</b></span><span>Overseas <b>${tm.os}/${CF().os}</b></span>`;
 }
 setBidButton();
}
function paintTeams(me){
 const strip=$('#strip');
 for(const t of TEAMS){
  const tm=G.teams[t.c];if(tm.off)continue;
  let b=$('[data-roster="'+t.c+'"]',strip);
  if(!b){
   b=el('button','ts',`${teamMark(t)}<b>${t.c}</b><span></span><small></small>`);
   b.dataset.roster=t.c;b.style.setProperty('--club',t.col);b.setAttribute('aria-label','View '+t.n+' squad');strip.append(b);
  }
  const owner=G.humans.find(h=>h.id===tm.owner);
  b.title=(owner?(owner.name+(owner.left?' (away)':'')):'Computer')+' · '+t.n;
  b.classList.toggle('mine',t.c===me);
  b.classList.toggle('hi',G.hi===t.c&&!!G.lot);
  $(':scope > span:not(.team-mark)',b).textContent=fmt(tm.purse);
  $('small',b).textContent=(t.c===me?'You · ':'')+sizeOf(tm)+'/'+CF().squad;
 }
 $('#sold-total').textContent=G.sold.length+' sold · '+(G.offered-G.sold.length)+' unsold';
 if($('#sheet').open)paintRoster();
}
function paintPause(){
 const pz=$('#pz');
 if(pz)pz.disabled=!G.lot||!!G.paused;
 if(!G.paused){$('#pov')?.remove();return;}
 if($('#pov'))return;
 const target=G.solo?nextTarget():-1;
 const cover=el('div','pause-overlay',`<section class="card"><div class="lbl">Lot ${G.lotIdx+1}</div><h2>Auction paused</h2>
 ${isHost?'<button class="btn" id="resume">Resume</button>':'<p>Waiting for the host to resume…</p>'}
 ${G.solo?`
 <button class="btn ghost" id="plan">Manage watchlist</button>
 ${target>=0?`<button class="btn ghost" id="skip">Skip to ${esc(POOL[G.queue[target]].name)} · Lot ${target+1}</button>`:''}
 <button class="btn ghost" id="sim">Simulate remaining lots</button>
 <button class="save-exit" id="save-exit">Save &amp; exit</button><div id="save-status" role="status"></div>`:''}</section>`);
 cover.id='pov';UI.append(cover);$('.arena').inert=true;
 if(isHost){$('#resume').onclick=togglePause;$('#resume').focus();}
 if(!G.solo)return;
 $('#plan').onclick=()=>openPlayerPool();
 $('#save-exit').onclick=()=>{
  if(saveSolo())location.href=location.href.split(/[?#]/)[0];
  else $('#save-status').textContent='Storage unavailable. Keep this tab open to continue.';
 };
 for(const b of cover.querySelectorAll('#sim,#skip')){
  b.onclick=()=>{
   const skip=b.id==='skip';
   if(b.dataset.confirm){auctionAudio?.stopSpeech();simRest(skip?target:-1);return;}
   for(const other of cover.querySelectorAll('[data-confirm]')){
    other.textContent=other.dataset.confirm;delete other.dataset.confirm;
   }
   b.dataset.confirm=b.textContent;
   const count=target-G.lotIdx;
   b.textContent=skip?'Confirm simulation of '+count+(count===1?' lot':' lots'):'Confirm and see results';
  };
 }
}
function render(){
 if(!G)return;
 if(G.phase==='lobby'){showLobby();return;}
 if(G.phase==='done'){showResults();return;}
 if(!hudBuilt){
  buildHUD();
  $('#cm').textContent=G.paused?'The host has paused bidding.':G.lot?(G.hi?lineBid({team:G.hi,amt:G.bid,nb:G.nb}).t:lineLot(G.lot)):'Next lot coming up.';
 }
 const me=myTeam();
 $('.arena').inert=!!G.paused;
 $('.progress i').style.width=(G.offered/G.queue.length*100)+'%';
 $('#scout').disabled=G.solo&&!G.lot;
 refreshPool?.();
 $('#lotn').textContent='Lot '+(G.lotIdx+1)+'/'+G.queue.length;
 paintStage(G.lot||POOL[G.queue[G.lotIdx]]);paintDesk(me);paintTeams(me);paintPause();handleEv();
}
function uiLoop(){
 requestAnimationFrame(uiLoop);
 if(!hudBuilt||!G||G.phase!=='auction'||disconnected)return;
 const rg=$('#rg'),clock=$('#clock'),cur=$('#cur'),at=G.paused||now();
 const left=Math.max(0,(G.deadline-at)/1000);
 const phase=!G.lot?'settled':G.paused?'paused':at<G.opensAt?'intro':left<=3?'closing':'open';
 if(cur.dataset.stage!==phase)cur.dataset.stage=phase;
 const seconds=Math.min(CF().timer,left),sec=Math.ceil(seconds);
 const msg=!G.lot?(G.hi?'Sold':'Unsold'):G.paused?'Paused':phase==='intro'?'On the block':sec>3?'Bidding open':!G.hi?'Last call':sec===3?'Going once':sec===2?'Going twice':'Final call';
 if($('#say').textContent!==msg)$('#say').textContent=msg;
 const digit=!G.lot?'0':phase==='intro'?'–':String(sec);
 if(clock.textContent!==digit)clock.textContent=digit;
 rg.style.strokeDashoffset=157*(1-seconds/CF().timer);
 setBidButton();
 if(!G.lot||G.paused||phase==='intro'||sec===lastTickSec)return;
 lastTickSec=sec;
 if(sec<=3&&sec>0)SND.tick();
 if(G.hi&&sec===3)speak('Going once.','count','going-once');
 if(G.hi&&sec===2)speak('Going twice.','count','going-twice');
}
function handleEv(){
 const e=G.ev;if(!e||e.id===lastEv)return;lastEv=e.id;
 if(e.kind==='lot'){
  lastTickSec=-1;SND.lot();
  const p=G.lot,clip=RECORDED_NAMES.includes(p.name)?p.name.toLowerCase().replace(/ /g,'-'):p;
  comm(lineLot(p),true,null,'intro',clip);
  const next=POOL[G.queue[G.lotIdx+1]];
  if(voiceOn&&next&&!broadcastMic?.live())auctionAudio?.prepare(next);
  const stage=$('.stage');stage.classList.remove('intro');void stage.offsetWidth;stage.classList.add('intro');
 }else if(e.kind==='pause'){
  comm(e.on?'We will take a short break.':'Paddles up!',true,null,'intro',e.on?'pause':'resume');
 }else if(e.kind==='bid'){
  SND.bid();
  if(!reduced()){
   $('.paddle')?.remove();
   const flag=el('div','paddle',`<b>${e.team}</b>`);flag.setAttribute('aria-hidden','true');
   flag.style.setProperty('--club',TM[e.team].col);flag.style.color=TM[e.team].fg;
   $('.stage').append(flag);setTimeout(()=>flag.remove(),1140);
  }
  const card=$('#cur');card.classList.remove('bid-hit');void card.offsetWidth;card.classList.add('bid-hit');
  comm(lineBid(e).t,false);if(voiceOn&&!broadcastMic?.live())auctionAudio?.bid(e.team,e.amt);
 }else if(e.kind==='sold'){
  SND.gavel();comm(lineSold(e),false);if(voiceOn&&!broadcastMic?.live())auctionAudio?.bid(e.team,e.amt,true);
  soldCard(POOL[e.p],e.team,e.amt);
  if(e.team===myTeam())navigator.vibrate?.([40,40,120]);
 }else if(e.kind==='unsold'){
  SND.unsold();soldCard(POOL[e.p],null,0);comm(POOL[e.p].name+' goes unsold.',true,null,'outcome');
 }
}

/* ---------- COMMENTARY ---------- */
const pick=a=>a[Math.floor(Math.random()*a.length)];
function words(v){v=Math.round(v*100);const cr=Math.floor(v/100),l=v%100;if(!cr)return l+' lakh';return cr+(cr===1?' crore':' crore')+(l?' '+l+' lakh':'');}
function unlockVoice(welcome){auctionAudio?.unlock(voiceOn?welcome:undefined);}
const spokenAmounts=t=>t.replace(/(\d+) crore (\d+) lakh/g,'$1 crore and $2 lakh');
function speak(t,kind='bid',clip=null,after=''){if(voiceOn&&!broadcastMic?.live())auctionAudio?.say(spokenAmounts(t),{kind,clip,after:spokenAmounts(after)});}
function comm(t,spk,say2,kind='intro',clip=null,after=''){const c=$('#cm');if(c)c.textContent=t;if(spk)speak(t,kind,clip,after);else if(say2)speak(say2,'bid');}
function lineLot(p){if(p.retained)return `Next up, ${p.name}. ${ROLEN[p.role]}. Bidding starts at two crore.`;const r=ROLEN[p.role].toLowerCase(),o=p.os?`overseas ${r} from ${CTY[p.cty]||p.cty}`:`Indian ${r}`;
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
function soldCard(p,team,amt){
 const t=TM[team],card=el('div','sold'+(t?'':' unsold'));card.setAttribute('role','status');
 card.style.setProperty('--club',t?.col||'#6a7598');
 card.innerHTML=`<div class="sc"><div class="stamp">${t?'Sold':'Unsold'}</div><h2 class="sn">${esc(p.name)}</h2>
 ${t?`<div class="st">${teamMark(t)}${t.n}</div><div class="sa">${fmt(amt)}</div>`:'<p>No opening bid</p>'}</div>`;
 $('.stage').append(card);
 if(t&&!reduced()){
  const colors=['#ffbd29','#fff3b9','#ffffff',t.col];
  for(let i=0;i<58;i++){
   const chip=el('i','confetti');card.append(chip);
   const x=rnd(-1.1,1.1),y=rnd(-1.4,-.65),spin=rnd(-930,930);
   chip.style.background=colors[i%4];
   const frames=Array.from({length:25},(_,k)=>{
    const s=k/24;
    return {transform:`translate(${x*s*380}px,${(y*s+1.88*s*s)*500}px) rotate(${s*spin}deg) rotateY(${s*spin*1.6}deg)`,opacity:Math.min(1,5*(1-s))};
   });
   chip.animate(frames,{duration:rnd(1300,2100),delay:rnd(90,250),fill:'both'});
  }
 }
 setTimeout(()=>card.classList.add('out'),2580);setTimeout(()=>card.remove(),3000);
}
function feed(message){
 const item=el('div','notice');item.textContent=message;$('#feed').append(item);setTimeout(()=>item.remove(),3500);
}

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
 const tm=G.teams[t.c],spend=r2(tm.startPurse-tm.purse),own=G.humans.find(h=>h.id===tm.owner);
 sh.querySelectorAll('[data-team]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.team===t.c)));
 const people=[...tm.squad].reverse().concat(tm.kept.map(p=>({p})));
 const roles=Object.entries(ROLEN).map(([role,label])=>{
  const count=people.filter(s=>POOL[s.p].role===role).length;
  return `<div><b>${count}</b>${label}</div>`;
 }).join('');
 const markup=`<div class="roster-summary"><h4>${t.n}</h4>
 <p>${own?esc(own.name)+(own.left?' (away)':''):'Computer'} · ${sizeOf(tm)}/${CF().squad} players · ${tm.os}/${CF().os} overseas</p>
 <div><strong>${fmt(tm.purse)}</strong> remaining · ${fmt(spend)} spent at auction</div><div class="roles">${roles}</div></div>
 ${G.phase==='done'?`<button class="btn ghost" id="share-roster">${icon('share')}Share ${t.c} squad</button>`:''}
 ${!tm.squad.length?'<p class="roster-empty">No signings yet.</p>':''}
 <ol class="roster-list">${people.map(s=>{
  const p=POOL[s.p];return `<li class="${s.amt?'roster-signing':'retention'}">${avatar(p,'sm','lazy')}<span><strong>${esc(p.name)}</strong><small>${ROLEN[p.role]} · ${p.cty}</small></span><b>${s.amt?fmt(s.amt):'Retained'}</b></li>`;
 }).join('')}</ol>`;
 if(out._markup!==markup){
  out.innerHTML=out._markup=markup;
  if($('#share-roster',out))$('#share-roster',out).onclick=()=>shareTeam(t.c);
 }
}
let resShown=false;
function continueMega(){
 if(!G.solo||!G.demo||G.phase!=='done')return;
 G.demo=false;G.phase='auction';G.queue=megaQueue();resShown=false;
 nextLot();tickT=setInterval(hostTick,100);
}
function shareTeam(code){
 const tm=G.teams[code];
 if(G.phase!=='done'||!tm||tm.off)return;
 const players=[...tm.squad,...tm.kept.map(p=>({p}))].map(({p,amt})=>{
  const player=POOL[p];
  return {name:player.name,role:ROLEN[player.role],os:player.os,price:amt?fmt(amt):'Retained',kept:!amt};
 });
 window.showSquadCard({club:TM[code],season:G.demo?'10-lot demo':CF().mega?'Mega auction':'2027 squads',
  players,overseas:tm.os,spent:fmt(r2(tm.startPurse-tm.purse)),left:fmt(tm.purse)});
}
function showResults(){
 if(resShown)return;resShown=true;hudBuilt=false;window.scrollTo(0,0);
 broadcastMic?.stop();
 $('.scouting')?.close();$('.voice-dialog')?.close();
 if($('#sheet').open)$('#sheet').close();$('.room')?.close();
 const me=myTeam(),top=[...G.sold].sort((a,b)=>b.amt-a.amt)[0];
 const field=TEAMS.filter(t=>!G.teams[t.c].off).sort((a,b)=>Number(b.c===me)-Number(a.c===me));
 const focus=TM[me]||TM[top?.team]||field[0],tm=G.teams[focus.c];
 const purchases=[...tm.squad].sort((a,b)=>b.amt-a.amt);
 const total=G.sold.reduce((sum,s)=>sum+s.amt,0);
 UI.innerHTML=`<div class="center finish"><section class="results">
 <div class="end-head"><div><div class="lbl">${CF().mega?'Mega auction':'Season 2027'} · ${G.offered} lots</div><h2>${G.demo?'Demo complete':'Auction closed'}</h2></div>
 <div class="end-buttons">${G.demo?'<button class="btn" id="continue" title="Keep your squad and purse for the next set">Continue mega auction</button>':''}<a href="./" class="btn ghost">Play again</a></div></div>
 <div class="end-grid">
 <div class="summary">
 <section class="club-recap" style="--club:${focus.col}">
 <div class="lbl">${me?'Your squad':top?'Highest bidder':'Franchise'}</div>
 <div class="recap-club">${teamMark(focus)}<h3>${focus.n}</h3></div>
 <div class="figures"><div>Players<b>${sizeOf(tm)}/25</b></div><div>Overseas<b>${tm.os}/8</b></div><div>Purse left<b>${fmt(tm.purse)}</b></div></div>
 <div class="lbl">Top signings</div>
 ${purchases.length?purchases.slice(0,3).map(s=>{
  const p=POOL[s.p];return `<div class="record">${avatar(p,'sm')}<div><strong>${esc(p.name)}</strong><small>${ROLEN[p.role]}</small></div><b>${fmt(s.amt)}</b></div>`;
 }).join(''):`<p>${tm.kept.length?'No new purchases. Your retained players remain in the squad.':'No signings in this auction.'}</p>`}
 <button class="btn" id="share-team">${icon('share')}${me?'Share my team':'Share '+focus.c+' squad'}</button>
 </section>
 ${top?`<div class="record highest">${avatar(POOL[top.p],'sm')}<div><small>Highest bid · ${top.team}</small><strong>${esc(POOL[top.p].name)}</strong></div><b>${fmt(top.amt)}</b></div>`:''}
 <div class="row recap-actions"><button class="btn ghost" id="ledger">${icon('book')}Lot history</button><button class="btn ghost" id="export">${icon('download')}Save CSV</button></div></div>
 <section class="standings-table"><div class="figures"><div>Sold<b>${G.sold.length}</b></div><div>Unsold<b>${G.offered-G.sold.length}</b></div><div>Total spent<b>${fmt(total)}</b></div></div>
 <div class="results-row lbl"><span>View squad</span><span>Players</span><span>Purse left</span></div>
 ${field.map((t,i)=>`<button class="results-row" style="--delay:${i*32}ms" data-team="${t.c}"><span>${teamMark(t)}${t.c}${t.c===me?' · You':''}</span><b>${sizeOf(G.teams[t.c])}/25</b><span>${fmt(G.teams[t.c].purse)} ${icon('arrow')}</span></button>`).join('')}
 <small>${G.queue.length-G.offered} unoffered · Select a team to view or share its squad.</small></section>
 </div></section></div>`;
 $('#share-team').onclick=()=>shareTeam(focus.c);
 $('#ledger').onclick=()=>openPlayerPool(true);
 $('#export').onclick=exportLots;
 if(G.demo)$('#continue').onclick=continueMega;
 $('.results').onclick=e=>{const b=e.target.closest('[data-team]');if(b)openTeams(b.dataset.team);};
 auctionAudio?.stopSpeech();SND.gavel();
}

/* ---------- BOOT ---------- */

showHome();uiLoop();
})();
