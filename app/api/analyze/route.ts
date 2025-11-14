import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { code } = body;

  if (!code) {
    return NextResponse.json({ error: 'Nenhum código fornecido' }, { status: 400 });
  }

  const skillRules: Record<string, RegExp> = {
    // --- Frameworks de Frontend (Regras de Alta Prioridade) ---
    'Angular': /\b(import\s.*@angular\/(core|common|forms)|@Component|@Injectable|@Input|@Output)\b/i,
    'Next.js': /\b(NextRequest|NextResponse|next\/link|next\/image|getStaticProps|app\/api)\b/i,
    'React': /\b(import\sReact|useState|useEffect|useContext|JSX|&lt;div&gt;|\b(className=))\b/i,
    'Vue.js': /\b(import\sVue|new\sVue|v-if|v-for|@click|&lt;template&gt;|&lt;script\ssetup&gt;)\b/i,
    'Svelte': /\b(&lt;script\slang="ts"&gt;|<svelte:head>|export let|on:click)\b/i,

    // --- Linguagens Populares (Regras Refinadas) ---
    'TypeScript': /\b(: string|: number|: boolean|interface\s|type\s|&lt;T&gt;|as\sstring|@deco)\b/i,
    'JavaScript (ES6+)': /\b(const|let|await\s|Promise\.|=>|require\s*\(|\b(export\sdefault))\b/i,
    'Python': /\b(def\s[a-zA-Z_]+\(.*\):|class\s[a-zA-Z_]+:|\b(import\s(pandas|numpy|torch))|from\s.*import\s)\b/i,
    'Java': /\b(public class|import java\.|System\.out\.println|@Override|@Autowired|final class)\b/i,
    'C#': /\b(namespace\s|using\sSystem|public\sclass\s|Console\.WriteLine|\b(string\[\]|virtual\s|override\s))\b/i,
    'C++': /\b(#include\s<(iostream|vector|string)>|std::cout|std::vector|&lt;&lt;|::(string|vector|cout))\b/i,
    'C': /\b(#include\s<stdio\.h>|printf\(|scanf\(|int\smain\s*\(\)|malloc\(|free\()\b/i,
    'PHP': /\b(<\?php|\$\w+[->]|\b(echo)\s|fn\s\(|array\()\b/i,
    'Go': /\b(package\s[a-zA-Z_]+|import\s\(|func\s[a-zA-Z_]+|go\sfunc|make\(|chan\s)\b/i,
    'Ruby': /\b(@[a-zA-Z_]|\b(puts|gem)\s|:\w+\s*=>|\b(end)\s*$)\b/i,
    'Swift': /\b(import\s(SwiftUI|Foundation)|protocol\s[A-Z]|struct\s[A-Z]+:\sView|func\s.*->\s(String|Int))\b/i,
    'Kotlin': /\b(fun\s[a-zA-Z_]+\(.*\):\s(String|Int)|val\s[a-zA-Z_]+:|\b(data class|companion object|import kotlin))\b/i,
    'Rust': /\b(fn\s[a-zA-Z_]+|let\smut|use\sstd|println!|match\s|struct\s[A-Z])\b/i,
    'Dart': /\b(import\s'package:flutter|void\smain|Future<|@override|late\sfinal)\b/i,
    'Scala': /\b(import\sscala|def\s[a-zA-Z_]+|val\s|object\s[A-Z]|case class)\b/i,

    // --- Linguagens de Nicho e Acadêmicas (Testes de Estresse) ---
    'Assembly': /\b(section\s\.(data|text|bss)|global\s_start|mov\s(rax|eax|rbx|ebx)|syscall|int\s0x80)\b/i,
    'COBOL': /\b(IDENTIFICATION\sDIVISION|PROCEDURE\sDIVISION|PERFORM\s|MOVE\sTO\s|DISPLAY\s)\b/i,
    'LISP': /\b(\(defun\s|\(setq\s|\(lambda\s|\'\(|car\s|cdr\s)\b/i,
    'Perl': /\b(\$\w+;|\@\w+;|\%\w+;|print\s"|use\sstrict;)\b/i,
    'Lua': /\b(local\s[a-zA-Z_]+|\b(then)\b|\b(elseif)\b|--\[\[|--\]\])\b/i,
    'Haskell': /\b(import\sData|let\s.*\sin\s|::\s(String|Int|IO)|where\s|main\s=)\b/i,
    'Solidity': /\b(pragma\ssolidity|contract\s[a-zA-Z_]+|uint256|int256|address\s(public|payable)|mapping\s\(|msg\.sender|require\()\b/i,
    'R': /\b(library\(|read\.csv\(|ggplot\(|&lt;-\s|\bmean\(|\bsummary\()\b/i,
    'MATLAB': /\b(function\s.*=|disp\(|plot\(|zeros\(|ones\()\b/i,

    // --- Frameworks & Bibliotecas (Backend) ---
    'Node.js': /\b(require\(|import\s.*from\s"fs"|http\.createServer|process\.env)\b/i,
    'Express.js': /\b(app\.get\(|app\.post\(|require\('express'\)|express\.Router)\b/i,
    'Spring Boot': /\b(@SpringBootApplication|@RestController|@Autowired|@GetMapping|pom\.xml|@Service)\b/i,
    'JPA/Hibernate': /\b(@Entity|@Table|@Id|@GeneratedValue|@Query|@OneToMany)\b/i,
    'Django': /\b(from\sdjango|def\s.*\(request\)|models\.Model|manage\.py|settings\.py)\b/i,
    'Flask': /\b(from\sflask|app\.route|@app\.route|Flask\(__name__\))\b/i,
    'FastAPI': /\b(from\sfastapi|@app\.(get|post)|FastAPI\(\))\b/i,
    'Ruby on Rails': /\b(class\s.*<\sApplicationRecord|redirect_to|params\[:|config\/routes\.rb)\b/i,
    'Laravel': /\b(use\sIlluminate|php\sartisan|@extends|@section|\bDB::table)\b/i,
    '.NET': /\b(using\sMicrosoft\.AspNetCore|app\.UseMvc|Program\.cs|Startup\.cs|WebApplication\.CreateBuilder)\b/i,

    // --- Mobile ---
    'React Native': /\b(import\s.*from\s'react-native'|&lt;View&gt;|&lt;Text&gt;|&lt;StyleSheet\.create)\b/i,
    'Flutter': /\b(import\s.*package:flutter|Widget\sbuild|runApp\s*\(|StatefulWidget|StatelessWidget)\b/i,
    'SwiftUI': /\b(import\sSwiftUI|struct\s.*:\sView\s\{|&lt;Text&gt;|&lt;VStack&gt;)\b/i,

    // --- Bancos de Dados ---
    'SQL': /\b(SELECT\s.+\sFROM|JOIN\s|GROUP\sBY|CREATE\sTABLE|INSERT\sINTO|UPDATE\s|DELETE\sFROM|ALTER\sTABLE|VALUES\s\()\b/i,
    'PostgreSQL': /\b(CREATE EXTENSION|plpgsql|ON CONFLICT DO UPDATE|SERIAL\sPRIMARY KEY|\b(sql`))\b/i,
    'MySQL': /\b(AUTO_INCREMENT|ENGINE=InnoDB|UNSIGNED\sNOT NULL)\b/i,
    'MongoDB': /\b(db\.collection|findOne\(|find\(|updateMany\(|mongoose\.model)\b/i,
    'Redis': /\b(redis\.get\(|redis\.set\(|SETEX|INCR|require\('redis'\))\b/i,

    // --- DevOps & Infra ---
    'Docker': /\b(FROM\s[a-zA-Z0-9\/]+|RUN\s|COPY\s|CMD\s\[|docker-compose.yml|Dockerfile)\b/i,
    'Kubernetes': /\b(apiVersion:|kind:\sDeployment|kind:\sService|kubectl\s(apply|get)|metadata:\s\{)\b/i,
    'Terraform': /\b(resource\s"|provider\s"|variable\s"|\.tfstate|terraform\s(apply|plan))\b/i,
    'Ansible': /\b(hosts:\sall|tasks:\s-|ansible\.builtin|\- name:)\b/i,
    'AWS': /\b(aws\scli|boto3|aws_s3_bucket|aws_lambda_function|AmazonS3Client)\b/i,
    'Azure': /\b(az\scli|azure\.storage|New-AzVM|@azure\/storage-blob)\b/i,
    'Google Cloud (GCP)': /\b(gcloud\s|google\.cloud|gsutil|@google-cloud\/storage)\b/i,
    'Git': /\b(git\s(commit|push|pull|clone)|\.gitignore|\.gitmodules)\b/i,
    'CI/CD': /\b(pipeline\s\{|jobs:\s|on:\s(push|pull_request)|\.github\/workflows|Jenkinsfile|\.gitlab-ci\.yml)\b/i,
    'Nginx': /\b(server\s\{|listen\s80;|location\s\/|proxy_pass)\b/i,

    // --- Data Science & IA ---
    'Pandas': /\b(import\spandas|pd\.DataFrame|pd\.read_csv|\.groupby\()\b/i,
    'NumPy': /\b(import\snumpy|np\.array|np\.zeros|np\.mean)\b/i,
    'Scikit-learn': /\b(from\ssklearn|train_test_split|fit\(|predict\(|KMeans)\b/i,
    'PyTorch': /\b(import\storch|torch\.nn|torch\.Tensor|model\.forward)\b/i,
    'TensorFlow': /\b(import\stensorflow|tf\.keras|model\.compile|model\.fit)\b/i,

    // --- Outros ---
    'HTML': /\b(<!DOCTYPE html>|<html>|<body><div>|<\/div>|<\/body><\/html>)\b/i,
    'CSS': /\b(color:\s#|background-color:|font-size:|display:\sflex|@media\sscreen)\b/i,
    'TailwindCSS': /\b(className=".*(mt-4|flex|bg-blue-500|text-lg|md:flex))\b/i,
    'Mentoria / Boas Práticas': /(TODO:|FIXME:|REVISAR:|HACK:|NOTE:)/i,
    'Markdown': /\b(#\s.*\n|\*\*.*\*\*|`.*`|\[.*\]\(.*\))\b/i,
    'XML': /\b(<\?xml\sversion|&lt;\?xml\sversion|&lt;[a-zA-Z_]+&gt;.*&lt;\/[a-zA-Z_]+&gt;)\b/i,
    'JSON': /\{\s*"[a-zA-Z_]+"\s*:\s*("[a-zA-Z_]+"|\d+|true|false|\[.*\]|\{.*\})\s*\}/i,
  };

  const skillHierarchy: Record<string, string[]> = {
    // Frameworks -> Linguagens
    'Angular': ['TypeScript', 'JavaScript (ES6+)'],
    'Next.js': ['React', 'TypeScript', 'JavaScript (ES6+)', 'Node.js'],
    'React': ['JavaScript (ES6+)'],
    'React Native': ['React', 'JavaScript (ES6+)'],
    'Vue.js': ['JavaScript (ES6+)'],
    'Svelte': ['JavaScript (ES6+)'],
    'Spring Boot': ['Java'],
    'JPA/Hibernate': ['Java', 'SQL'],
    'Express.js': ['Node.js', 'JavaScript (ES6+)'],
    'FastAPI': ['Python'],
    'Django': ['Python'],
    'Flask': ['Python'],
    'Ruby on Rails': ['Ruby'],
    'Laravel': ['PHP'],
    '.NET': ['C#'],
    'Flutter': ['Dart'],
    'SwiftUI': ['Swift'],

    // Bibliotecas -> Linguagens
    'Pandas': ['Python'],
    'NumPy': ['Python'],
    'Scikit-learn': ['Python'],
    'PyTorch': ['Python'],
    'TensorFlow': ['Python'],
    
    // Infra -> Conceitos
    'Kubernetes': ['Docker', 'DevOps'],
    'Docker': ['DevOps'],
    'Terraform': ['DevOps', 'Cloud'],
    'Ansible': ['DevOps'],
    'CI/CD': ['DevOps', 'Git'],
    'AWS': ['Cloud'],
    'Azure': ['Cloud'],
    'Google Cloud (GCP)': ['Cloud'],

    // DBs -> Conceitos
    'PostgreSQL': ['SQL'],
    'MySQL': ['SQL'],
    'SQLite': ['SQL'],
    
    'TailwindCSS': ['CSS'],
  };

  let foundSkills = new Set<string>();

  for (const [skill, rule] of Object.entries(skillRules)) {
    if (rule.test(code)) {
      foundSkills.add(skill);
    }
  }
  
  if (/\b(sql`)/i.test(code)) {
    foundSkills.add('PostgreSQL');
  }

  const skillsToAdd = new Set<string>();
  for (const skill of foundSkills) {
    if (skillHierarchy[skill]) {
      skillHierarchy[skill].forEach(dep => skillsToAdd.add(dep));
    }
  }
  
  skillsToAdd.forEach(skill => {
    if (!foundSkills.has(skill)) {
        foundSkills.add(skill);
    }
  });

  if (foundSkills.has('TypeScript') && foundSkills.has('JavaScript (ES6+)')) {
    if (foundSkills.has('Angular') && !foundSkills.has('React')) {
      foundSkills.delete('JavaScript (ES6+)');
    }
  }

  const skills = Array.from(foundSkills).sort();

  await new Promise(resolve => setTimeout(resolve, 800));

  return NextResponse.json({ skills });
}