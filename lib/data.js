export const subjects = ["Data Structures and Algorithms","Database Management","Operating Systems","Other coursework"];
export const sample = [
 {id:"merge",subject:subjects[0], title:"Why does merge sort take O(n log n) time?", body:"I understand how the array splits into two halves. Where does the extra n in the recurrence come from?", author:"Anonymous", resolved:false, replies:[{author:"Peer tutor",body:"Merging scans all n elements at each level. With log₂ n levels, the total work is O(n log n)."}]},
 {id:"keys",subject:subjects[1],title:"Can a table have more than one candidate key?",body:"My example has unique student IDs and unique campus emails. Would both count?",author:"Anonymous",resolved:true,replies:[{author:"Study partner",body:"Yes. Each minimal set of columns that uniquely identifies a row is a candidate key."}]},
 {id:"thread",subject:subjects[2],title:"What do threads share inside a process?",body:"I am comparing the stack and heap in my notes. Which one belongs to each thread?",author:"Anonymous",resolved:false,replies:[]}
];
